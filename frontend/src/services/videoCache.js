/**
 * Local IndexedDB Video Cache for Bakaba Storytelling Studio.
 * Stores generated MP4 Blobs locally in the browser so stories in "Cerita Tersimpan"
 * remain playable & downloadable even after Google Colab / Pinggy tunnels expire.
 */

const DB_NAME = 'bakaba_video_cache';
const STORE_NAME = 'videos';
const DB_VERSION = 1;
const MAX_CACHED_VIDEOS = 15;

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function pruneOldEntries(db) {
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const all = await new Promise((resolve, reject) => {
      const r = store.getAll();
      r.onsuccess = () => resolve(r.result || []);
      r.onerror = () => reject(r.error);
    });
    if (all.length <= MAX_CACHED_VIDEOS) return;
    all.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    const toDelete = all.slice(MAX_CACHED_VIDEOS);
    toDelete.forEach((item) => store.delete(item.id));
  } catch (_) {}
}

/**
 * Fetches an MP4 from `assetUrl` while the server is still online and stores the Blob in IndexedDB.
 */
export async function cacheVideoFromUrl(storyId, assetUrl) {
  if (!storyId || !assetUrl) return false;
  try {
    const res = await fetch(assetUrl);
    if (!res.ok) return false;
    const blob = await res.blob();
    if (!blob || blob.size < 1024) return false;

    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({
        id: String(storyId),
        blob,
        savedAt: Date.now(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    await pruneOldEntries(db);
    db.close();
    return true;
  } catch (_) {
    return false;
  }
}

/**
 * Looks up a cached MP4 Blob by `storyId` and returns a local `blob:` Object URL (or null if not cached).
 */
export async function getCachedVideoBlobUrl(storyId) {
  if (!storyId) return null;
  try {
    const db = await openDb();
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(String(storyId));
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record?.blob) {
      return URL.createObjectURL(record.blob);
    }
    return null;
  } catch (_) {
    return null;
  }
}

/**
 * Deletes a cached MP4 Blob from IndexedDB when the user deletes a saved story.
 */
export async function deleteCachedVideo(storyId) {
  if (!storyId) return;
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(String(storyId));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (_) {}
}
