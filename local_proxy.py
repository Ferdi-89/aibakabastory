"""
Zero-dependency local server + Pinggy reverse proxy + SQLite local DB untuk KabaAI React Frontend.
Jalankan: python local_proxy.py
Lalu buka: http://localhost:5500/
(Otomatis melayani React build di frontend/dist/ sebagai index utama, plus /proxy dan /local-api)
"""
import http.server
import json
import mimetypes
import os
import re
import socketserver
import sqlite3
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR / "frontend"
DIST_DIR = FRONTEND_DIR / "dist"
STORAGE_DIR = FRONTEND_DIR / "storage"
VIDEOS_DIR = STORAGE_DIR / "videos"
DB_PATH = STORAGE_DIR / "bakaba.db"


def get_db() -> sqlite3.Connection:
    VIDEOS_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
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
        """
    )
    conn.commit()
    return conn


def safe_id(raw: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_-]", "_", str(raw or "story"))[:80]


def ensure_frontend_built():
    if (DIST_DIR / "index.html").exists():
        return
    if (FRONTEND_DIR / "package.json").exists():
        print("[KabaAI] frontend/dist belum ada — menjalankan 'npm run build' otomatis...", flush=True)
        try:
            subprocess.run("npm run build", cwd=str(FRONTEND_DIR), shell=True, check=True)
        except Exception as e:
            print(f"[KabaAI] Gagal build otomatis frontend: {e}", flush=True)


class ProxyHandler(http.server.BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Range, X-Pinggy-No-Screen")

    def _send_json(self, status: int, data: dict):
        payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(payload)

    def _send_file(self, file_path: Path, force_mime: str = None):
        if not file_path.is_file():
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b"Not found")
            return

        total = file_path.stat().st_size
        mime = force_mime or mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
        range_hdr = self.headers.get("Range")

        if range_hdr and range_hdr.startswith("bytes="):
            parts = range_hdr[6:].split("-")
            start = int(parts[0]) if parts[0] else 0
            end = int(parts[1]) if len(parts) > 1 and parts[1] else total - 1
            end = min(end, total - 1)
            chunk_len = max(0, end - start + 1)
            self.send_response(206)
            self.send_header("Content-Type", mime)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
            self.send_header("Content-Length", str(chunk_len))
            self._send_cors_headers()
            self.end_headers()
            with open(file_path, "rb") as f:
                f.seek(start)
                self.wfile.write(f.read(chunk_len))
        else:
            data = file_path.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Length", str(len(data)))
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(data)

    def _proxy(self, method="GET"):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        target = qs.get("url", [""])[0]
        if not target.startswith(("http://", "https://")):
            self.send_response(400)
            self.end_headers()
            self.wfile.write(b"Missing ?url=https://...")
            return

        body = None
        if method in ("POST", "PUT"):
            length = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(length) if length > 0 else b""

        headers = {
            "X-Pinggy-No-Screen": "true",
            "User-Agent": "KabaAI-LocalProxy/2.0",
        }
        if self.headers.get("Content-Type"):
            headers["Content-Type"] = self.headers["Content-Type"]
        if self.headers.get("Range"):
            headers["Range"] = self.headers["Range"]

        req = urllib.request.Request(target, data=body, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=600) as resp:
                data = resp.read()
                self.send_response(resp.status)
                for h in ("Content-Type", "Content-Range", "Accept-Ranges"):
                    val = resp.headers.get(h)
                    if val:
                        self.send_header(h, val)
                self.send_header("Content-Length", str(len(data)))
                self._send_cors_headers()
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as e:
            data = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", e.headers.get("Content-Type", "text/plain"))
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(data)
        except Exception as e:
            self.send_response(502)
            self.send_header("Content-Type", "text/plain")
            self._send_cors_headers()
            self.end_headers()
            self.wfile.write(str(e).encode("utf-8"))

    def _handle_local_api(self, method="GET"):
        parsed = urllib.parse.urlparse(self.path)
        subpath = parsed.path[len("/local-api"):]
        try:
            conn = get_db()
            try:
                # 1. GET /local-api/videos/<filename>
                if method == "GET" and subpath.startswith("/videos/"):
                    fname = Path(urllib.parse.unquote(subpath[len("/videos/"):])).name
                    self._send_file(VIDEOS_DIR / fname, force_mime="video/mp4")
                    return

                # 2. GET /local-api/stories
                if method == "GET" and subpath == "/stories":
                    rows = conn.execute(
                        "SELECT * FROM saved_stories ORDER BY updated_at DESC LIMIT 50"
                    ).fetchall()
                    stories = []
                    for r in rows:
                        try:
                            full_story = json.loads(r["story_json"])
                        except Exception:
                            full_story = None
                        vfile = r["video_file"]
                        if full_story and vfile and (VIDEOS_DIR / vfile).is_file():
                            full_story["video_url"] = f"/local-api/videos/{urllib.parse.quote(vfile)}"
                        stories.append(
                            {
                                "id": r["id"],
                                "title": r["title"],
                                "summary": r["summary"],
                                "dialectKey": r["dialect_key"],
                                "dialectLabel": r["dialect_label"],
                                "narrator": r["narrator"],
                                "narratorKey": r["narrator_key"],
                                "aspectRatio": r["aspect_ratio"],
                                "style": r["style"],
                                "image": r["image"],
                                "videoFile": vfile,
                                "fullStory": full_story,
                                "createdAt": r["created_at"],
                                "updatedAt": r["updated_at"],
                            }
                        )
                    self._send_json(200, {"stories": stories})
                    return

                # 3. POST /local-api/stories
                if method == "POST" and subpath == "/stories":
                    length = int(self.headers.get("Content-Length", "0"))
                    raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
                    body = json.loads(raw) if raw else {}
                    entry = body.get("entry") or {}
                    remote_video_url = body.get("remoteVideoUrl") or ""
                    if not entry.get("id") or not entry.get("title"):
                        self._send_json(400, {"error": "Missing entry.id or entry.title"})
                        return

                    video_file = entry.get("videoFile")
                    if remote_video_url.startswith(("http://", "https://")):
                        try:
                            vreq = urllib.request.Request(
                                remote_video_url,
                                headers={
                                    "X-Pinggy-No-Screen": "true",
                                    "User-Agent": "BakabaStudio-LocalDB/2.0",
                                },
                            )
                            with urllib.request.urlopen(vreq, timeout=180) as vresp:
                                buf = vresp.read()
                                if len(buf) > 1024:
                                    fname = f"{safe_id(entry['id'])}.mp4"
                                    (VIDEOS_DIR / fname).write_bytes(buf)
                                    video_file = fname
                        except Exception:
                            pass

                    full_story_copy = json.loads(json.dumps(entry.get("fullStory") or {}))
                    if full_story_copy and video_file:
                        full_story_copy["video_url"] = f"/local-api/videos/{urllib.parse.quote(video_file)}"

                    now = int(time.time() * 1000)
                    existing = conn.execute(
                        "SELECT created_at, video_file FROM saved_stories WHERE id = ?",
                        (str(entry["id"]),),
                    ).fetchone()
                    created_at = existing["created_at"] if existing else now
                    final_video = video_file or (existing["video_file"] if existing else None)

                    conn.execute(
                        """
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
                        """,
                        (
                            str(entry["id"]),
                            str(entry["title"]),
                            str(entry.get("summary") or ""),
                            str(entry.get("dialectKey") or ""),
                            str(entry.get("dialectLabel") or ""),
                            str(entry.get("narrator") or ""),
                            str(entry.get("narratorKey") or ""),
                            str(entry.get("aspectRatio") or "16:9"),
                            str(entry.get("style") or ""),
                            str(entry.get("image") or ""),
                            final_video,
                            json.dumps(full_story_copy, ensure_ascii=False),
                            created_at,
                            now,
                        ),
                    )
                    conn.commit()
                    self._send_json(
                        200,
                        {
                            "ok": True,
                            "id": entry["id"],
                            "videoFile": final_video,
                            "localVideoUrl": f"/local-api/videos/{urllib.parse.quote(final_video)}" if final_video else None,
                        },
                    )
                    return

                # 4. DELETE /local-api/stories/<id>
                if method == "DELETE" and subpath.startswith("/stories/"):
                    sid = urllib.parse.unquote(subpath[len("/stories/"):])
                    existing = conn.execute(
                        "SELECT video_file FROM saved_stories WHERE id = ?", (sid,)
                    ).fetchone()
                    conn.execute("DELETE FROM saved_stories WHERE id = ?", (sid,))
                    conn.commit()
                    if existing and existing["video_file"]:
                        fp = VIDEOS_DIR / Path(existing["video_file"]).name
                        if fp.is_file():
                            try:
                                fp.unlink()
                            except Exception:
                                pass
                    self._send_json(200, {"ok": True, "deleted": sid})
                    return

                self._send_json(404, {"error": "Not found"})
            finally:
                conn.close()
        except Exception as e:
            self._send_json(500, {"error": str(e)})

    def _serve_frontend(self):
        parsed = urllib.parse.urlparse(self.path)
        rel = urllib.parse.unquote(parsed.path).lstrip("/")

        # Tetap sediakan test_client.html bila diakses langsung untuk debug
        if rel == "test_client.html" and (ROOT_DIR / "test_client.html").is_file():
            self._send_file(ROOT_DIR / "test_client.html")
            return

        # Sajikan file statis dari frontend/dist/ sebagai index utama
        if DIST_DIR.is_dir():
            if rel:
                candidate = (DIST_DIR / rel).resolve()
                if str(candidate).startswith(str(DIST_DIR.resolve())) and candidate.is_file():
                    self._send_file(candidate)
                    return
            # Root `/` atau SPA route -> selalu arahkan ke frontend/dist/index.html
            index_html = DIST_DIR / "index.html"
            if index_html.is_file():
                self._send_file(index_html, force_mime="text/html; charset=utf-8")
                return

        self.send_response(503)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(b"frontend/dist belum di-build. Jalankan 'cd frontend && npm run build'.")

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        if self.path.startswith("/proxy?"):
            self._proxy("GET")
        elif self.path.startswith("/local-api"):
            self._handle_local_api("GET")
        else:
            self._serve_frontend()

    def do_POST(self):
        if self.path.startswith("/proxy?"):
            self._proxy("POST")
        elif self.path.startswith("/local-api"):
            self._handle_local_api("POST")
        else:
            self.send_response(405)
            self.end_headers()

    def do_PUT(self):
        if self.path.startswith("/proxy?"):
            self._proxy("PUT")
        else:
            self.send_response(405)
            self.end_headers()

    def do_DELETE(self):
        if self.path.startswith("/local-api"):
            self._handle_local_api("DELETE")
        else:
            self.send_response(405)
            self.end_headers()


if __name__ == "__main__":
    ensure_frontend_built()
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", 5500), ProxyHandler) as httpd:
        print("KabaAI Web Studio (React) aktif di : http://localhost:5500/", flush=True)
        print("Debug Tester HTML (opsional)       : http://localhost:5500/test_client.html", flush=True)
        httpd.serve_forever()
