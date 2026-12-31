"""Exercise both viewport sizes against a temporary loopback-only demo."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def exercise(page):
    def click(label):
        page.get_by_role("button", name=label, exact=True).click()

    def check(selector, text):
        expect(page.locator(selector)).to_contain_text(text)

    page.locator(".launch").click()
    page.locator("#sidebar").get_by_text("Guided tour").click()
    check("#status", "HOLD")
    check("#net", "2,55,200")
    click("Jul 2026")
    check("#net", "2,49,950")
    click("Jun 2026")
    click("Skip approval")
    check("#practice", "Blocked stage")
    click("Approve & post")
    click("Interview & accept")
    click("Possible match")
    check("#practice", "HR review")
    click("Resolve identity")
    click("Missing document")
    check("#practice", "Returned")
    click("Clear & hire")
    click("Try payroll")
    check("#practice", "Payroll held")
    click("Correct to 17:00")
    click("Approve hours")
    click("Check & view slip")
    check("#practice", "2,750")
    click("Acknowledge")
    check("#practice", "4.4/5")
    click("Run both periods")
    check("#status", "DEMO GO")
    click("Simulate incident")
    click("Run both periods")
    check("#status", "HOLD")
    click("Resolve & recheck")
    check("#status", "DEMO GO")
    click("Use fallback")
    check("#status", "HOLD")
    page.get_by_text("Session history").click()
    check("#log", "fallback")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    click("Reset demo ↺")
    check("#practice", "Recruiter")


root = Path(__file__).resolve().parents[1] / "demo"
handler = partial(SimpleHTTPRequestHandler, directory=str(root))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = p.chromium.launch(executable_path=which("chromium"))
    for width in (360, 1280):
        errors = []
        page = browser.new_page(viewport={"width": width, "height": 850})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        exercise(page)
        assert not errors, errors
        page.close()
        print(f"Browser rehearsal passed at {width}px")
    browser.close()
    server.shutdown()
