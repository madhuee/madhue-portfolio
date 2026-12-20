import { MediaOverrides } from '../types/portfolio';

const DB_NAME = 'madhukar_portfolio_media_db';
const STORE_NAME = 'overrides';
const RECORD_KEY = 'v1';

export const EMPTY_OVERRIDES: MediaOverrides = {
  projectMedia: {},
  orbitFrames: {},
  categoryVisuals: {},
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadMediaOverrides(): Promise<MediaOverrides> {
  try {
    const db = await openDb();
    return await new Promise<MediaOverrides>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(RECORD_KEY);
      getReq.onsuccess = () => {
        const val = getReq.result as MediaOverrides | undefined;
        resolve(
          val
            ? {
                projectMedia: val.projectMedia || {},
                orbitFrames: val.orbitFrames || {},
                categoryVisuals: val.categoryVisuals || {},
              }
            : EMPTY_OVERRIDES
        );
      };
      getReq.onerror = () => resolve(EMPTY_OVERRIDES);
    });
  } catch {
    return EMPTY_OVERRIDES;
  }
}

export async function saveMediaOverrides(data: MediaOverrides): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const putReq = store.put(data, RECORD_KEY);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    });
  } catch {
    // Fallback quietly if browser blocks storage in sandboxed iframes
  }
}

export function fileToDataUrl(file: File, maxDimension = 1800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      // Preserve GIFs and transparent PNGs directly without flattening animation or alpha
      if (file.type === 'image/gif' || file.type === 'image/png' || file.type === 'image/svg+xml') {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        if (scale >= 1) {
          resolve(rawUrl);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
