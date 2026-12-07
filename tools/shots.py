#!/usr/bin/env python3
"""Take the four screenshots of Wren and the Winter Light.

Serves game/ on localhost, opens each ?shot= scene from shots.json at
1280x720 in headless Chromium (Playwright), waits for the scene to settle,
and saves a JPEG into screenshots/. Prints each file with its byte size
against the 256 KiB gate limit. Run from the repo root:

  ~/workspace/.venv-scrapling/bin/python tools/shots.py
"""
import json
import os
import subprocess
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME_DIR = os.path.join(ROOT, "game")
SHOTS_DIR = os.path.join(ROOT, "screenshots")
PORT = 8123
MAX_BYTES = 262144


def main() -> int:
    from playwright.sync_api import sync_playwright

    with open(os.path.join(ROOT, "shots.json")) as f:
        shots = json.load(f)
    os.makedirs(SHOTS_DIR, exist_ok=True)
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"],
        cwd=GAME_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        for _ in range(50):
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{PORT}/index.html", timeout=1)
                break
            except Exception:
                time.sleep(0.1)
        else:
            print("server did not start", file=sys.stderr)
            return 1
        failures = []
        with sync_playwright() as p:
            browser = p.chromium.launch(args=["--no-sandbox"])
            page = browser.new_page(viewport={"width": 1280, "height": 720})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            for shot in shots:
                url = f"http://127.0.0.1:{PORT}/index.html{shot['query']}"
                page.goto(url)
                page.wait_for_timeout(1200)
                out = os.path.join(SHOTS_DIR, shot["name"])
                page.screenshot(path=out, type="jpeg", quality=88)
                size = os.path.getsize(out)
                flag = "OK " if size <= MAX_BYTES else "OVER"
                print(f"{flag} {shot['name']}: {size} bytes (limit {MAX_BYTES})")
                if size > MAX_BYTES:
                    failures.append(shot["name"])
                st = page.evaluate("window.__wren ? window.__wren.state.scene : 'no-state'")
                print(f"    scene={st} dialogue={'open' if page.evaluate('window.__wren.state.dialogueOpen') else 'closed'}")
            browser.close()
        if errors:
            print("PAGE ERRORS:", file=sys.stderr)
            for e in errors:
                print("  ", e, file=sys.stderr)
            return 1
        return 1 if failures else 0
    finally:
        server.terminate()


if __name__ == "__main__":
    raise SystemExit(main())
