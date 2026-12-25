"""Look at the sites on this computer: python tools/serve.py, then open http://127.0.0.1:8471/

Like `python -m http.server`, but it does not drop files when a page asks for many at once, and always shows the newest version.
"""
import functools, http.server, sys
from pathlib import Path


class Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass


class Server(http.server.ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8471
print(f'http://127.0.0.1:{port}/', flush=True)
Server(('127.0.0.1', port), functools.partial(Handler, directory=str(Path(__file__).resolve().parents[1]))).serve_forever()
