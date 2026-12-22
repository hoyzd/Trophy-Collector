"""Isolated mobile browser test of the credit-purchase game catalog entry."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    page.set_default_timeout(60000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("""async()=>{const {fresh,buy}=await import('./src/game.js');const s=fresh();s.freeHunt.xp=1000;s.freeHunt.credits=4000;s.freeHunt.xp=1500;s.freeHunt.credits=10000;if(!buy(s.freeHunt,13)||!buy(s.freeHunt,14))throw Error('Purchase failed');s.freeHunt.gun=13;localStorage['trophy.v2']=JSON.stringify(s);}""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap("nav [data-action=page2]")
    page.wait_for_selector('#preview[data-rifle="13"][data-asset="rifle"]')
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
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#weapon")
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.gear[13].length")==4
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.gear[14].length")==4
    assert not errors, errors
    browser.close()
print("Credit lever catalog entry, rendered preview, Free Hunt and save passed")
