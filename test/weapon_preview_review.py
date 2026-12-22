"""Capture all current actual weapon previews for visual acceptance review.
This produces evidence, not an automatic judgment of artistic quality.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path("weapon-review")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    for width,height in [(844,390),(568,320)]:
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion="reduce",service_workers="block")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.set_default_timeout(60000)
        page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
        page.tap(".routes [data-action=page9]")
        page.tap("nav [data-action=page2]")
        count=page.evaluate("async()=> (await import('./src/game.js')).rifles.length")
        before=page.evaluate("localStorage['trophy.v2']")
        assert page.locator("#armoryBrowse option").count()==count
        page.select_option("#armoryBrowse",str(count-1))
        page.wait_for_selector(f'#preview[data-rifle="{count-1}"]')
        assert page.input_value("#armoryBrowse")==str(count-1)
        page.select_option("#armoryBrowse","0")
        page.wait_for_selector('#preview[data-rifle="0"]')
        assert page.evaluate("localStorage['trophy.v2']")==before
        for index in range(count):
            selector=f'#preview[data-rifle="{index}"]'
            page.wait_for_selector(selector)
            assert page.input_value("#armoryBrowse")==str(index)
            assert page.get_attribute("#preview","data-asset")==("archery" if page.evaluate("async id=>!!(await import('./src/v4Archery.js')).archeryWeapon(id)",index) else "rifle")
            page.locator("#preview").scroll_into_view_if_needed()
            page.wait_for_timeout(180)
            page.screenshot(path=out/f"{width}-{index:02d}-armory.png")
            box=page.locator("#preview").bounding_box()
            assert box and box["width"]>50 and box["height"]>40
            page.mouse.move(box["x"]+box["width"]*.35,box["y"]+box["height"]*.5)
            page.mouse.down()
            page.mouse.move(box["x"]+box["width"]*.72,box["y"]+box["height"]*.58,steps=5)
            page.mouse.up()
            page.wait_for_timeout(180)
            page.locator("#preview").screenshot(path=out/f"{width}-{index:02d}-rotated.png")
            if index<count-1:page.tap("[data-action=next]")
        assert not errors,errors
        page.close()
    browser.close()
print("Captured both landscape layouts and rotated previews for all current weapon models")
