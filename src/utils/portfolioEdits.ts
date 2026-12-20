import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirestoreOfflineError,
  OperationType,
  queryPublishedPortfolioEditsRest,
} from '../firebase';
import { BrandItem, MediaSlide, ProjectItem } from '../types/portfolio';

export interface BrandTextEdits {
  name?: string;
  industry?: string;
  eyebrow?: string;
  summary?: string;
  role?: string;
  deliverables?: string;
  liveUrl?: string;
  liveUrlLabel?: string;
  typeToken?: string;
}

export interface ProjectTextEdits {
  tabLabel?: string;
  brief?: string;
  whatWeDid?: string;
  designSystem?: string;
  typeToken?: string;
}

export interface PortfolioMediaEdits {
  projectMedia: Record<string, MediaSlide[]>;
  brandHeaders: Record<string, string>;
  brandTexts: Record<string, BrandTextEdits>;
  projectTexts: Record<string, ProjectTextEdits>;
}

const EDITS_STORAGE_KEY = 'hue_portfolio_case_edits_v1';
const BLOB_PREFIX = 'idb-blob://';
const BLOB_DB_NAME = 'hue_case_study_blobs_v1';
const BLOB_STORE_NAME = 'media_blobs';

const EMPTY_EDITS: PortfolioMediaEdits = {
  projectMedia: {},
  brandHeaders: {},
  brandTexts: {},
  projectTexts: {},
};

// In-memory cache mapping idb-blob://<id> -> live object URL (or data URL)
const resolvedBlobUrls = new Map<string, string>();
const blobMimeTypes = new Map<string, string>();

function openBlobDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(BLOB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BLOB_STORE_NAME)) {
        db.createObjectStore(BLOB_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function isBlobToken(val?: string): boolean {
  return Boolean(val && val.startsWith(BLOB_PREFIX));
}

export function resolveMediaUrl(val?: string): string | undefined {
  if (!val) return val;
  if (val.startsWith(BLOB_PREFIX)) {
    return resolvedBlobUrls.get(val) || undefined;
  }
  return val;
}

export function getBlobMimeType(val?: string): string | undefined {
  if (!val || !val.startsWith(BLOB_PREFIX)) return undefined;
  return blobMimeTypes.get(val);
}

/**
 * Loads all persisted media blobs (images, videos, audio, documents) from IndexedDB
 * into live browser Object URLs so large uploaded files survive refreshes cleanly.
 */
export async function hydrateSavedMediaBlobs(): Promise<void> {
  try {
    const db = await openBlobDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(BLOB_STORE_NAME, 'readonly');
      const store = tx.objectStore(BLOB_STORE_NAME);
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor) {
          resolve();
          return;
        }
        const key = String(cursor.key);
        const token = key.startsWith(BLOB_PREFIX) ? key : `${BLOB_PREFIX}${key}`;
        const blob = cursor.value as Blob;
        if (blob instanceof Blob && !resolvedBlobUrls.has(token)) {
          resolvedBlobUrls.set(token, URL.createObjectURL(blob));
          if (blob.type) blobMimeTypes.set(token, blob.type);
        }
        cursor.continue();
      };
      cursorReq.onerror = () => resolve();
    });
  } catch {
    // Ignore IndexedDB unavailability in restricted environments
  }
}

export async function saveMediaFileBlob(file: File): Promise<{
  token: string;
  objectUrl: string;
  kind: 'image' | 'video' | 'audio' | 'document';
  mimeType: string;
  fileName: string;
}> {
  const kind = inferMediaKindFromFile(file);
  const mimeType = file.type || '';
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const token = `${BLOB_PREFIX}${id}`;
  const objectUrl = URL.createObjectURL(file);
  resolvedBlobUrls.set(token, objectUrl);
  if (mimeType) blobMimeTypes.set(token, mimeType);

  try {
    const db = await openBlobDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BLOB_STORE_NAME, 'readwrite');
      const store = tx.objectStore(BLOB_STORE_NAME);
      const req = store.put(file, token);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Fallback cleanly to data URL when IndexedDB is blocked
    if (file.size < 2_500_000) {
      const dataUrl = await fileToOptimizedDataUrl(file);
      resolvedBlobUrls.set(token, dataUrl);
      return { token: dataUrl, objectUrl: dataUrl, kind, mimeType, fileName: file.name };
    }
  }

  return { token, objectUrl, kind, mimeType, fileName: file.name };
}

export function inferMediaKindFromFile(file: File): 'image' | 'video' | 'audio' | 'document' {
  const mime = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  if (mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|avi|mkv|ogv)$/.test(name)) {
    return 'video';
  }
  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/.test(name)) {
    return 'audio';
  }
  if (
    mime.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|svg|avif|bmp|ico|tiff?)$/.test(name)
  ) {
    return 'image';
  }
  return 'document';
}

export function inferMediaKindFromUrl(url: string): 'image' | 'video' | 'audio' | 'document' {
  const clean = url.split('?')[0].split('#')[0].toLowerCase();
  if (url.startsWith('data:video/') || /\.(mp4|webm|mov|m4v|ogv)$/.test(clean)) {
    return 'video';
  }
  if (url.startsWith('data:audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|opus)$/.test(clean)) {
    return 'audio';
  }
  if (
    url.startsWith('data:application/pdf') ||
    /\.(pdf|doc|docx|ppt|pptx|txt|csv)$/.test(clean)
  ) {
    return 'document';
  }
  return 'image';
}

export function loadPortfolioEdits(): PortfolioMediaEdits {
  if (typeof window === 'undefined') return EMPTY_EDITS;
  try {
    const raw = window.localStorage.getItem(EDITS_STORAGE_KEY);
    if (!raw) return EMPTY_EDITS;
    const parsed = JSON.parse(raw) as Partial<PortfolioMediaEdits>;
    return {
      projectMedia:
        parsed.projectMedia && typeof parsed.projectMedia === 'object' ? parsed.projectMedia : {},
      brandHeaders:
        parsed.brandHeaders && typeof parsed.brandHeaders === 'object' ? parsed.brandHeaders : {},
      brandTexts:
        parsed.brandTexts && typeof parsed.brandTexts === 'object' ? parsed.brandTexts : {},
      projectTexts:
        parsed.projectTexts && typeof parsed.projectTexts === 'object' ? parsed.projectTexts : {},
    };
  } catch {
    return EMPTY_EDITS;
  }
}

export function savePortfolioEdits(edits: PortfolioMediaEdits): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EDITS_STORAGE_KEY, JSON.stringify(edits));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function resolveSlideMedia(slide: MediaSlide): MediaSlide {
  return {
    ...slide,
    src: resolveMediaUrl(slide.src),
    videoSrc: resolveMediaUrl(slide.videoSrc),
    audioSrc: resolveMediaUrl(slide.audioSrc),
    poster: resolveMediaUrl(slide.poster),
  };
}

export function applyEditsToProjects(
  baseProjects: ProjectItem[],
  edits: PortfolioMediaEdits
): ProjectItem[] {
  return baseProjects.map((project) => {
    const overrideMedia = edits.projectMedia[project.id];
    const textOverride = edits.projectTexts?.[project.id];
    const resolvedMedia = (overrideMedia ?? project.media).map(resolveSlideMedia);
    return {
      ...project,
      ...(textOverride || {}),
      media: resolvedMedia,
    };
  });
}

export function applyEditsToBrands(
  baseBrands: BrandItem[],
  edits: PortfolioMediaEdits
): BrandItem[] {
  return baseBrands.map((brand) => {
    const overrideHeader = edits.brandHeaders[brand.id];
    const textOverride = edits.brandTexts?.[brand.id];
    const resolvedOverride = resolveMediaUrl(overrideHeader);
    const resolvedHeader = resolvedOverride ?? brand.headerImage;
    const resolvedBanner = resolvedOverride ?? brand.bannerImage ?? resolvedHeader;
    return {
      ...brand,
      ...(textOverride || {}),
      headerImage: resolvedHeader,
      bannerImage: resolvedBanner,
    };
  });
}

/**
 * Converts a chosen local File into a Data URL (compressing large raster images cleanly
 * while keeping SVGs, GIFs, video, audio, and documents intact).
 */
export function fileToOptimizedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty file data.'));
        return;
      }

      const isRasterImage =
        file.type.startsWith('image/') &&
        file.type !== 'image/svg+xml' &&
        file.type !== 'image/gif';

      if (!isRasterImage || result.length < 320_000) {
        resolve(result);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxDim = 1800;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/webp', 0.88);
        resolve(compressed && compressed.length < result.length ? compressed : result);
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

const PORTFOLIO_COLLECTION = 'portfolioEdits';
const BRAND_TEXT_KEYS: Array<keyof BrandTextEdits> = [
  'name',
  'industry',
  'eyebrow',
  'summary',
  'role',
  'deliverables',
  'liveUrl',
  'liveUrlLabel',
  'typeToken',
];

function stripUndefined<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return val;
}

function isRemoteOrAssetUrl(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith(BLOB_PREFIX)) return false;
  if (url.startsWith('data:')) {
    // Only allow compact data URLs in Firestore to stay well beneath the 1MB doc limit
    return url.length < 180_000;
  }
  return true;
}

export async function fetchAllPortfolioEditsFromFirestore(): Promise<PortfolioMediaEdits> {
  const result: PortfolioMediaEdits = {
    projectMedia: {},
    brandHeaders: {},
    brandTexts: {},
    projectTexts: {},
  };

  try {
    const docs = await queryPublishedPortfolioEditsRest();
    for (const docSnap of docs) {
      const data = docSnap.data as {
        brandId?: string;
        brandHeader?: string;
        brandText?: BrandTextEdits;
        projectTexts?: Record<string, ProjectTextEdits>;
        projectMedia?: Record<string, MediaSlide[]>;
      };
      const bId = data.brandId || docSnap.id;
      if (data.brandHeader && typeof data.brandHeader === 'string') {
        result.brandHeaders[bId] = data.brandHeader;
      }
      if (data.brandText && typeof data.brandText === 'object') {
        result.brandTexts[bId] = data.brandText;
      }
      if (data.projectTexts && typeof data.projectTexts === 'object') {
        for (const [pid, pText] of Object.entries(data.projectTexts)) {
          if (pText && typeof pText === 'object') {
            result.projectTexts[pid] = pText;
          }
        }
      }
      if (data.projectMedia && typeof data.projectMedia === 'object') {
        for (const [pid, slides] of Object.entries(data.projectMedia)) {
          if (Array.isArray(slides)) {
            result.projectMedia[pid] = slides;
          }
        }
      }
    }
    return result;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      return result;
    }
    handleFirestoreError(error, OperationType.LIST, PORTFOLIO_COLLECTION);
  }
}

export function mergePortfolioEdits(
  localEdits: PortfolioMediaEdits,
  remoteEdits: PortfolioMediaEdits
): PortfolioMediaEdits {
  return {
    projectMedia: { ...localEdits.projectMedia, ...remoteEdits.projectMedia },
    brandHeaders: { ...localEdits.brandHeaders, ...remoteEdits.brandHeaders },
    brandTexts: { ...localEdits.brandTexts, ...remoteEdits.brandTexts },
    projectTexts: { ...localEdits.projectTexts, ...remoteEdits.projectTexts },
  };
}

export async function saveBrandEditsToFirestore(
  brandId: string,
  projectIds: string[],
  edits: PortfolioMediaEdits,
  userId: string
): Promise<{ skippedLocalMedia: boolean }> {
  let skippedLocalMedia = false;

  const rawHeader = edits.brandHeaders[brandId] || '';
  let brandHeader = '';
  if (rawHeader) {
    if (isRemoteOrAssetUrl(rawHeader) && rawHeader.length <= 2000) {
      brandHeader = rawHeader;
    } else {
      skippedLocalMedia = true;
    }
  }

  const rawBrandText = edits.brandTexts?.[brandId] || {};
  const brandText: Record<string, string> = {};
  for (const key of BRAND_TEXT_KEYS) {
    const val = rawBrandText[key];
    if (typeof val === 'string') {
      brandText[key] = val;
    }
  }

  const projectTexts: Record<string, ProjectTextEdits> = {};
  const projectMedia: Record<string, MediaSlide[]> = {};

  for (const pid of projectIds.slice(0, 25)) {
    const pText = edits.projectTexts?.[pid];
    if (pText && typeof pText === 'object') {
      projectTexts[pid] = stripUndefined(pText);
    }

    const slides = edits.projectMedia?.[pid];
    if (Array.isArray(slides)) {
      const cleanedSlides: MediaSlide[] = [];
      for (const slide of slides.slice(0, 80)) {
        const hasLocalSrc =
          (slide.src && !isRemoteOrAssetUrl(slide.src)) ||
          (slide.videoSrc && !isRemoteOrAssetUrl(slide.videoSrc)) ||
          (slide.audioSrc && !isRemoteOrAssetUrl(slide.audioSrc)) ||
          (slide.poster && !isRemoteOrAssetUrl(slide.poster));
        if (hasLocalSrc) {
          skippedLocalMedia = true;
          continue;
        }
        cleanedSlides.push(stripUndefined(slide));
      }
      projectMedia[pid] = cleanedSlides;
    }
  }

  const docPath = `${PORTFOLIO_COLLECTION}/${brandId}`;
  try {
    await setDoc(doc(db, PORTFOLIO_COLLECTION, brandId), {
      brandId,
      published: true,
      brandHeader,
      brandText,
      projectTexts,
      projectMedia,
      updatedBy: userId,
      updatedAt: serverTimestamp(),
    });
    return { skippedLocalMedia };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function resetBrandEditsInFirestore(brandId: string): Promise<void> {
  const docPath = `${PORTFOLIO_COLLECTION}/${brandId}`;
  try {
    await deleteDoc(doc(db, PORTFOLIO_COLLECTION, brandId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
