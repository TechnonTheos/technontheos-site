"""Run the lab tests in a headless browser:  py lab-tests/run.py [engine,cli,...] [-v]

Serves the site on a spare local port, opens the test page, prints the report, then stops.
"""
import functools
import html
import http.server
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
BROWSERS = [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", "chromium", "google-chrome"]


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    exe = next((b for b in BROWSERS if pathlib.Path(b).exists() or shutil.which(b)), None)
    if not exe:
        sys.exit("No Chrome or Edge found.")
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_port}/lab-tests/index.html?only={','.join(args)}" + ("&v" if "-v" in sys.argv else "")
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        p = subprocess.run([exe, "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={prof}",
                            "--virtual-time-budget=600000", "--dump-dom", url],
                           capture_output=True, text=True, encoding="utf-8", timeout=280)
    srv.shutdown()
    m = re.search(r'<pre id="out">(.*?)</pre>', p.stdout, re.S)
    text = html.unescape(m.group(1)) if m else p.stdout + p.stderr
    sys.stdout.reconfigure(encoding="utf-8")
    print(text)
    sys.exit(0 if "DONE" in text and " 0 failed" in text else 1)


main()
