"""Touch navigation smoke test. Serve the checkout as described in README.md."""
import os
from playwright.sync_api import sync_playwright


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium",
                                args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    page.wait_for_selector(".camp")
    page.evaluate("document.fonts.ready")
    page.keyboard.press("Tab")
    assert page.get_by_role("button", name="Settings").first.evaluate(
        "b => b.matches(':focus-visible') && getComputedStyle(b).outlineStyle === 'solid'")
    page.emulate_media(reduced_motion="reduce")
    assert page.locator("section").evaluate("s => getComputedStyle(s).animationName === 'none'")

    def check_layout():
        assert page.evaluate("""() =>
            [...document.querySelectorAll('main,header,section,nav,.routes button,nav button')]
              .every(e => e.scrollWidth <= e.clientWidth + 1) &&
            [...document.querySelectorAll('.routes button,.settings,nav button')]
              .every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44)
        """), (width, height, page.locator("h1,h2").first.inner_text())

    for width, height in [(320, 568), (390, 844), (568, 320), (844, 390), (1366, 768)]:
        page.set_viewport_size(dict(width=width, height=height))
        check_layout()
        page.tap("header .settings")
        page.wait_for_selector("[data-action=export]")
        page.tap("nav [data-action=page8]")
        for route in [(0, 1, 3, 4), (9, 6, 7, 2)]:
            for i, target in enumerate(route):
                page.tap(f"{'nav' if i else '.routes'} [data-action=page{target}]")
                assert page.locator("nav [aria-current=page]").get_attribute("data-action") == f"page{target}"
                check_layout()
                if target == 9:
                    assert page.locator(".destination").count() == 8
                    if width == 844:
                        for c in range(7):
                            page.tap(f".destination[data-action=region{c}]")
                            assert page.input_value("#region") == str(c)
                            assert page.locator(".destination[aria-pressed=true]").count() == 1
                    page.tap("[data-action=farm]")
                    assert page.locator("#farmPlan [data-place]").count() == 4
                    check_layout()
            page.tap("nav [data-action=page8]")
        assert not errors, errors
        print(width, height, "menu layout and navigation passed")
    browser.close()
