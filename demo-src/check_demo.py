"""Clicks through demo/index.html in headless Edge (German and English, desktop and phone).

Checks: no script errors, the human gate blocks until "Create cover letter" is clicked,
every step renders, no horizontal scrolling. Saves a screenshot per step.
Usage: <python with playwright> demo-src/check_demo.py <screenshot folder>
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

page = (Path(__file__).resolve().parent.parent / "demo" / "index.html").as_uri()
OUT = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    for locale, w, h in [("de-DE", 1440, 900), ("en-US", 1440, 900), ("de-DE", 390, 844)]:
        ctx = b.new_context(viewport={"width": w, "height": h}, locale=locale)
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(page)
        pg.wait_for_timeout(1200)
        tag = f"{locale}_{w}"
        for n in range(7):
            if n == 2:
                assert pg.locator("#next").is_disabled(), "gate must block"
                assert pg.locator("#steps button[data-i='3']").is_disabled(), "later steps locked"
                pg.locator("#create").click()
                pg.wait_for_timeout(300)
                pg.screenshot(path=f"{OUT}/pv_{tag}_{n + 1}.png", full_page=True)
                pg.locator("#back").click()  # back to the gate to make sure it stays open
                pg.wait_for_timeout(200)
                assert not pg.locator("#next").is_disabled(), "gate open after the click"
                pg.locator("#next").click()
                pg.wait_for_timeout(300)
                continue
            pg.screenshot(path=f"{OUT}/pv_{tag}_{n + 1}.png", full_page=True)
            title = pg.locator("#panel h2").inner_text()
            if n < 6:
                pg.locator("#next").click()
                pg.wait_for_timeout(300)
            print(tag, n + 1, title)
        hs = pg.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        print(tag, "horizontal scroll:", hs, "| errors:", errs[:3])
        ctx.close()
    b.close()
