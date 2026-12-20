import { clearSheetsAccessToken } from '../firebase';
import type { ContactMessageRecord } from './contactMessages';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
const LINKED_SHEET_STORAGE_KEY = 'madhue_contact_messages_sheet_v1';
const DEFAULT_SHEET_TITLE = 'madhue Contact Messages';
const DEFAULT_TAB_NAME = 'Messages';

export interface LinkedGoogleSheet {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  tabName: string;
  lastSyncedAtIso?: string;
}

export class SheetsAuthError extends Error {
  constructor(message = 'Your Google Sheets session expired. Please reconnect.') {
    super(message);
    this.name = 'SheetsAuthError';
  }
}

export class SheetsNotFoundError extends Error {
  constructor(message = 'The previously linked Google Sheet could not be found.') {
    super(message);
    this.name = 'SheetsNotFoundError';
  }
}

export function loadLinkedSheet(): LinkedGoogleSheet | null {
  try {
    const raw = window.localStorage.getItem(LINKED_SHEET_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LinkedGoogleSheet>;
    if (!parsed.spreadsheetId || !parsed.spreadsheetUrl) return null;
    return {
      spreadsheetId: String(parsed.spreadsheetId),
      spreadsheetUrl: String(parsed.spreadsheetUrl),
      title: String(parsed.title || DEFAULT_SHEET_TITLE),
      tabName: String(parsed.tabName || DEFAULT_TAB_NAME),
      lastSyncedAtIso: parsed.lastSyncedAtIso ? String(parsed.lastSyncedAtIso) : undefined,
    };
  } catch {
    return null;
  }
}

export function saveLinkedSheet(sheet: LinkedGoogleSheet): void {
  try {
    window.localStorage.setItem(LINKED_SHEET_STORAGE_KEY, JSON.stringify(sheet));
  } catch {
    // ignore storage quota errors
  }
}

export function clearLinkedSheet(): void {
  try {
    window.localStorage.removeItem(LINKED_SHEET_STORAGE_KEY);
  } catch {
    // ignore
  }
}

async function parseApiError(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { error?: { message?: string } };
    if (body.error?.message) return body.error.message;
  } catch {
    // keep fallback
  }
  return fallback;
}

async function sheetsFetch(
  url: string,
  accessToken: string,
  init?: RequestInit
): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (res.status === 401) {
    clearSheetsAccessToken();
    throw new SheetsAuthError();
  }
  if (res.status === 404) {
    throw new SheetsNotFoundError();
  }
  return res;
}

function buildRowsFromMessages(messages: ContactMessageRecord[]): string[][] {
  const header = [
    'Message ID',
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
      msg.id,
      formattedDate,
      msg.status === 'read' ? 'Read' : 'New',
      msg.firstName,
      msg.lastName,
      msg.email,
      msg.remarks,
    ];
  });

  return [header, ...rows];
}

function quoteTabName(tabName: string): string {
  return `'${tabName.replace(/'/g, "''")}'`;
}

export async function fetchSheetMetadata(
  spreadsheetId: string,
  accessToken: string
): Promise<{ title: string; tabName: string; spreadsheetUrl: string }> {
  const res = await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=properties.title,spreadsheetUrl,sheets.properties.title`,
    accessToken,
    { method: 'GET' }
  );
  if (!res.ok) {
    throw new Error(await parseApiError(res, 'Could not read Google Sheet details.'));
  }
  const data = (await res.json()) as {
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: Array<{ properties?: { title?: string } }>;
  };
  const title = data.properties?.title || DEFAULT_SHEET_TITLE;
  const tabName = data.sheets?.[0]?.properties?.title || DEFAULT_TAB_NAME;
  const spreadsheetUrl =
    data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
  return { title, tabName, spreadsheetUrl };
}

export async function createContactMessagesSheet(
  accessToken: string,
  messages: ContactMessageRecord[]
): Promise<LinkedGoogleSheet> {
  const createRes = await sheetsFetch(SHEETS_API_BASE, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title: DEFAULT_SHEET_TITLE },
      sheets: [
        {
          properties: {
            title: DEFAULT_TAB_NAME,
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    throw new Error(
      await parseApiError(createRes, 'Could not create the Google Sheet in your account.')
    );
  }

  const created = (await createRes.json()) as {
    spreadsheetId?: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  if (!created.spreadsheetId) {
    throw new Error('Google Sheets did not return a spreadsheet ID.');
  }

  const sheet: LinkedGoogleSheet = {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    title: created.properties?.title || DEFAULT_SHEET_TITLE,
    tabName: created.sheets?.[0]?.properties?.title || DEFAULT_TAB_NAME,
  };

  const synced = await syncMessagesToGoogleSheet(sheet, accessToken, messages);
  return synced;
}

export async function syncMessagesToGoogleSheet(
  sheet: LinkedGoogleSheet,
  accessToken: string,
  messages: ContactMessageRecord[]
): Promise<LinkedGoogleSheet> {
  // Always read live metadata first so we never hardcode a tab name that may have been renamed
  const meta = await fetchSheetMetadata(sheet.spreadsheetId, accessToken);
  const quotedTab = quoteTabName(meta.tabName);

  // Clear existing rows so deletions and read-status toggles stay cleanly mirrored
  const clearRes = await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(sheet.spreadsheetId)}/values/${encodeURIComponent(
      `${quotedTab}!A:G`
    )}:clear`,
    accessToken,
    { method: 'POST', body: '{}' }
  );
  if (!clearRes.ok) {
    throw new Error(await parseApiError(clearRes, 'Could not clear existing rows before sync.'));
  }

  // Write with RAW input option to prevent spreadsheet formula injection
  const values = buildRowsFromMessages(messages);
  const updateRes = await sheetsFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(sheet.spreadsheetId)}/values/${encodeURIComponent(
      `${quotedTab}!A1:G${values.length}`
    )}?valueInputOption=RAW`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({
        range: `${quotedTab}!A1:G${values.length}`,
        majorDimension: 'ROWS',
        values,
      }),
    }
  );

  if (!updateRes.ok) {
    throw new Error(await parseApiError(updateRes, 'Could not write messages to Google Sheets.'));
  }

  const updated: LinkedGoogleSheet = {
    spreadsheetId: sheet.spreadsheetId,
    spreadsheetUrl: meta.spreadsheetUrl,
    title: meta.title,
    tabName: meta.tabName,
    lastSyncedAtIso: new Date().toISOString(),
  };
  saveLinkedSheet(updated);
  return updated;
}
