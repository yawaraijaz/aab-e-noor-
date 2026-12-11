#!/usr/bin/env python3
"""
💧 AAB-E-NOOR MINERAL WATER - PYTHON WEB SERVER
======================================================
Port: 3000 (Default)
Usage:
  python server.py
  python server.py 3000
======================================================
"""

import os
import sys
import webbrowser
import mimetypes
from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.parse

PORT = int(os.environ.get("PORT", sys.argv[1] if len(sys.argv) > 1 else 3000))
HOST = "0.0.0.0"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def get_html_content():
    """Finds and returns the compiled HTML application content."""
    candidates = [
        os.path.join(BASE_DIR, "dist", "index.html"),
        os.path.join(BASE_DIR, "app.html"),
        os.path.join(BASE_DIR, "index.html"),
        os.path.join(BASE_DIR, "aabenoor_app", "index.html"),
    ]
    for p in candidates:
        if os.path.isfile(p):
            with open(p, "rb") as f:
                content = f.read()
                # Verify it has app content
                if b"<div id=\"root\"" in content:
                    return content, p
    # Fallback minimal HTML
    return b"<!doctype html><html><body><h1>Aab-e-Noor Billing App</h1></body></html>", "default"

def get_mime_type(file_path):
    lower = file_path.lower()
    if lower.endswith(".js") or lower.endswith(".mjs"):
        return "application/javascript; charset=utf-8"
    if lower.endswith(".css"):
        return "text/css; charset=utf-8"
    if lower.endswith(".html"):
        return "text/html; charset=utf-8"
    if lower.endswith(".json"):
        return "application/json; charset=utf-8"
    if lower.endswith(".svg"):
        return "image/svg+xml"
    if lower.endswith(".png"):
        return "image/png"
    if lower.endswith(".jpg") or lower.endswith(".jpeg"):
        return "image/jpeg"
    if lower.endswith(".webp"):
        return "image/webp"
    if lower.endswith(".ico"):
        return "image/x-icon"
    guess, _ = mimetypes.guess_type(file_path)
    return guess or "application/octet-stream"

def find_asset_file(rel_path):
    """Searches across dist, base, public, and aabenoor_app for the file."""
    search_dirs = [
        os.path.join(BASE_DIR, "dist"),
        BASE_DIR,
        os.path.join(BASE_DIR, "public"),
        os.path.join(BASE_DIR, "aabenoor_app"),
    ]
    for s_dir in search_dirs:
        target = os.path.join(s_dir, rel_path)
        if os.path.isfile(target):
            return target
    return None

class AabENoorHTTPHandler(BaseHTTPRequestHandler):
    def end_custom_headers(self, content_type, content_length):
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(content_length))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        clean_path = parsed.path.lstrip("/")

        # If requesting a specific file (has extension)
        if clean_path and "." in os.path.basename(clean_path):
            # If requesting stale /src/main.tsx, serve app HTML instead of 404
            if clean_path.startswith("src/"):
                html_bytes, _ = get_html_content()
                self.send_response(200)
                self.end_custom_headers("text/html; charset=utf-8", len(html_bytes))
                self.wfile.write(html_bytes)
                return

            found_file = find_asset_file(clean_path)
            if found_file:
                m_type = get_mime_type(found_file)
                f_size = os.path.getsize(found_file)
                self.send_response(200)
                self.end_custom_headers(m_type, f_size)
                with open(found_file, "rb") as f:
                    self.wfile.write(f.read())
                return

        # Default / SPA fallback: ALWAYS serve the full application HTML!
        html_bytes, _ = get_html_content()
        self.send_response(200)
        self.end_custom_headers("text/html; charset=utf-8", len(html_bytes))
        self.wfile.write(html_bytes)

    def log_message(self, format, *args):
        # Clean logging
        sys.stderr.write(f"[{self.log_date_time_string()}] {args[0]} - {args[1]}\n")

def start():
    html_bytes, path_used = get_html_content()
    print("=" * 64)
    print("💧 AAB-E-NOOR MINERAL WATER - PYTHON WEB SERVER")
    print("=" * 64)
    print(f" Loaded HTML file  : {path_used}")
    print(f" Local URL         : http://localhost:{PORT}")
    print(f" Network URL       : http://127.0.0.1:{PORT}")
    print(f" Port              : {PORT}")
    print("=" * 64)
    print(" Admin ID          : yawar")
    print(" Admin Password    : yawar123")
    print("=" * 64)
    print(" Server is LIVE! Press CTRL+C to stop.")
    print("=" * 64)

    HTTPServer.allow_reuse_address = True
    server = HTTPServer((HOST, PORT), AabENoorHTTPHandler)
    try:
        try:
            webbrowser.open(f"http://localhost:{PORT}")
        except Exception:
            pass
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer band kar diya gaya hai. (Server stopped)")
        server.server_close()

if __name__ == "__main__":
    start()
