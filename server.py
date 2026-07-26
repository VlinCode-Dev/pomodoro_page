#!/usr/bin/env python3
import http.server
import os

PORT = int(os.environ.get("PORT", 3000))
ROOT = os.path.dirname(os.path.abspath(__file__))

class PomodoroHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Permissions-Policy", "encrypted-media=*, autoplay=*, display-capture=*")
        self.send_header("Feature-Policy", "encrypted-media *; autoplay *; display-capture *")
        self.send_header("Cross-Origin-Embedder-Policy", "unsafe-none")
        self.send_header("Cross-Origin-Opener-Policy", "unsafe-none")
        super().end_headers()

if __name__ == "__main__":
    with http.server.HTTPServer(("", PORT), PomodoroHandler) as httpd:
        print(f"Dev server: http://localhost:{PORT}")
        httpd.serve_forever()
