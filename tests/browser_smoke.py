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



def workspace(page):
    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def navigate(name):
        page.locator("#sidebar").get_by_text(name, exact=False).first.click()

    page.locator(".brand").click()
    expect(page.locator("#intro")).to_be_visible()
    click("See how it works")
    expect(page.locator("#modal")).to_contain_text("Find an employee")
    page.keyboard.press("Escape")
    page.locator(".cta a").click()
    click("Week")
    click("Next Week")
    expect(page.locator(".heading")).to_contain_text("29 Jun")
    click("Today")
    click("Day")
    click("Schedule 1:1")
    page.locator("#meeting select[name=day]").select_option("18")
    click("11:00")
    expect(page.locator(".agenda")).to_contain_text("1:1 · AS")
    click("Approve")
    expect(page.locator(".agenda")).to_contain_text("Conflict")
    page.locator(".event",has_text="Conflict").click()
    click("Remove meeting")
    expect(page.locator(".agenda")).not_to_contain_text("Conflict")
    page.keyboard.press("Control+k")
    page.locator("#query").fill("E-001")
    page.locator("#matches button").first.click()
    expect(page.locator("#modal")).to_contain_text("10 days available")
    click("Request leave")
    page.locator("select[name=start]").select_option("18")
    click("Submit request")
    expect(page.locator("#error")).to_contain_text("overlaps")
    page.locator("select[name=start]").select_option("20")
    click("Submit request")
    expect(page.locator(".module")).to_contain_text("Anaya Shah")
    click("Approved")
    click("Cancel leave")
    click("All")
    expect(page.locator(".module")).to_contain_text("Cancelled")
    click("Review")
    click("Decline")
    expect(page.locator(".module")).to_contain_text("Declined")
    navigate("People")
    click("Support")
    expect(page.locator("tbody")).not_to_contain_text("Operations")
    navigate("Payroll")
    click("July")
    page.locator("tbody button").first.click()
    expect(page.locator("#modal")).to_contain_text("2,450")
    click("Close")
    for section in ["Hiring","Time & leave","Performance","Analytics"]:
        navigate(section)
        expect(page.locator(".module h2")).to_have_text(section)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator(".brand").click()
    page.locator(".announce").click()
    expect(page.locator(".module")).to_contain_text("2,55,200")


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
        page.set_default_timeout(3500)
        workspace(page)
        assert not errors, errors
        page.close()
        print(f"Browser rehearsal passed at {width}px")
    browser.close()
    server.shutdown()
