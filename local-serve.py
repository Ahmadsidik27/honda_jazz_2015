#!/usr/bin/env python3
"""
Custom local server for previewing this repo.

This server serves static files from the current directory but will set
`Content-Type: text/html` for files that have no extension but contain
HTML content (i.e., `<!DOCTYPE html` or `<html`). This lets browsers
render .html content even when files were packaged without a .htm/.html
extension (which otherwise leads to application/octet-stream and a
download prompt).

Usage:
    python3 local-serve.py 8000

Press Ctrl+C to stop.
"""
from http.server import SimpleHTTPRequestHandler, HTTPServer
import sys
import os
import io
from urllib.parse import unquote


class HTMLContentTypeHandler(SimpleHTTPRequestHandler):
    def guess_type(self, path):
        # Use default guess first (by extension)
        ctype = super().guess_type(path)
        # treat application/octet-stream as unknown and try sniffing
        if ctype and ctype != 'application/octet-stream':
            return ctype
        full_path = self.translate_path(path)
        if os.path.isdir(full_path):
            return ctype
        if os.path.exists(full_path):
            try:
                with open(full_path, 'rb') as fh:
                    start = fh.read(4096).lower()
                if b'<!doctype html' in start or b'<html' in start:
                    return 'text/html'
            except Exception:
                pass
        return ctype

    # As a fallback, override send_head to ensure Content-Type is set correctly
    def send_head(self):
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()
        ctype = self.guess_type(self.path)
        try:
            f = open(path, 'rb')
        except OSError:
            return super().send_head()
        self.send_response(200)
        self.send_header('Content-type', ctype or 'application/octet-stream')
        fs = os.fstat(f.fileno())
        self.send_header('Content-Length', str(fs[6]))
        self.send_header('Last-Modified', self.date_time_string(fs.st_mtime))
        self.end_headers()
        return f


def run(port=8000):
    server_address = ('', port)
    httpd = HTTPServer(server_address, HTMLContentTypeHandler)
    print(f"Serving HTTP on 0.0.0.0 port {port} (http://localhost:{port}/) ...")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print('\nShutting down server')
        httpd.server_close()


if __name__ == '__main__':
    port = 8000
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except Exception:
            pass
    run(port)
