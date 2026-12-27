"""Run the site on this computer: python3 serve.py, then open http://127.0.0.1:8080

Python's own server cannot skip ahead in a video or answer many requests at once. This one can.
"""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-cache')  # an edit shows after an ordinary reload
        super().end_headers()

    def send_head(self):
        self.left = None
        wanted = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', ''))
        path = self.translate_path(self.path)
        if not wanted or not any(wanted.groups()) or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        first, last = wanted.groups()
        start = int(first) if first else max(0, size - int(last))
        end = min(int(last), size - 1) if first and last else size - 1
        if start > end:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        file = open(path, 'rb')
        file.seek(start)
        self.left = end - start + 1
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(self.left))
        self.end_headers()
        return file

    def copyfile(self, source, output):
        try:
            if self.left is None:
                super().copyfile(source, output)
                return
            while self.left:
                chunk = source.read(min(65536, self.left))
                if not chunk:
                    break
                output.write(chunk)
                self.left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass  # the browser stopped listening, for example after a jump in a video


class Server(ThreadingHTTPServer):
    request_queue_size = 128


if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    print(f'Open http://127.0.0.1:{port}', flush=True)
    Server(('127.0.0.1', port), Handler).serve_forever()
