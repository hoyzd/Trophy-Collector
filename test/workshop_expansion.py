"""Review expanded model-specific workshop options in the actual mobile armory."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,reduced_motion="reduce",service_workers="block")
    page.set_default_timeout(60000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    out=Path("attachment-review");out.mkdir(exist_ok=True)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("""async()=>{
      const {fresh,buy}=await import('./src/game.js');const s=fresh();
      s.freeHunt.xp=10000;s.freeHunt.credits=100000;
      for(const id of [2,3,4,6,7,13])if(!buy(s.freeHunt,id))throw Error('Purchase failed');
      s.freeHunt.gun=0;localStorage['trophy.v2']=JSON.stringify(s);
    }""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap("nav [data-action=page2]")
    targets={2:("stock","expedition-field-stock"),3:("stock","phantom-trail-stock"),4:("grip","sovereign-grip"),6:("stock","alder-field-stock"),7:("grip","bastion-comfort-grip"),13:("stock","ranch-field-stock")}
    for index in range(1,14):
        page.tap("[data-action=next]")
        page.wait_for_selector(f'#preview[data-rifle="{index}"]')
        if index not in targets:
            continue
        slot,part=targets[index]
        page.tap(f'[data-action="armoryCategory:part:{slot}"]')
        before=page.evaluate("localStorage['trophy.v2']")
        page.tap(f'[data-action="partPreview:{part}"]')
        page.wait_for_function("document.querySelector('#preview')?.dataset.artPalette==='true'")
        page.locator("#preview").screenshot(path=out/f"expanded-{index}-{part}.png")
        assert page.evaluate("localStorage['trophy.v2']")==before
        page.tap(f'[data-action="partCommit:buy:{part}"]')
        page.tap(f'[data-action="partCommit:equip:{part}"]')
        assert page.evaluate("([id,slot])=>JSON.parse(localStorage['trophy.v2']).freeHunt.attachments.equipped[id][slot]",[index,slot])==part
    page.reload()
    assert len(page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.attachments.owned"))==6
    assert not errors,errors
    browser.close()
print("Six expanded game workshop models passed mobile purchase, equip and preview checks")
