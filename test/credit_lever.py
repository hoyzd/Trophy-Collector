"""Isolated mobile browser test of the credit-purchase game catalog entry."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    page.set_default_timeout(60000)
    out=Path("sporting-review");out.mkdir(exist_ok=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("""async()=>{const {fresh,buy}=await import('./src/game.js');const s=fresh();s.freeHunt.xp=1500;s.freeHunt.credits=10000;if(!buy(s.freeHunt,13)||!buy(s.freeHunt,14))throw Error('Purchase failed');s.freeHunt.gun=13;localStorage['trophy.v2']=JSON.stringify(s);}""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap("nav [data-action=page2]")
    page.wait_for_selector('#preview[data-rifle="13"][data-asset="rifle"]')
    before=page.evaluate("localStorage['trophy.v2']")
    page.screenshot(path=out/"lever-armory.png")
    page.tap("[data-action=next]")
    page.wait_for_selector('#preview[data-rifle="14"][data-asset="rifle"]')
    assert page.locator('[data-action="armoryCategory:capacity"]').count()==0
    assert page.locator('[data-action="armoryCategory:quiet"]').count()==0
    page.screenshot(path=out/"twin-armory.png")
    assert page.evaluate("localStorage['trophy.v2']")==before
    page.tap("nav [data-action=page9]")
    page.tap("[data-action=farm]")
    page.select_option("#weapon","13")
    page.tap(".depart")
    page.wait_for_selector('#field[data-weapon="13"]')
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#weapon")
    page.select_option("#weapon","14")
    page.tap(".depart")
    page.wait_for_selector('#field[data-weapon="14"]')
    def hud(value):
        page.wait_for_function("value=>document.querySelector('#ammo')?.textContent===value",arg=value)
    hud("2 / 2")
    page.screenshot(path=out/"twin-field.png")
    # Exercise virtual input with the camera pointed away from wildlife.
    page.keyboard.down("ArrowUp")
    page.wait_for_timeout(2000)
    page.keyboard.up("ArrowUp")
    page.tap("#fire")
    hud("1 / 2")
    page.wait_for_timeout(1000)
    page.tap("#fire")
    hud("0 / 2")
    page.wait_for_timeout(1000)
    page.tap("#reload")
    hud("Reloading")
    page.screenshot(path=out/"twin-reload.png")
    hud("2 / 2")
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#weapon")
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.gear[13].length")==4
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.gear[14].length")==4
    assert not errors, errors
    browser.close()
print("Credit lever and twin game prop previews, fixed capacity, reload, and save passed")
