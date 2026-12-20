import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  Check,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearSheetsAccessToken,
  getSheetsAccessToken,
  signInWithGoogleSheets,
} from '../firebase';
import {
  ContactMessageRecord,
  deleteContactMessage,
  exportContactMessagesCsv,
  fetchContactMessages,
  updateContactMessageStatus,
} from '../utils/contactMessages';
import {
  clearLinkedSheet,
  createContactMessagesSheet,
  LinkedGoogleSheet,
  loadLinkedSheet,
  SheetsAuthError,
  SheetsNotFoundError,
  syncMessagesToGoogleSheet,
} from '../utils/googleSheets';

interface ContactMessagesInboxProps {
  open: boolean;
  onClose: () => void;
  authUser: User | null;
  isAdmin: boolean;
  adminChecking: boolean;
  onSignInGoogle: () => Promise<void>;
  onSignOutGoogle: () => Promise<void>;
}

export const ContactMessagesInbox: React.FC<ContactMessagesInboxProps> = ({
  open,
  onClose,
  authUser,
  isAdmin,
  adminChecking,
  onSignOutGoogle,
}) => {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [exportedNote, setExportedNote] = useState(false);

  // Google Sheets state (access token is kept strictly in memory in firebase.ts)
  const [linkedSheet, setLinkedSheet] = useState<LinkedGoogleSheet | null>(() => loadLinkedSheet());
  const [hasSheetsToken, setHasSheetsToken] = useState<boolean>(() => Boolean(getSheetsAccessToken()));
  const [sheetsBusy, setSheetsBusy] = useState(false);
  const [confirmSync, setConfirmSync] = useState(false);
  const [confirmUnlink, setConfirmUnlink] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchContactMessages();
      setMessages(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load messages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setHasSheetsToken(Boolean(getSheetsAccessToken()));
      setLinkedSheet(loadLinkedSheet());
      setConfirmSync(false);
      setConfirmUnlink(false);
    }
    if (open && isAdmin) {
      void loadMessages();
    }
  }, [open, isAdmin, loadMessages]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  const unreadCount = messages.filter((m) => m.status === 'new').length;

  const showTempNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => {
      setNotice((prev) => (prev === text ? null : prev));
    }, 3200);
  };

  const handleToggleStatus = async (msg: ContactMessageRecord) => {
    const nextStatus = msg.status === 'read' ? 'new' : 'read';
    setBusyId(msg.id);
    setError(null);
    try {
      await updateContactMessageStatus(msg.id, nextStatus);
      setMessages((prev) =>
        prev.map((item) => (item.id === msg.id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete message.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = () => {
    exportContactMessagesCsv(messages);
    setExportedNote(true);
    window.setTimeout(() => setExportedNote(false), 2000);
  };

  const handleSignInWithSheets = async () => {
    setAuthBusy(true);
    setError(null);
    try {
      await signInWithGoogleSheets();
      setHasSheetsToken(true);
      showTempNotice('Google Sheets connected for this session.');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const ensureToken = async (): Promise<string | null> => {
    const existingToken = getSheetsAccessToken();
    if (existingToken) return existingToken;
    setAuthBusy(true);
    try {
      const { accessToken } = await signInWithGoogleSheets();
      setHasSheetsToken(true);
      return accessToken;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to Google Sheets. Please try again.'
      );
      return null;
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCreateSheet = async () => {
    setError(null);
    const token = await ensureToken();
    if (!token) return;
    setSheetsBusy(true);
    try {
      const created = await createContactMessagesSheet(token, messages);
      setLinkedSheet(created);
      showTempNotice('Google Sheet created and synced to your account!');
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        clearSheetsAccessToken();
        setHasSheetsToken(false);
      }
      setError(err instanceof Error ? err.message : 'Could not create Google Sheet.');
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleConfirmedSync = async () => {
    if (!linkedSheet) return;
    setConfirmSync(false);
    setError(null);
    const token = await ensureToken();
    if (!token) return;
    setSheetsBusy(true);
    try {
      const updated = await syncMessagesToGoogleSheet(linkedSheet, token, messages);
      setLinkedSheet(updated);
      showTempNotice(`Synced ${messages.length} message(s) to Google Sheets!`);
    } catch (err) {
      if (err instanceof SheetsAuthError) {
        clearSheetsAccessToken();
        setHasSheetsToken(false);
      } else if (err instanceof SheetsNotFoundError) {
        clearLinkedSheet();
        setLinkedSheet(null);
      }
      setError(err instanceof Error ? err.message : 'Could not sync to Google Sheets.');
    } finally {
      setSheetsBusy(false);
    }
  };

  const handleUnlinkSheet = () => {
    clearLinkedSheet();
    setLinkedSheet(null);
    setConfirmUnlink(false);
    showTempNotice('Sheet unlinked. You can create a new one anytime.');
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-[#111111]/45 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Contact Messages Inbox"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-[820px] max-h-[86vh] rounded-[24px] bg-white border border-[#111111]/12 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 px-6 py-4 border-b border-[#E5E3DD] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#FFAE00]/18 text-[#111111] flex items-center justify-center shrink-0">
              <Inbox className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#111111] truncate">
                Saved Messages
              </h2>
              {isAdmin && (
                <p className="text-[11.5px] text-[#5C5C58]">
                  {messages.length} total{unreadCount > 0 ? ` · ${unreadCount} new` : ''}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authUser && (
              <button
                type="button"
                onClick={() => void onSignOutGoogle()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E3DD] text-[11.5px] font-semibold text-[#5C5C58] hover:text-[#111111] cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#E5E3DD] flex items-center justify-center text-[#111111] cursor-pointer"
              aria-label="Close messages inbox"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {!authUser ? (
            <div className="py-12 flex flex-col items-center text-center gap-5">
              <div className="w-12 h-12 rounded-full bg-[#FAF9F6] border border-[#E5E3DD] flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5 text-[#111111]" />
              </div>
              <div className="space-y-1.5 max-w-[42ch]">
                <h3 className="text-[17px] font-bold text-[#111111]">
                  Owner Sign-In Required
                </h3>
                <p className="text-[13.5px] text-[#5C5C58] leading-relaxed">
                  Messages sent from your Contact page stay private. Sign in with your owner Google account to view them, sync them to a live sheet in your Google Sheets account, or export an Excel CSV.
                </p>
              </div>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleSignInWithSheets()}
                data-no-hue-hover
                className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white border border-[#747775] hover:bg-[#F8FAFD] shadow-sm text-[14px] font-medium text-[#1F1F1F] cursor-pointer disabled:opacity-60 transition-colors"
              >
                <svg
                  className="w-[18px] h-[18px] shrink-0"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
              {error && <p className="text-[12.5px] text-red-600">{error}</p>}
            </div>
          ) : adminChecking ? (
            <div className="py-16 text-center text-[13.5px] text-[#5C5C58]">
              Checking access...
            </div>
          ) : !isAdmin ? (
            <div className="py-12 flex flex-col items-center text-center gap-3">
              <h3 className="text-[16px] font-bold text-[#111111]">
                This inbox is owner-only
              </h3>
              <p className="text-[13.5px] text-[#5C5C58] max-w-[40ch]">
                Signed in as <span className="font-semibold text-[#111111]">{authUser.email}</span>. Please sign in with the portfolio owner account to read submitted messages.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Google Sheets Sync Card */}
              <div className="rounded-2xl bg-[#F6FBF7] border border-[#188038]/20 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#188038]/12 text-[#188038] flex items-center justify-center shrink-0 mt-0.5">
                      <FileSpreadsheet className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-[#111111]">
                        {linkedSheet ? linkedSheet.title : 'Google Sheets (Live in Your Account)'}
                      </p>
                      <p className="text-[12px] text-[#5C5C58]">
                        {linkedSheet
                          ? linkedSheet.lastSyncedAtIso
                            ? `Last synced ${new Date(linkedSheet.lastSyncedAtIso).toLocaleString('en-IN', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}`
                            : 'Linked to your Google Sheets account.'
                          : 'Creates a spreadsheet directly in your Google Sheets account and mirrors all submitted messages.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!hasSheetsToken && (
                      <button
                        type="button"
                        disabled={authBusy || sheetsBusy}
                        onClick={() => void handleSignInWithSheets()}
                        data-no-hue-hover
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#188038]/40 text-[12px] font-semibold text-[#188038] hover:bg-[#188038]/6 cursor-pointer disabled:opacity-60"
                      >
                        {authBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                        )}
                        <span>{linkedSheet ? 'Reconnect Sheets' : 'Connect Google Sheets'}</span>
                      </button>
                    )}

                    {linkedSheet ? (
                      <>
                        <a
                          href={linkedSheet.spreadsheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-hue-outline inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#111111]/20 text-[12px] font-semibold text-[#111111]"
                        >
                          <span>Open Sheet</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          type="button"
                          disabled={sheetsBusy || authBusy}
                          onClick={() => {
                            if (!hasSheetsToken) {
                              void handleSignInWithSheets();
                              return;
                            }
                            setConfirmSync(true);
                          }}
                          className="btn-hue-dark inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#111111] text-white border border-[#111111] text-[12px] font-semibold cursor-pointer disabled:opacity-55"
                        >
                          {sheetsBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <RefreshCw className="w-3.5 h-3.5" />
                          )}
                          <span>Sync Now</span>
                        </button>

                        {!confirmUnlink ? (
                          <button
                            type="button"
                            onClick={() => setConfirmUnlink(true)}
                            data-no-hue-hover
                            className="px-2.5 py-1.5 rounded-full text-[11.5px] font-medium text-[#5C5C58] hover:text-[#111111] cursor-pointer"
                          >
                            Unlink
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handleUnlinkSheet}
                              data-no-hue-hover
                              className="px-2.5 py-1 rounded-full bg-[#111111] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Confirm Unlink
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmUnlink(false)}
                              data-no-hue-hover
                              className="px-2.5 py-1 rounded-full border border-[#E5E3DD] text-[11px] font-semibold text-[#111111] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </>
                    ) : hasSheetsToken ? (
                      <button
                        type="button"
                        disabled={sheetsBusy}
                        onClick={() => void handleCreateSheet()}
                        className="btn-hue-dark inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] text-white border border-[#111111] text-[12px] font-semibold cursor-pointer disabled:opacity-55"
                      >
                        {sheetsBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                        )}
                        <span>Create Google Sheet</span>
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Explicit Confirmation Before Updating Existing Google Sheet */}
                {confirmSync && linkedSheet && (
                  <div className="rounded-xl bg-white border border-[#188038]/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                    <span className="text-[#111111]">
                      Update <strong>{linkedSheet.title}</strong> with {messages.length}{' '}
                      {messages.length === 1 ? 'message' : 'messages'}? This refreshes the rows in the sheet.
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleConfirmedSync()}
                        data-no-hue-hover
                        className="px-3 py-1 rounded-full bg-[#188038] text-white text-[11.5px] font-semibold cursor-pointer"
                      >
                        Confirm Sync
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmSync(false)}
                        data-no-hue-hover
                        className="px-3 py-1 rounded-full border border-[#E5E3DD] text-[11.5px] font-semibold text-[#111111] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Action bar */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <p className="text-[12.5px] text-[#5C5C58]">
                  Saved privately in your database. Sync to Google Sheets or download an Excel CSV anytime.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void loadMessages()}
                    className="btn-hue-outline inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#111111]/25 text-[12px] font-semibold text-[#111111] cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>

                  <button
                    type="button"
                    disabled={messages.length === 0}
                    onClick={handleExport}
                    className="btn-hue-outline inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#111111]/25 text-[12px] font-semibold text-[#111111] cursor-pointer disabled:opacity-45"
                  >
                    {exportedNote ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Downloaded!</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {notice && (
                <div className="rounded-xl bg-[#EEF8F0] border border-[#188038]/25 px-4 py-2 text-[12.5px] text-[#146C2E] font-medium">
                  {notice}
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-[12.5px] text-red-700">
                  {error}
                </div>
              )}

              {loading && messages.length === 0 ? (
                <div className="py-12 text-center text-[13.5px] text-[#5C5C58]">
                  Loading messages...
                </div>
              ) : messages.length === 0 ? (
                <div className="py-12 rounded-2xl bg-[#FAF9F6] border border-dashed border-[#E5E3DD] text-center space-y-1">
                  <p className="text-[14.5px] font-semibold text-[#111111]">No messages yet</p>
                  <p className="text-[13px] text-[#5C5C58]">
                    Submissions from your Contact Us form will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => {
                    const isNew = msg.status === 'new';
                    const isBusy = busyId === msg.id;
                    const formattedDate = new Date(msg.createdAtMs).toLocaleString('en-IN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    return (
                      <div
                        key={msg.id}
                        className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                          isNew
                            ? 'bg-[#FFFDF5] border-[#FFAE00]/55'
                            : 'bg-[#FAF9F6]/70 border-[#E5E3DD]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[14.5px] font-bold text-[#111111]">
                                {msg.firstName} {msg.lastName}
                              </span>
                              {isNew && (
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FFAE00] text-[#111111]">
                                  New
                                </span>
                              )}
                            </div>
                            <a
                              href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: Your message on madhue')}`}
                              className="text-[12.5px] text-[#5C5C58] hover:text-[#111111] underline-offset-2 hover:underline"
                            >
                              {msg.email}
                            </a>
                          </div>
                          <span className="text-[11.5px] text-[#5C5C58]/80">{formattedDate}</span>
                        </div>

                        <p className="text-[13.5px] text-[#222222] leading-relaxed whitespace-pre-wrap break-words mb-3.5">
                          {msg.remarks}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#111111]/6">
                          <a
                            href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: Your message on madhue')}`}
                            className="btn-hue-outline inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#111111]/20 text-[11.5px] font-semibold text-[#111111]"
                          >
                            <Mail className="w-3 h-3" />
                            <span>Reply</span>
                          </a>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleStatus(msg)}
                            className="btn-hue-outline inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#111111]/20 text-[11.5px] font-semibold text-[#111111] cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3 h-3" />
                            <span>{isNew ? 'Mark Read' : 'Mark New'}</span>
                          </button>

                          {confirmDeleteId === msg.id ? (
                            <div className="inline-flex items-center gap-1.5 ml-auto">
                              <span className="text-[11.5px] text-red-600 font-medium">Delete?</span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(msg.id)}
                                className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                                data-no-hue-hover
                              >
                                Yes
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1 rounded-full border border-[#E5E3DD] text-[11px] font-semibold text-[#111111] cursor-pointer"
                                data-no-hue-hover
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(msg.id)}
                              className="inline-flex items-center gap-1 ml-auto px-2.5 py-1.5 rounded-full text-[11.5px] font-medium text-[#5C5C58] hover:text-red-600 cursor-pointer"
                              data-no-hue-hover
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
