"""Free Hunt specialist unlocks, contract shortcuts and offline field controls."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.65)
    errors=[]
    page.set_default_timeout(65000)
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("requestfailed",lambda request:print(request.url,request.failure,flush=True))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
    tap=page.tap
    def book():
        tap(".routes [data-action=page9]")
        tap(".fieldLink")
        assert page.locator(".assignment").count()==22
    book()
    tap("[data-action=specialist6]")
    assert page.is_disabled("[data-action=buy]")
    page.evaluate("""async()=>{
        const {fresh}=await import('./src/game.js')
        const s=fresh();
        Object.assign(s.freeHunt,{credits:7000,xp:1950});
        localStorage['trophy.v2']=JSON.stringify(s)
    }""")
    # Simulate a returning Okavango player. Regional art caches on first visit.
    page.evaluate("""async()=>{
        const {fieldBuilder}=await import('./src/wildlife.js')
        const {regions}=await import('./src/game.js')
        await fieldBuilder(regions[2])
    }""")
    page.context.set_offline(True)
    for gun,region,lead,mag in [(7,2,"Buffalo",2),(6,0,"Gazelle",6)]:
        page.reload()
        book()
        tap(f"[data-action=specialist{gun}]")
        page.wait_for_selector(f"#preview[data-rifle='{gun}']")
        page.screenshot(path=f"/tmp/shop{gun}.png")
        tap("[data-action=buy]")
        tap(f"[data-action=specialist{gun}]")
        assert page.input_value("#weapon")==str(gun) and page.input_value("#region")==str(region)
        assert lead in page.inner_text("#fieldLead")
        tap("[data-action=deploy]")
        page.wait_for_selector(f"#field[data-weapon='{gun}']")
        page.wait_for_function("""([region,name])=>JSON.parse(localStorage["trophy.v2"]).freeHunt.wildlife
            ?.regions[region]?.[name].some(a=>a.seen>=0)""",arg=[region,lead])
        page.screenshot(path=f"/tmp/field{gun}.png")
        tap("#fire")
        page.wait_for_function(f"document.querySelector('#ammo').textContent==='{mag-1} / {mag}'")
        tap("#reload")
        page.wait_for_function(f"document.querySelector('#ammo').textContent==='{mag} / {mag}'")
        tap("#pause")
        tap("#quit")
        page.wait_for_selector("#weapon")
        print(gun,lead,"offline field and controls passed",flush=True)
        assert not errors,errors
    state=page.evaluate("JSON.parse(localStorage['trophy.v2'])")
    assert state["freeHunt"]["credits"]==1450 and state["freeHunt"]["gear"][5] is None
    assert state["gun"]==0 and len(state["gear"])==5
    browser.close()
