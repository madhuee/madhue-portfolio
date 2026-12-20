import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirestoreOfflineError,
  OperationType,
} from '../firebase';

export const CONTACT_MESSAGES_COLLECTION = 'contactMessages';

// Synchronized verbatim with firebase-blueprint.json and firestore.rules
export const CONTACT_FIELD_LIMITS = {
  firstNameMin: 1,
  firstNameMax: 80,
  lastNameMin: 1,
  lastNameMax: 80,
  emailMin: 5,
  emailMax: 120,
  remarksMin: 1,
  remarksMax: 2000,
} as const;

export const CONTACT_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactMessageStatus = 'new' | 'read';

export interface ContactMessageInput {
  firstName: string;
  lastName: string;
  email: string;
  remarks: string;
}

export interface ContactMessageRecord extends ContactMessageInput {
  id: string;
  status: ContactMessageStatus;
  createdAtMs: number;
  createdAtIso: string;
}

export function validateContactMessageInput(input: ContactMessageInput): string | null {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const email = input.email.trim();
  const remarks = input.remarks.trim();

  if (
    firstName.length < CONTACT_FIELD_LIMITS.firstNameMin ||
    firstName.length > CONTACT_FIELD_LIMITS.firstNameMax
  ) {
    return `Please enter your first name (${CONTACT_FIELD_LIMITS.firstNameMax} characters max).`;
  }
  if (
    lastName.length < CONTACT_FIELD_LIMITS.lastNameMin ||
    lastName.length > CONTACT_FIELD_LIMITS.lastNameMax
  ) {
    return `Please enter your last name (${CONTACT_FIELD_LIMITS.lastNameMax} characters max).`;
  }
  if (
    email.length < CONTACT_FIELD_LIMITS.emailMin ||
    email.length > CONTACT_FIELD_LIMITS.emailMax ||
    !CONTACT_EMAIL_REGEX.test(email)
  ) {
    return 'Please enter a valid email address.';
  }
  if (
    remarks.length < CONTACT_FIELD_LIMITS.remarksMin ||
    remarks.length > CONTACT_FIELD_LIMITS.remarksMax
  ) {
    return `Please share a short message (${CONTACT_FIELD_LIMITS.remarksMax} characters max).`;
  }
  return null;
}

function normalizeTimestamp(raw: unknown): { ms: number; iso: string } {
  if (raw instanceof Timestamp) {
    const ms = raw.toMillis();
    return { ms, iso: new Date(ms).toISOString() };
  }
  if (typeof raw === 'string') {
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms)) return { ms, iso: new Date(ms).toISOString() };
  }
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'seconds' in raw &&
    typeof (raw as { seconds?: unknown }).seconds === 'number'
  ) {
    const ms = (raw as { seconds: number }).seconds * 1000;
    return { ms, iso: new Date(ms).toISOString() };
  }
  const now = Date.now();
  return { ms: now, iso: new Date(now).toISOString() };
}

export async function submitContactMessage(
  input: ContactMessageInput
): Promise<{ id: string }> {
  const firstName = input.firstName.trim().slice(0, CONTACT_FIELD_LIMITS.firstNameMax);
  const lastName = input.lastName.trim().slice(0, CONTACT_FIELD_LIMITS.lastNameMax);
  const email = input.email.trim().slice(0, CONTACT_FIELD_LIMITS.emailMax);
  const remarks = input.remarks.trim().slice(0, CONTACT_FIELD_LIMITS.remarksMax);

  const validationError = validateContactMessageInput({
    firstName,
    lastName,
    email,
    remarks,
  });
  if (validationError) {
    throw new Error(validationError);
  }

  try {
    const ref = await addDoc(collection(db, CONTACT_MESSAGES_COLLECTION), {
      firstName,
      lastName,
      email,
      remarks,
      status: 'new' as ContactMessageStatus,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id };
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new Error(
        'Could not reach the message server right now. Please try again in a moment or use the email button above.'
      );
    }
    handleFirestoreError(error, OperationType.CREATE, CONTACT_MESSAGES_COLLECTION);
  }
}

export async function fetchContactMessages(): Promise<ContactMessageRecord[]> {
  try {
    const q = query(
      collection(db, CONTACT_MESSAGES_COLLECTION),
      where('status', 'in', ['new', 'read']),
      limit(200)
    );
    const snap = await getDocs(q);
    const rows: ContactMessageRecord[] = snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const ts = normalizeTimestamp(data.createdAt);
      const status: ContactMessageStatus = data.status === 'read' ? 'read' : 'new';
      return {
        id: docSnap.id,
        firstName: String(data.firstName ?? ''),
        lastName: String(data.lastName ?? ''),
        email: String(data.email ?? ''),
        remarks: String(data.remarks ?? ''),
        status,
        createdAtMs: ts.ms,
        createdAtIso: ts.iso,
      };
    });
    rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return rows;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new Error('Could not connect to fetch messages. Check your internet connection and try again.');
    }
    handleFirestoreError(error, OperationType.LIST, CONTACT_MESSAGES_COLLECTION);
  }
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactMessageStatus
): Promise<void> {
  const path = `${CONTACT_MESSAGES_COLLECTION}/${id}`;
  try {
    await updateDoc(doc(db, CONTACT_MESSAGES_COLLECTION, id), { status });
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new Error('Could not update message status while offline.');
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  const path = `${CONTACT_MESSAGES_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, CONTACT_MESSAGES_COLLECTION, id));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new Error('Could not delete message while offline.');
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) and quote per RFC 4180
function escapeCsvCell(raw: string): string {
  const trimmed = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportContactMessagesCsv(messages: ContactMessageRecord[]): void {
  const headers = [
    'Received Date',
    'Status',
    'First Name',
    'Last Name',
    'Email',
    'Message / Remarks',
  ];

  const rows = messages.map((msg) => {
    const formattedDate = new Date(msg.createdAtMs).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    return [
      escapeCsvCell(formattedDate),
      escapeCsvCell(msg.status === 'read' ? 'Read' : 'New'),
      escapeCsvCell(msg.firstName),
      escapeCsvCell(msg.lastName),
      escapeCsvCell(msg.email),
      escapeCsvCell(msg.remarks),
    ].join(',');
  });

  // Prepend UTF-8 BOM so Microsoft Excel detects UTF-8 encoding automatically
  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `madhue-contact-messages-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
