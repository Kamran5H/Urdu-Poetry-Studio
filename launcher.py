#!/usr/bin/env python3
"""
URDU 3D POST STUDIO — Dedicated Local Launcher
Serves the 4K Ultra-HD studio locally to ensure high-fidelity font rendering
and untainted 4K canvas exporting across all modern browsers.
"""
import os
import sys
import time
import socket
import threading
import webbrowser
import subprocess
import functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

PORT = 8989
STUDIO_DIR = os.path.dirname(os.path.abspath(__file__))
APP_URL = f"http://127.0.0.1:{PORT}/"

class CustomHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, format, *args):
        # Keep launcher terminal clean
        pass

def is_port_in_use(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) == 0

def open_studio_browser():
    browser_candidates = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ]
    for b_path in browser_candidates:
        if os.path.exists(b_path):
            try:
                subprocess.Popen([b_path, f"--app={APP_URL}"])
                return
            except Exception:
                pass
    try:
        webbrowser.open(APP_URL)
    except Exception:
        os.system(f'start "" "{APP_URL}"')

def main():
    os.chdir(STUDIO_DIR)
    
    if is_port_in_use(PORT):
        print(f"[*] Urdu 3D Post Studio server is already active at {APP_URL}")
        open_studio_browser()
        return

    print("========================================================")
    print("  URDU 3D POST STUDIO (طرح و سخن)")
    print("  Ultra-HD 4K Architectural Diorama Poetry Creator")
    print("========================================================")
    print(f"[*] Serving studio at: {APP_URL}")
    print("[*] Opening dedicated studio window...")

    handler_factory = functools.partial(CustomHandler, directory=STUDIO_DIR)
    ThreadingHTTPServer.allow_reuse_address = True
    server = ThreadingHTTPServer(("127.0.0.1", PORT), handler_factory)
    
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()

    time.sleep(0.4)
    open_studio_browser()

    print("[✓] Studio is running. Press Ctrl+C in this console to stop.")
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[!] Shutting down Urdu 3D Post Studio server...")
        server.shutdown()

if __name__ == '__main__':
    main()
