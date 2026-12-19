/**
 * Frontend client for the local SQLite + Disk Video database (`/local-api/...`).
 * Gracefully falls back if `/local-api` is unavailable.
 */

export async function fetchStoriesFromDb() {
  try {
    const res = await fetch('/local-api/stories');
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.stories) ? data.stories : [];
  } catch (_) {
    return null;
  }
}

export async function saveStoryToDb(entry, remoteVideoUrl = '') {
  try {
    const res = await fetch('/local-api/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entry, remoteVideoUrl }),
    });
    if (!res.ok) return null;
    return res.json();
  } catch (_) {
    return null;
  }
}

export async function deleteStoryFromDb(storyId) {
  try {
    const res = await fetch('/local-api/stories/' + encodeURIComponent(storyId), {
      method: 'DELETE',
    });
    return res.ok;
  } catch (_) {
    return false;
  }
}
