import type { User } from 'firebase/auth';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  db,
  fetchFirestoreDocRest,
  handleFirestoreError,
  isFirestoreOfflineError,
  OperationType,
} from '../firebase';

export interface HomepageContent {
  introEyebrow: string;
  introRole: string;
  introDescription: string;
  introCtaPrimary: string;
  introCtaNote: string;
  introCtaSecondary: string;
  workEyebrow: string;
  workHeadline: string;
  workHeadlineLeft: string;
  workHeadlineRight: string;
  workCta: string;
  briefWord1: string;
  briefWord2: string;
  briefWord3: string;
  briefWord4: string;
  contactEyebrow: string;
  contactHeadline: string;
  contactPhoneTagline: string;
  contactDescription: string;
  contactCtaPrimary: string;
  contactCtaCopy: string;
  contactCtaBack: string;
  contactEmail: string;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const HOMEPAGE_FIELD_LIMITS: Record<keyof HomepageContent, { min: number; max: number }> = {
  introEyebrow: { min: 1, max: 60 },
  introRole: { min: 1, max: 80 },
  introDescription: { min: 1, max: 500 },
  introCtaPrimary: { min: 1, max: 60 },
  introCtaNote: { min: 0, max: 80 },
  introCtaSecondary: { min: 1, max: 60 },
  workEyebrow: { min: 1, max: 40 },
  workHeadline: { min: 1, max: 80 },
  workHeadlineLeft: { min: 1, max: 40 },
  workHeadlineRight: { min: 1, max: 60 },
  workCta: { min: 1, max: 60 },
  briefWord1: { min: 1, max: 30 },
  briefWord2: { min: 1, max: 30 },
  briefWord3: { min: 1, max: 30 },
  briefWord4: { min: 1, max: 30 },
  contactEyebrow: { min: 1, max: 80 },
  contactHeadline: { min: 1, max: 80 },
  contactPhoneTagline: { min: 1, max: 160 },
  contactDescription: { min: 1, max: 400 },
  contactCtaPrimary: { min: 1, max: 60 },
  contactCtaCopy: { min: 1, max: 60 },
  contactCtaBack: { min: 1, max: 60 },
  contactEmail: { min: 5, max: 120 },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STORAGE_KEY = 'madhue_homepage_content_cache_v1';
const DOC_PATH = 'siteContent/homepage';

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  introEyebrow: "Hi, I'm",
  introRole: 'Creative Director',
  introDescription:
    'I build brands, herd creative teams, and run on alarming amounts of coffee. The dark circles under my eyes aren’t a filter—they’re just what happens when you care a little too much about getting the details right.',
  introCtaPrimary: 'Meet the HUE-man',
  introCtaNote: 'click here to know more',
  introCtaSecondary: "let's see some work",
  workEyebrow: 'The',
  workHeadline: 'non-boring part.',
  workHeadlineLeft: 'non-',
  workHeadlineRight: 'boring part.',
  workCta: 'See All Work',
  briefWord1: 'What',
  briefWord2: 'backs',
  briefWord3: 'the',
  briefWord4: 'brief',
  contactEyebrow: 'A little shy, but',
  contactHeadline: 'very friendly.',
  contactPhoneTagline: 'Got a brief or a pitch? Let’s talk.',
  contactDescription:
    'Got a messy brief, a half-baked pitch deck, or just strong opinions about kerning? Let’s talk.',
  contactCtaPrimary: 'Get in Touch →',
  contactCtaCopy: 'Copy Email',
  contactCtaBack: '↺ Back to Start',
  contactEmail: 'madhukar.khare22@gmail.com',
};

const CONTENT_KEYS = Object.keys(DEFAULT_HOMEPAGE_CONTENT) as Array<keyof HomepageContent>;

function mergeWithDefaults(raw: Partial<Record<string, unknown>> | null | undefined): HomepageContent {
  const next: HomepageContent = { ...DEFAULT_HOMEPAGE_CONTENT };
  if (!raw || typeof raw !== 'object') return next;
  for (const key of CONTENT_KEYS) {
    const val = raw[key];
    if (typeof val === 'string') {
      const limit = HOMEPAGE_FIELD_LIMITS[key];
      const trimmed = val.slice(0, limit.max);
      if (trimmed.length >= limit.min) {
        if (key === 'contactEmail' && !EMAIL_PATTERN.test(trimmed)) continue;
        next[key] = trimmed;
      }
    }
  }
  return next;
}

export function sanitizeHomepageContent(content: HomepageContent): {
  sanitized: HomepageContent;
  error: string | null;
} {
  const sanitized: HomepageContent = { ...DEFAULT_HOMEPAGE_CONTENT };

  for (const key of CONTENT_KEYS) {
    const limit = HOMEPAGE_FIELD_LIMITS[key];
    const cleaned = (content[key] ?? '').trim().slice(0, limit.max);
    if (cleaned.length < limit.min) {
      return {
        sanitized,
        error: key === 'contactEmail' ? 'Please enter a valid contact email.' : 'A required text field cannot be empty.',
      };
    }
    if (key === 'contactEmail' && !EMAIL_PATTERN.test(cleaned)) {
      return {
        sanitized,
        error: 'Please enter a valid contact email address.',
      };
    }
    sanitized[key] = cleaned;
  }

  return { sanitized, error: null };
}

export function loadCachedHomepageContent(): HomepageContent {
  if (typeof window === 'undefined') return { ...DEFAULT_HOMEPAGE_CONTENT };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_HOMEPAGE_CONTENT };
    return mergeWithDefaults(JSON.parse(raw) as Partial<Record<string, unknown>>);
  } catch {
    return { ...DEFAULT_HOMEPAGE_CONTENT };
  }
}

function writeCache(content: HomepageContent) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  } catch {
    // Ignore storage quota errors
  }
}

function clearCache() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchHomepageContent(): Promise<HomepageContent> {
  try {
    const restData = await fetchFirestoreDocRest(DOC_PATH);
    if (!restData) {
      return { ...DEFAULT_HOMEPAGE_CONTENT };
    }
    const merged = mergeWithDefaults(restData);
    writeCache(merged);
    return merged;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      return loadCachedHomepageContent();
    }
    handleFirestoreError(error, OperationType.GET, DOC_PATH);
  }
}

export async function saveHomepageContent(
  content: HomepageContent,
  userId: string
): Promise<HomepageContent> {
  const { sanitized, error } = sanitizeHomepageContent(content);
  if (error) {
    throw new Error(error);
  }

  const ref = doc(db, 'siteContent', 'homepage');
  try {
    await setDoc(ref, {
      ...sanitized,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
    writeCache(sanitized);
    return sanitized;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, DOC_PATH);
  }
}

export async function resetHomepageContentInFirestore(): Promise<HomepageContent> {
  const ref = doc(db, 'siteContent', 'homepage');
  try {
    await deleteDoc(ref);
    clearCache();
    return { ...DEFAULT_HOMEPAGE_CONTENT };
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, DOC_PATH);
  }
}

export async function checkIsHomepageAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const ref = doc(db, 'admins', user.uid);
  try {
    const snap = await getDoc(ref);
    return snap.exists();
  } catch (err) {
    console.error('Admin check failed:', err);
    return false;
  }
}
