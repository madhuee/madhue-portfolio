import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { Check, Loader2, LogOut, Mail, RotateCcw, Save, X } from 'lucide-react';
import { HOMEPAGE_FIELD_LIMITS } from '../utils/homepageContent';

interface HomepageEditToolbarProps {
  activeStop: number;
  user: User | null;
  isAdmin: boolean;
  adminChecking: boolean;
  isDirty: boolean;
  saving: boolean;
  feedback: { type: 'ok' | 'error'; message: string } | null;
  contactEmail: string;
  onChangeContactEmail: (email: string) => void;
  onJumpToStop: (stopIdx: number) => void;
  onSave: () => void;
  onDiscard: () => void;
  onReset: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onExit: () => void;
}

const STOP_LABELS = ['Intro', 'Work', 'Brief', 'Contact'] as const;

export const HomepageEditToolbar: React.FC<HomepageEditToolbarProps> = ({
  activeStop,
  user,
  isAdmin,
  adminChecking,
  isDirty,
  saving,
  feedback,
  contactEmail,
  onChangeContactEmail,
  onJumpToStop,
  onSave,
  onDiscard,
  onReset,
  onSignIn,
  onSignOut,
  onExit,
}) => {
  const [showEmailEditor, setShowEmailEditor] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      data-edit-toolbar="true"
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[120] w-[min(680px,94vw)] rounded-2xl bg-[#111111]/95 text-white border border-white/15 backdrop-blur-md shadow-[0_18px_48px_rgba(0,0,0,0.34)] px-3 py-2.5 sm:px-4 sm:py-3"
    >
      {/* Inline Public Contact Email Editor */}
      {showEmailEditor && isAdmin && (
        <div className="mb-2.5 pb-2.5 border-b border-white/12 flex flex-wrap items-center gap-2">
          <label
            htmlFor="hm-contact-email-input"
            className="text-[11px] font-semibold uppercase tracking-wider text-white/70 shrink-0"
          >
            Copy Email
          </label>
          <input
            id="hm-contact-email-input"
            type="email"
            value={contactEmail}
            maxLength={HOMEPAGE_FIELD_LIMITS.contactEmail.max}
            onChange={(e) => onChangeContactEmail(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder="name@domain.com"
            className="flex-1 min-w-[180px] rounded-lg bg-white/10 border border-white/20 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 outline-none focus:border-[#FFAE00]"
          />
          <button
            type="button"
            data-no-hue-hover
            onClick={() => setShowEmailEditor(false)}
            className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Top Row: Stop Switcher + Close */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-[#FFAE00] mr-0.5" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFAE00] mr-1">
            Edit Home
          </span>
          <div className="flex items-center gap-1 bg-white/10 rounded-full p-0.5">
            {STOP_LABELS.map((label, idx) => (
              <button
                key={label}
                type="button"
                data-no-hue-hover
                onClick={() => onJumpToStop(idx)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeStop === idx
                    ? 'bg-[#FFAE00] text-[#111111]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          data-no-hue-hover
          onClick={onExit}
          className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>Done</span>
        </button>
      </div>

      {/* Action Row: Auth Gate or Save/Discard/Reset Controls */}
      <div className="mt-2 pt-2 border-t border-white/12 flex flex-wrap items-center justify-between gap-2">
        {!user ? (
          <>
            <p className="text-[11.5px] text-white/75 leading-snug">
              Tap any outlined text to preview. Sign in to save live for everyone.
            </p>
            <button
              type="button"
              data-no-hue-hover
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FFAE00] hover:bg-[#ffb924] text-[#111111] px-3.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Sign in with Google
            </button>
          </>
        ) : adminChecking ? (
          <div className="flex items-center gap-2 text-xs text-white/75">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FFAE00]" />
            <span>Checking edit access…</span>
          </div>
        ) : !isAdmin ? (
          <>
            <p className="text-[11.5px] text-amber-200/90 leading-snug">
              Signed in as {user.email}. Only the site owner can publish live changes.
            </p>
            <button
              type="button"
              data-no-hue-hover
              onClick={onSignOut}
              className="inline-flex items-center gap-1 rounded-full bg-white/12 hover:bg-white/20 px-3 py-1.5 text-[11.5px] font-semibold cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch account</span>
            </button>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-no-hue-hover
                onClick={onSave}
                disabled={saving || !isDirty}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFAE00] hover:bg-[#ffb924] disabled:opacity-45 disabled:cursor-not-allowed text-[#111111] px-3.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{saving ? 'Saving…' : 'Save Live'}</span>
              </button>

              {isDirty && (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={onDiscard}
                  disabled={saving}
                  className="rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/90 cursor-pointer"
                >
                  Discard
                </button>
              )}

              <button
                type="button"
                data-no-hue-hover
                onClick={() => setShowEmailEditor((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold cursor-pointer ${
                  showEmailEditor
                    ? 'bg-white text-[#111111]'
                    : 'bg-white/10 hover:bg-white/20 text-white/90'
                }`}
              >
                <Mail className="w-3 h-3" />
                <span>Email</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  data-no-hue-hover
                  onClick={() => setConfirmReset(true)}
                  disabled={saving}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white/80 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => {
                      setConfirmReset(false);
                      onReset();
                    }}
                    className="rounded-full bg-red-500 hover:bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    data-no-hue-hover
                    onClick={() => setConfirmReset(false)}
                    className="rounded-full bg-white/10 px-2 py-1.5 text-[11px] font-semibold text-white/80 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              data-no-hue-hover
              onClick={onSignOut}
              title={`Signed in as ${user.email}`}
              className="inline-flex items-center gap-1 rounded-full bg-white/8 hover:bg-white/18 px-2.5 py-1.5 text-[11px] font-medium text-white/75 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </>
        )}
      </div>

      {/* Transient feedback message */}
      {feedback && (
        <div
          className={`mt-2 text-[11.5px] font-medium flex items-center gap-1.5 ${
            feedback.type === 'error' ? 'text-red-300' : 'text-emerald-300'
          }`}
        >
          {feedback.type === 'ok' && <Check className="w-3.5 h-3.5 shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}
    </div>
  );
};
