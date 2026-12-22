"""Exercise both archery pilots in an isolated mobile browser profile."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True, device_scale_factor=.65)
    page.set_default_timeout(60000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3000/"))
    page.evaluate("""async()=>{
      const {fresh,restore,buy}=await import('./src/game.js');
      const {compoundBow,crossbow,recurveBow,longbow}=await import('./src/v4Archery.js');
      const s=fresh(),a=s.freeHunt;
      a.credits=10000;a.xp=350;
      if(![compoundBow,crossbow,recurveBow,longbow].every(g=>buy(a,g)))throw Error('Archery purchase failed');
      localStorage['trophy.v2']=JSON.stringify(restore(JSON.stringify(s)));
    }""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap("[data-action=farm]")

    def hud(text):
        page.wait_for_function("text => document.querySelector('#ammo')?.textContent === text", arg=text)

    out=Path("archery-review");out.mkdir(exist_ok=True)

    def sight(style):
        page.wait_for_function("style => document.querySelector('#field')?.dataset.archerySight === style",arg=style)
        assert page.locator("#reticle").is_hidden() == (style in ("compound","crossbow"))

    def start(gun):
        page.select_option("#weapon", str(gun))
        page.tap(".depart")
        hud("Ready · 12")
        assert page.get_attribute("#field", "data-weapon") == str(gun)
        assert page.locator("#scope").is_hidden() == (gun != 10)

    def leave():
        page.tap("#pause")
        page.tap("#quit")
        page.wait_for_selector("#weapon")

    def aim_away():
        # Point the virtual camera skyward to test a miss without using a tag.
        page.keyboard.down("ArrowUp")
        page.wait_for_timeout(2000)
        page.keyboard.up("ArrowUp")

    start(9)
    page.keyboard.down("Space")
    hud("Release · 12")
    sight("compound")
    page.screenshot(path=out/"compound-drawn.png",animations="disabled")
    page.tap("#pause")
    page.keyboard.up("Space")
    page.tap("#resume")
    hud("Ready · 12")
    aim_away()
    page.keyboard.down("Space")
    hud("Release · 12")
    page.keyboard.up("Space")
    hud("Reload · 11")
    # Let the post-shot animation complete before initiating a reload.
    page.wait_for_timeout(1500)
    page.tap("#reload")
    hud("Ready · 11")
    leave()
    start(10)
    page.tap("#scope")
    sight("crossbow")
    page.screenshot(path=out/"crossbow-sight.png",animations="disabled")
    page.tap("#scope")
    page.wait_for_function("!document.querySelector('#field')?.dataset.archerySight")
    aim_away()
    page.tap("#fire")
    hud("Reload · 11")
    page.wait_for_timeout(1500)
    page.tap("#reload")
    hud("Ready · 11")
    leave()
    for gun,style in [(11,"recurve"),(12,"longbow")]:
        start(gun)
        page.keyboard.down("Space")
        hud("Release · 12")
        sight(style)
        page.screenshot(path=out/f"{style}-drawn.png",animations="disabled")
        page.tap("#pause")
        page.keyboard.up("Space")
        page.tap("#resume")
        hud("Ready · 12")
        aim_away()
        page.keyboard.down("Space")
        hud("Release · 12")
        page.keyboard.up("Space")
        hud("Reload · 11")
        page.wait_for_timeout(1500)
        page.tap("#reload")
        hud("Ready · 11")
        leave()
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.gear[9].length") == 4
    assert not errors, errors
    browser.close()
    print("Both archery pilots passed mobile input, cancellation, reload and inventory checks")
