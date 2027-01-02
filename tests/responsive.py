"""Browser navigation regression; serve app with vercel.json's exact rewrites."""
from playwright.sync_api import sync_playwright
import os
base=os.environ.get("RESRIDE_TEST_URL","http://127.0.0.1:8765").rstrip("/")
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE"),args=["--no-sandbox"])
    for width,height in [(320,740),(390,844),(768,1024),(1440,900)]:
        page=browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce")
        page.route("**/*",lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
        page.goto(base,wait_until="domcontentloaded")
        assert page.locator("#home").is_visible()
        assert page.locator(".signature-logo").evaluate("(i)=>i.complete && i.naturalWidth===512")
        for route, view in [("/ride","booking"),("/ride-options","preferences"),("/map","explore"),("/ride-match","match"),("/trips","history"),("/payments","payments"),("/ai-lab","research"),("/account","account"),("/careers","careers"),("/contact","contact")]:
            page.goto(base+route,wait_until="domcontentloaded")
            assert page.locator("#"+view).is_visible(),(width,route)
            assert page.locator(".screen:visible").count()==1
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),(width,route)
        page.goto(base)
        page.locator(".hero-primary").click()
        assert page.url.endswith("/ride")
        page.locator("#pickup").select_option("howrah")
        page.locator("#destination").select_option("parkstreet")
        page.locator("#booking .journey-actions .primary").click()
        assert page.url.endswith("/ride-options")
        page.locator("#find").click()
        assert page.url.endswith("/ride-match")
        assert page.locator("#match-details").is_visible()
        page.go_back()
        assert page.locator("#preferences").is_visible()
        assert page.locator("#pickup").input_value()=="howrah"
        page.go_forward()
        assert page.locator("#match-details").is_visible()
        page.locator("#book").click()
        page.locator("#cancel").click()
        page.locator("#match [data-view=history]").click()
        assert page.locator("#history-list").get_by_text("Cancelled").is_visible()
        print(f"PASS {width}: deep links, navigation history and simulated ride")
        page.close()
    browser.close()
