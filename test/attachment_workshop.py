"""Exercise staged workshop buying, mounting, switching weapons and save recovery."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    out=Path("attachment-review");out.mkdir(exist_ok=True)
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,reduced_motion="reduce",service_workers="block")
    page.set_default_timeout(60000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("""async()=>{const {fresh,buy}=await import('./src/game.js');const s=fresh();s.freeHunt.xp=4000;s.freeHunt.credits=20000;buy(s.freeHunt,9);buy(s.freeHunt,10);s.freeHunt.gun=0;localStorage['trophy.v2']=JSON.stringify(s);}""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap("nav [data-action=page2]")
    page.wait_for_selector('#preview[data-asset="rifle"]')
    page.tap('[data-action="armoryCategory:scope"]')
    before_optics=page.evaluate("localStorage['trophy.v2']")
    page.tap('[data-action="opticPreview:scope1"]')
    page.wait_for_function("document.querySelector('#preview').dataset.artOptic==='scope1'")
    page.locator("#preview").screenshot(path=out/"optic-one.png")
    page.tap('[data-action="opticPreview:scope5"]')
    page.wait_for_function("document.querySelector('#preview').dataset.artOptic==='scope5'")
    page.locator("#preview").screenshot(path=out/"optic-five.png")
    assert (out/"optic-one.png").read_bytes()!=(out/"optic-five.png").read_bytes()
    assert page.evaluate("localStorage['trophy.v2']")==before_optics
    page.tap('[data-action="armoryCategory:part:stock"]')
    before=page.evaluate("localStorage['trophy.v2']")
    page.tap('[data-action="partPreview:scout-field-stock"]')
    page.wait_for_function("document.querySelector('#preview').dataset.artPalette==='true'")
    page.locator("#preview").screenshot(path=out/"stock-palette.png")
    assert page.evaluate("localStorage['trophy.v2']")==before
    page.tap('[data-action="partCommit:buy:scout-field-stock"]')
    page.wait_for_selector('[data-action="partCommit:equip:scout-field-stock"]')
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.attachments.owned.includes('scout-field-stock')")
    page.tap('[data-action="partCommit:equip:scout-field-stock"]')
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.attachments.equipped[0].stock")=="scout-field-stock"
    page.tap('[data-action="partPreview:factory"]')
    page.tap('[data-action="partCommit:equip:factory"]')
    assert page.evaluate("!JSON.parse(localStorage['trophy.v2']).freeHunt.attachments.equipped[0]")
    page.tap("[data-action=next]")
    page.tap('[data-action="armoryCategory:part:stock"]') if page.locator('[data-action="armoryCategory:part:stock"]').count() else None
    assert page.locator('[data-action="partPreview:scout-field-stock"]').count()==0
    before_browse=page.evaluate("localStorage['trophy.v2']")
    assert page.locator("#armoryBrowse optgroup").count()>=4
    assert "Locked" in page.locator('#armoryBrowse option[value="12"]').inner_text() or "Available" in page.locator('#armoryBrowse option[value="12"]').inner_text()
    page.select_option("#armoryBrowse","12")
    page.wait_for_selector('#preview[data-rifle="12"]')
    assert page.input_value("#armoryBrowse")=="12"
    page.screenshot(path=out/"catalog-traditional.png")
    page.select_option("#armoryBrowse","9")
    page.wait_for_selector('#preview[data-rifle="9"]')
    assert page.evaluate("localStorage['trophy.v2']")==before_browse
    page.tap('[data-action="armoryCategory:part:arrow"]')
    before=page.evaluate("localStorage['trophy.v2']")
    page.tap('[data-action="partPreview:woodland-field-arrow"]')
    assert page.evaluate("localStorage['trophy.v2']")==before
    assert page.locator('[data-action="partPreview:timber-field-bolt"]').count()==0
    page.reload()
    assert not errors,errors
    browser.close()
print("Attachment carousel purchase, equip, factory restoration and model filtering passed")
