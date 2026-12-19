"""Marsh loaner from a clean save. Let the oryx walk through the sightline."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    p=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.46)
    errors=[]
    p.on("pageerror",lambda e:(errors.append(str(e)),print(e)))
    p.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    p.set_default_timeout(65000)
    p.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    p.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
    tap=p.tap
    def shot(key):
        p.screenshot(path=f"/tmp/crossing-{key}.png",animations="disabled")
        assert not errors,errors
    def wallet():
        return p.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    def book():
        tap(".routes [data-action=page9]")
        tap(".fieldLink")
    book()
    assert p.locator(".assignment").count()==22
    p.set_viewport_size({"width":390,"height":844})
    assert p.evaluate("document.querySelector('section').scrollWidth<=innerWidth")
    p.set_viewport_size({"width":844,"height":390})
    shot("book")
    tap("[data-action=trial8]")
    tap(".talk .responses .gold")
    p.wait_for_selector('#field[data-weapon="8"]')
    assert 'Buckshot' in p.text_content('.weapon')
    p.mouse.move(380,190)
    p.mouse.down()
    p.mouse.move(416,190)
    p.mouse.up()
    tap("#binoculars")
    p.wait_for_function("document.querySelector('#clock').textContent.includes('Hold')")
    tap("#binoculars")
    tap("#fire")
    assert p.inner_text("#ammo")=="4 / 4"
    shot("hold")
    print("Crossing protected",flush=True)
    if os.getenv("LOAD")=="slug":
        tap("#pause")
        tap('#pausePanel button:has-text("Load slug")')
        tap("#resume")
        p.wait_for_function("document.querySelector('#ammo').textContent==='4 / 4'")
    p.wait_for_function("document.querySelector('#clock').textContent.includes('Confirmed')")
    tap("#scope")
    shot("clear")
    tap("#fire")
    print(p.text_content("#notice"),flush=True)
    p.wait_for_selector(".examine canvas",timeout=34000)
    shot("award")
    a=wallet()
    assert a["credits"]==285 and a["xp"]==105 and "shell" not in a and a["gun"]==0
    assert len(a["gear"])==5 and not a["harvests"] and len(a["trials"])==1
    assert a["trials"][0]["shell"]==os.getenv("LOAD","buck")
    p.context.set_offline(True)
    p.reload()
    book()
    tap("[data-action=inspectt8]")
    p.wait_for_selector(".examine canvas")
    tap('[data-cmd=impact]')
    shot("offline")
    assert wallet()==a
    print("Loaner, one award and offline inspection passed",a["trials"][0]["zones"])
    browser.close()
