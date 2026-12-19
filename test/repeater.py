"""Check the optional sixth Free Hunt slot, animation and offline play."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os

out=Path(os.getenv("WEAPON_SHOTS","/tmp/timber"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    page.set_default_timeout(55000)
    errors=[]
    page.on("pageerror",lambda e:(errors.append(str(e)),print(e)))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3091/"))
    page.evaluate("navigator.serviceWorker.ready")
    tap=page.tap
    def preview():
        tap(".routes [data-action=page9]")
        tap(".fieldLink")
        tap("[data-action=previewLever]")
        page.wait_for_selector("#preview[data-rifle='5']")
    def shot(name):
        page.screenshot(path=out/(name+".jpg"),animations="disabled")
        assert not errors,errors
    preview()
    assert page.is_disabled("[data-action=redeemLever]")
    shot("locked")
    assert page.evaluate("""async()=>{
        const {firearm,poseGun}=await import('./src/firearm.js');
        const a=await firearm(5,false),b=await firearm(5,true,true,true);
        poseGun(a,5,0,.5,0,0,2);
        if(a.handle.rotation.x<.9 || b.handle.rotation.x!==0 || b.flash)return false;
        poseGun(a,5,0,1,0,0,2);
        return a.handle.rotation.x===0;
    }""")
    page.evaluate("""async()=>{
        const {fresh,hunts,settle,restore}=await import('./src/game.js');
        const {genetics}=await import('./src/genetics.js');
        const s=fresh();
        for(const h of hunts){
          const genes=genetics(h.animal,"b".repeat(32),0,true);
          settle(s,h,Array(h.count).fill({genes,distance:20,zones:["Lungs"]}));
        }
        localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""")
    page.reload()
    preview()
    tap("[data-action=redeemLever]")
    page.wait_for_selector("#preview[data-rifle='5']")
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.gun")==5
    tap("[data-action=next]")
    for label in ("Alder .22 WMR","Bastion .416","Marsh 12"):
        assert label in page.text_content(".shop h3")
        tap("[data-action=next]")
    assert "Frontier Scout" in page.text_content(".shop h3")
    for _ in range(4):tap("[data-action=prev]")
    page.wait_for_selector("#preview[data-rifle='5']")
    shot("owned")
    page.context.set_offline(True)
    page.reload()
    tap(".routes [data-action=page9]")
    tap("[data-action=farm]")
    assert page.input_value("#weapon")=="5"
    tap(".depart")
    page.wait_for_selector("#field[data-weapon='5']")
    page.wait_for_function("document.querySelector('#ammo').innerText==='7 / 7'")
    shot("held")
    tap("#fire")
    page.wait_for_function("document.querySelector('#ammo').innerText==='6 / 7'")
    tap("#reload")
    page.wait_for_function("document.querySelector('#ammo').textContent==='Reloading'")
    page.wait_for_function("document.querySelector('#ammo').innerText==='7 / 7'")
    tap("#pause")
    tap("#quit")
    tap("nav [data-action=page8]")
    tap(".routes [data-action=page2]")
    tap("[data-action=prev]")
    page.wait_for_selector("#preview[data-rifle='4']")
    assert not errors,errors
    print("Lever pivot, TC unlock, preview wrap, offline field mount, shot, reload and campaign isolation passed")
    b.close()
