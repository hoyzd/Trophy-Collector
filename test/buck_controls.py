"""Touch emulation for the whitetail study. Does not load a player profile."""
from pathlib import Path
import os
import sys
from playwright.sync_api import sync_playwright

output = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/whitetail-review")
output.mkdir(parents=True, exist_ok=True)
url = os.getenv("GAME_URL", "http://127.0.0.1:3000/") + "dev/buck/"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium",
                                         args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def ready():
        page.wait_for_function("!!window.review", timeout=60000)
        assert page.evaluate("localStorage.length") == 0
        assert not errors, errors

    def layout(name):
        assert page.evaluate("""()=>{
            const box=sel=>document.querySelector(sel).getBoundingClientRect();
            const a=box('#credit'), c=box('main canvas');
            return document.elementFromPoint(a.x+a.width/2,a.y+a.height/2).closest('#credit') &&
              c.y>=box('#title').bottom && c.bottom<=box('#angles').top+1 &&
              document.documentElement.scrollWidth<=innerWidth && c.height>200;
        }""")
        page.screenshot(path=output / (name + ".png"))

    page.goto(url)
    ready()
    layout("portrait")
    page.get_by_role("button", name="Side", exact=True).tap()
    assert "view=side" in page.url
    page.get_by_role("button", name="Walk").tap()
    page.wait_for_function("Math.abs(review.view.model.neck.rotation.z+.065)>.02")
    page.get_by_role("button", name="Pause").tap()
    pose = "review.view.model.head.matrixWorld.elements"
    frozen = page.evaluate(pose)
    page.set_viewport_size({"width": 844, "height": 390})
    page.wait_for_function("review.view.camera.aspect>2")
    layout("walking")
    assert page.evaluate(pose) == frozen
    page.tap("#edit")
    page.locator("[name=seed]").fill("125523def")
    page.locator("[name=age]").fill("4")
    page.select_option("[name=month]", "6")
    page.select_option("[name=coat]", "Leucistic")
    page.select_option("[name=form]", "Non-typical")
    with page.expect_navigation():
        page.get_by_role("button", name="Apply").tap()
    ready()
    assert page.evaluate("""()=>{
      const {g}=review;
      return g.age===4 && g.month===6 && g.coat==='Leucistic' &&
        g.form==='Non-typical' && g.seed==='125523def';
    }""")
    layout("summer")
    print("Portrait, walk, pause, landscape, seed and trait controls passed")
    browser.close()
