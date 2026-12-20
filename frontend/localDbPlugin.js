import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORAGE_DIR = path.join(__dirname, 'storage');
const VIDEOS_DIR = path.join(STORAGE_DIR, 'videos');
const DB_PATH = path.join(STORAGE_DIR, 'bakaba.db');

let dbInstance = null;

function getDb() {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    CREATE TABLE IF NOT EXISTS saved_stories (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      summary TEXT,
      dialect_key TEXT,
      dialect_label TEXT,
      narrator TEXT,
      narrator_key TEXT,
      aspect_ratio TEXT,
      style TEXT,
      image TEXT,
      video_file TEXT,
      story_json TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);
  dbInstance = db;
  return db;
}

function safeId(raw) {
  return String(raw || 'story').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function streamVideoFile(req, res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.statusCode = 404;
    res.end('Video not found');
    return;
  }
  const stat = fs.statSync(filePath);
  const total = stat.size;
  const range = req.headers.range;

  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Accept-Ranges', 'bytes');

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
    const chunkSize = end - start + 1;
    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', chunkSize);
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.statusCode = 200;
    res.setHeader('Content-Length', total);
    fs.createReadStream(filePath).pipe(res);
  }
}

/**
 * Vite plugin providing a local SQLite database (`storage/bakaba.db`) + persistent MP4 disk storage
 * (`storage/videos/*.mp4`) at `/local-api/...` with zero external dependencies.
 */
export function localDbPlugin() {
  const register = (middlewares) => {
    middlewares.use('/local-api', async (req, res) => {
      try {
        const db = getDb();
        const urlObj = new URL(req.url, 'http://localhost');
        const pathname = urlObj.pathname;

        // 1. GET /local-api/videos/:filename -> Stream saved MP4 from disk
        if (req.method === 'GET' && pathname.startsWith('/videos/')) {
          const fname = path.basename(decodeURIComponent(pathname.slice('/videos/'.length)));
          const filePath = path.join(VIDEOS_DIR, fname);
          streamVideoFile(req, res, filePath);
          return;
        }

        // 2. GET /local-api/stories -> List all saved stories
        if (req.method === 'GET' && pathname === '/stories') {
          const rows = db
            .prepare('SELECT * FROM saved_stories ORDER BY updated_at DESC LIMIT 50')
            .all();
          const stories = rows.map((r) => {
            let fullStory = null;
            try {
              fullStory = JSON.parse(r.story_json);
            } catch (_) {}
            if (fullStory && r.video_file && fs.existsSync(path.join(VIDEOS_DIR, r.video_file))) {
              fullStory.video_url = `/local-api/videos/${encodeURIComponent(r.video_file)}`;
            }
            return {
              id: r.id,
              title: r.title,
              summary: r.summary,
              dialectKey: r.dialect_key,
              dialectLabel: r.dialect_label,
              narrator: r.narrator,
              narratorKey: r.narrator_key,
              aspectRatio: r.aspect_ratio,
              style: r.style,
              image: r.image,
              videoFile: r.video_file,
              fullStory,
              createdAt: r.created_at,
              updatedAt: r.updated_at,
            };
          });
          sendJson(res, 200, { stories });
          return;
        }

        // 3. POST /local-api/stories -> Upsert story & download MP4 to local disk if remoteVideoUrl provided
        if (req.method === 'POST' && pathname === '/stories') {
          const body = await readJsonBody(req);
          const entry = body.entry;
          const remoteVideoUrl = body.remoteVideoUrl || '';
          if (!entry?.id || !entry?.title) {
            sendJson(res, 400, { error: 'Missing entry.id or entry.title' });
            return;
          }

          let videoFile = entry.videoFile || null;
          if (remoteVideoUrl && remoteVideoUrl.startsWith('http')) {
            try {
              const upstream = await fetch(remoteVideoUrl, {
                headers: {
                  'X-Pinggy-No-Screen': 'true',
                  'User-Agent': 'BakabaStudio-LocalDB/1.0',
                },
              });
              if (upstream.ok) {
                const buf = Buffer.from(await upstream.arrayBuffer());
                if (buf.length > 1024) {
                  const fname = `${safeId(entry.id)}.mp4`;
                  fs.writeFileSync(path.join(VIDEOS_DIR, fname), buf);
                  videoFile = fname;
                }
              }
            } catch (_) {
              // Non-fatal: keep story metadata saved even if video download fails
            }
          }

          const fullStoryCopy = entry.fullStory ? JSON.parse(JSON.stringify(entry.fullStory)) : null;
          if (fullStoryCopy && videoFile) {
            fullStoryCopy.video_url = `/local-api/videos/${encodeURIComponent(videoFile)}`;
          }

          const now = Date.now();
          const existing = db.prepare('SELECT created_at, video_file FROM saved_stories WHERE id = ?').get(entry.id);
          const createdAt = existing?.created_at || now;
          const finalVideoFile = videoFile || existing?.video_file || null;

          db.prepare(`
            INSERT INTO saved_stories (
              id, title, summary, dialect_key, dialect_label, narrator, narrator_key,
              aspect_ratio, style, image, video_file, story_json, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              title = excluded.title,
              summary = excluded.summary,
              dialect_key = excluded.dialect_key,
              dialect_label = excluded.dialect_label,
              narrator = excluded.narrator,
              narrator_key = excluded.narrator_key,
              aspect_ratio = excluded.aspect_ratio,
              style = excluded.style,
              image = excluded.image,
              video_file = COALESCE(excluded.video_file, saved_stories.video_file),
              story_json = excluded.story_json,
              updated_at = excluded.updated_at
          `).run(
            String(entry.id),
            String(entry.title),
            String(entry.summary || ''),
            String(entry.dialectKey || ''),
            String(entry.dialectLabel || ''),
            String(entry.narrator || ''),
            String(entry.narratorKey || ''),
            String(entry.aspectRatio || '16:9'),
            String(entry.style || ''),
            String(entry.image || ''),
            finalVideoFile,
            JSON.stringify(fullStoryCopy || {}),
            createdAt,
            now
          );

          sendJson(res, 200, {
            ok: true,
            id: entry.id,
            videoFile: finalVideoFile,
            localVideoUrl: finalVideoFile ? `/local-api/videos/${encodeURIComponent(finalVideoFile)}` : null,
          });
          return;
        }

        // 4. DELETE /local-api/stories/:id -> Remove from SQLite & delete MP4 file from disk
        if (req.method === 'DELETE' && pathname.startsWith('/stories/')) {
          const id = decodeURIComponent(pathname.slice('/stories/'.length));
          const existing = db.prepare('SELECT video_file FROM saved_stories WHERE id = ?').get(id);
          db.prepare('DELETE FROM saved_stories WHERE id = ?').run(id);
          if (existing?.video_file) {
            const fp = path.join(VIDEOS_DIR, path.basename(existing.video_file));
            if (fs.existsSync(fp)) {
              try {
                fs.unlinkSync(fp);
              } catch (_) {}
            }
          }
          sendJson(res, 200, { ok: true, deleted: id });
          return;
        }

        res.statusCode = 404;
        res.end('Not found');
      } catch (err) {
        sendJson(res, 500, { error: String(err?.message || err) });
      }
    });
  };

  return {
    name: 'kaba-local-sqlite-db',
    configureServer(server) {
      register(server.middlewares);
    },
    configurePreviewServer(server) {
      register(server.middlewares);
    },
  };
}
