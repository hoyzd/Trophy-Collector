"""Run against a local checkout with a disposable Chromium profile."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

shots = Path(os.getenv("WEAPON_SHOTS", "/tmp/weapons-review"))
shots.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium",
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390}, is_mobile=True,
                            has_touch=True, service_workers="block")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(60000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.route("**/rifle.glb", lambda route: route.abort())
    page.tap(".routes [data-action=page2]")
    page.wait_for_selector("#preview canvas")
    page.wait_for_timeout(400)
    assert page.locator("#preview[data-asset]").count()==0
    page.unroute("**/rifle.glb")
    page.tap("[data-action=next]")
    for index in [1,2,3,4]:
        page.wait_for_selector(f'#preview[data-rifle="{index}"]')
        if index==4:
            page.screenshot(path=shots/"sovereign.jpg")
            page.tap("#preview")
            page.wait_for_timeout(300)
            page.screenshot(path=shots/"detail.jpg")
            assert (shots/"detail.jpg").read_bytes() != (shots/"sovereign.jpg").read_bytes()
        else:
            page.tap("[data-action=next]")
    assert page.evaluate("""async()=>{
      const {firearm,poseGun}=await import('./src/firearm.js');
      for(let i=0;i<5;i++){
        const a=await firearm(i,false),b=await firearm(i,true);
        const rest=a.handle.position.x;
        poseGun(a,i,0,0,0,0,2);
        if(!a.flash.visible || b.flash)return false;
        poseGun(a,i,0,.5,0,0,2);
        if(a.flash.visible || a.handle.position.x>=rest || b.handle.position.x!==rest)return false;
        poseGun(a,i,0,1,0,0,2);
        if(a.handle.rotation.x!==0 || a.handle.position.x!==rest)return false;
        poseGun(b,i,0,1,.5,0,2);
        if(b.slide.position.x>=rest || !b.root.position.toArray().every(Number.isFinite))return false;
      }
      return true;
    }""")
    print("Fallback, tiers, attachments and mechanical poses passed")
    page.tap("nav [data-action=page8]")
    page.tap(".routes [data-action=page9]")
    page.tap("[data-action=farm]")
    page.tap(".depart")
    page.wait_for_selector('#field[data-weapon="0"]')
    page.wait_for_function('document.querySelector("#ammo").textContent.includes("3 / 3")')
    page.screenshot(path=shots/"field.jpg")
    page.tap("#fire")
    page.wait_for_function('document.querySelector("#ammo").textContent.includes("2 / 3")')
    page.tap("#reload")
    page.wait_for_function('document.querySelector("#ammo").textContent==="Reloading"')
    page.wait_for_function('document.querySelector("#ammo").textContent.includes("3 / 3")')
    assert not errors,errors
    print("Ohio first-person mount, fire and reload passed")
    browser.close()
