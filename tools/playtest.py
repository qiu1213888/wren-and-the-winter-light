#!/usr/bin/env python3
"""Play Wren and the Winter Light for real (no ?shot= staging).

Opens game/index.html, dismisses the title, talks to Bram, picks up the
oil can, rag and dried fish, walks out to the cliff, feeds the gull, takes
the flint, oils the rusted door, climbs to the lamp room, cleans the lens,
fills the lamp and strikes the flint — then checks the win state. Fails
(exit 1) on any page error or any puzzle step that does not land.

Run from the repo root:
  ~/workspace/.venv-scrapling/bin/python tools/playtest.py
"""
import os
import subprocess
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME_DIR = os.path.join(ROOT, "game")
OUT = "/tmp/wren-playtest.jpg"
PORT = 8124


def state(page, expr):
    return page.evaluate(f"window.__wren.state.{expr}")


def flags(page):
    return page.evaluate("window.__wren.state.flags")


def click(page, x, y):
    page.mouse.click(x, y)
    page.wait_for_timeout(150)


def advance_dialogue(page, note):
    """Click the dialogue bar until it closes (max 12 lines)."""
    for i in range(12):
        if not state(page, "dialogueOpen"):
            return
        click(page, 640, 610)
        page.wait_for_timeout(120)
    raise SystemExit(f"FAIL: dialogue would not close ({note})")


def wait_flag(page, name, note, timeout=6):
    for _ in range(int(timeout * 10)):
        if flags(page).get(name):
            return
        page.wait_for_timeout(100)
    raise SystemExit(f"FAIL: flag {name} never set ({note})")


def wait_scene(page, scene, note, timeout=6):
    for _ in range(int(timeout * 10)):
        if state(page, "scene") == scene:
            return
        page.wait_for_timeout(100)
    raise SystemExit(f"FAIL: scene never became {scene} ({note})")


def click_hotspot(page, cx, cy, note, settle=1.2):
    click(page, cx, cy)
    page.wait_for_timeout(int(settle * 1000))


def select_item(page, item_id, note):
    # Satchel slots start at x=182, each 40 wide with an 8 gap; y=684.
    inv = state(page, "inventory")
    if item_id not in inv:
        raise SystemExit(f"FAIL: {item_id} not in inventory {inv} ({note})")
    slot = inv.index(item_id)
    click(page, 182 + slot * 48 + 20, 684)
    page.wait_for_timeout(200)
    sel = state(page, "selectedItem")
    if sel != item_id:
        raise SystemExit(f"FAIL: selected {sel}, wanted {item_id} ({note})")
    print(f"  selected {sel}")
    return sel


def main() -> int:
    from playwright.sync_api import sync_playwright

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
        with sync_playwright() as p:
            browser = p.chromium.launch(args=["--no-sandbox"])
            page = browser.new_page(viewport={"width": 1280, "height": 720})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.goto(f"http://127.0.0.1:{PORT}/index.html")
            page.wait_for_timeout(800)

            print("title -> begin")
            click(page, 640, 500)
            page.wait_for_timeout(400)
            assert state(page, "title") is False, "title did not dismiss"
            advance_dialogue(page, "opening")
            assert flags(page)["metBram"], "Bram intro did not set metBram"

            print("take oil can")
            click_hotspot(page, 815, 250, "oil can")
            wait_flag(page, "tookOil", "oil can")
            assert "oilCan" in state(page, "inventory")
            advance_dialogue(page, "oil can")

            print("take rag")
            click_hotspot(page, 955, 435, "rag")
            wait_flag(page, "tookRag", "rag")
            advance_dialogue(page, "rag")

            print("take dried fish")
            click_hotspot(page, 1160, 245, "dried fish")
            wait_flag(page, "tookFish", "fish")
            advance_dialogue(page, "fish")

            print("talk to Bram again (memory check)")
            click_hotspot(page, 335, 470, "bram")
            advance_dialogue(page, "bram again")

            print("out to the cliff")
            click_hotspot(page, 1205, 430, "door out", settle=1.5)
            wait_scene(page, "cliff", "door out")

            print("feed the gull")
            select_item(page, "driedFish", "dried fish")
            click_hotspot(page, 365, 480, "gull")
            wait_flag(page, "fedGull", "feed gull")
            advance_dialogue(page, "fed gull")

            print("take the flint from the nest")
            click_hotspot(page, 365, 530, "nest")
            wait_flag(page, "tookFlint", "flint")
            assert "flint" in state(page, "inventory")
            advance_dialogue(page, "flint")

            print("oil the rusted door")
            select_item(page, "oilCan", "oil can")
            click_hotspot(page, 1130, 535, "rusted door")
            wait_flag(page, "doorOiled", "door oiled")
            advance_dialogue(page, "door oiled")

            print("into the lamp room")
            click_hotspot(page, 1130, 535, "rusted door", settle=1.5)
            wait_scene(page, "lamp", "lamp room")

            print("clean the lens")
            select_item(page, "rag", "rag")
            click_hotspot(page, 640, 330, "lens")
            wait_flag(page, "lensClean", "lens")
            advance_dialogue(page, "lens")

            print("fill the lamp")
            select_item(page, "oilCan", "oil can")
            click_hotspot(page, 640, 515, "lamp bowl")
            wait_flag(page, "lampFilled", "lamp filled")
            advance_dialogue(page, "lamp filled")

            print("strike the flint")
            select_item(page, "flint", "flint")
            click_hotspot(page, 640, 515, "lamp bowl")
            wait_flag(page, "lampLit", "lamp lit")
            page.wait_for_timeout(1500)
            assert state(page, "won") is True, "won never became true"
            advance_dialogue(page, "win lines")
            print("WIN: lamp lit, win card up")
            page.screenshot(path=OUT, type="jpeg", quality=88)
            print(f"win screenshot: {OUT} ({os.path.getsize(OUT)} bytes)")

            # Restart with R.
            page.keyboard.press("r")
            page.wait_for_timeout(600)
            assert state(page, "title") is True, "R did not restart to title"
            print("R restarts to the title card")

            browser.close()
        if errors:
            print("PAGE ERRORS:")
            for e in errors:
                print("  ", e)
            return 1
        print("PLAYTEST PASSED: every puzzle step, the win, and the restart")
        return 0
    finally:
        server.terminate()


if __name__ == "__main__":
    raise SystemExit(main())
