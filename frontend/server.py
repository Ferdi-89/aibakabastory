"""
Zero-dependency local static + reverse proxy server untuk Bakaba Storytelling Web Studio.
Jalankan: python server.py
Lalu buka: http://localhost:5501/
(Menghindari CORS & layar caution browser Pinggy.io secara otomatis)
"""
import http.server
import os
import socketserver
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

PORT = int(os.environ.get("PORT", "5501"))
os.chdir(Path(__file__).resolve().parent)


class ProxyHandler(http.server.SimpleHTTPRequestHandler):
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
        if method == "POST":
            length = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(length) if length > 0 else b""

        headers = {
            "X-Pinggy-No-Screen": "true",
            "User-Agent": "BakabaStudio-LocalProxy/1.0",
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
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(data)
        except urllib.error.HTTPError as e:
            data = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", e.headers.get("Content-Type", "text/plain"))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(data)
        except Exception as e:
            self.send_response(502)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(str(e).encode("utf-8"))

    def do_GET(self):
        if self.path.startswith("/proxy?"):
            self._proxy("GET")
        else:
            super().do_GET()

    def do_POST(self):
        if self.path.startswith("/proxy?"):
            self._proxy("POST")
        else:
            self.send_response(405)
            self.end_headers()

    def log_message(self, format, *args):
        # Keep console clean except errors
        if args and len(args) >= 2 and str(args[1]).startswith(("4", "5")):
            super().log_message(format, *args)


if __name__ == "__main__":
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", PORT), ProxyHandler) as httpd:
        print(f"Bakaba Storytelling Web Studio aktif di: http://localhost:{PORT}/", flush=True)
        print(f"  - Studio Utama   : http://localhost:{PORT}/", flush=True)
        print(f"  - Pustaka Cerita : http://localhost:{PORT}/?view=pustaka-cerita", flush=True)
        print(f"  - Pustaka Gambar : http://localhost:{PORT}/?view=pustaka-gambar", flush=True)
        httpd.serve_forever()
