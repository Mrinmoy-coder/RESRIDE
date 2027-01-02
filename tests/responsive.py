"""Offline Chromium UI regression: external providers intentionally blocked."""
from playwright.sync_api import sync_playwright
import os
from pathlib import Path
BASE=os.environ.get("RESRIDE_TEST_URL","http://127.0.0.1:8765")
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    for width,height in [(320,740),(390,844),(768,1024),(1024,768),(1440,900)]:
        page=browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce")
        page.route("**/*",lambda route: route.continue_() if route.request.url.startswith(BASE) else route.abort())
        page.goto(BASE,wait_until="domcontentloaded")
        page.locator("#train-count").wait_for()
        assert page.locator("#train-count").text_content()=="1,600"
        assert page.locator(".signature-logo").evaluate("(i)=>i.complete && i.naturalWidth===512")
        assert page.locator(".skip-link").count()==1
        page.keyboard.press("Tab")
        assert page.locator(".skip-link").evaluate("(e)=>e===document.activeElement")
        page.keyboard.press("Enter")
        assert page.locator("#main-content").evaluate("(e)=>e===document.activeElement")
        for dark in (False,True):
            if dark: page.locator("#theme-toggle").click()
            for view in ["booking","history","payments","research","account","careers","contact"]:
                page.locator(f'[data-view="{view}"]:visible').first.click()
                assert page.locator("#"+view).is_visible(), view
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), (width,dark,view,page.evaluate("document.documentElement.scrollWidth"))
                assert page.locator(".screen:visible").count()==1
                nav=page.locator(f'nav:visible [data-view="{view}"]')
                if nav.count():
                    assert nav.first.get_attribute("aria-current")=="page"
                    assert nav.first.bounding_box()["height"]>=44
            page.locator('nav:visible [data-view="booking"]').click()
            page.locator("#agent-toggle").click()
            assert page.locator("#agent-input-panel").is_visible()
            assert page.locator("#agent-input").evaluate("(e)=>e===document.activeElement")
            page.locator("#agent-toggle").click()
            page.locator("#install-app").click()
            assert page.locator("#install-dialog").is_visible()
            page.keyboard.press("Escape")
            assert not page.locator("#install-dialog").is_visible()
            page.locator("#find").click()
            assert page.locator("#match-details").is_visible()
            page.locator("#book").click()
            page.locator("#cancel").click()
            assert page.locator("#find").is_enabled()
            if width in (390,1440):
                page.evaluate("window.scrollTo(0,0)")
                page.screenshot(path=f"/tmp/resride8-{width}-{'dark' if dark else 'light'}.png")
        print(f"PASS {width}×{height}: both themes, 7 views, keyboard, install and ride flow")
        page.close()
    browser.close()
