"""Ohio pilot in a disposable touch profile. GAME_URL must serve expansion-v2."""
import os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.5)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.set_default_timeout(90000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("!!navigator.serviceWorker.controller")
    page.evaluate("""async()=>{
      const {fresh,restore,regions}=await import("./src/game.js");
      const {habitat}=await import("./src/population.js");
      const {genome}=await import("./src/dna.js");
      const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"7".repeat(32));
      const subject=w.regions[7].Whitetail[0];
      subject.seed="ccccccccccccccccccccccccccccccaf";
      subject.sex="Female";subject.dna=genome(subject.seed);subject.born=-63;subject.nutrition=.98;
      Object.assign(subject.trip,{wait:24,dir:1,lane:.18,stop:0,start:w.seconds-subject.trip.span/subject.trip.speed});
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
      localStorage["trophy.lastRegion"]="7";
    }""")
    def tap(selector): page.locator(selector).first.tap()
    def action(name): tap(f'[data-action="{name}"]')
    def state(): return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    def book(): return page.evaluate("JSON.parse(localStorage['trophy.v2']).v4Campaign.receipts.ohio.contracts")
    def launch():
        action("atlasGo")
        tap(".responses button:last-child")
        page.wait_for_selector("#ammo:not(:empty)",state="attached")
    page.reload()
    action("atlasContinue")
    expect(page.locator("#atlasMission")).to_have_value("ohio.margin")
    launch()
    assert page.locator("#fire").is_hidden()
    initial=page.text_content("#ammo")
    page.keyboard.press("Space")
    assert initial==page.text_content("#ammo")
    tap("#binoculars")
    page.wait_for_function("JSON.parse(localStorage['trophy.v2']).v4Campaign.receipts.ohio.contracts.length===1")
    expect(page.locator("dialog.talk")).to_contain_text("+80 CR",timeout=90000)
    tap(".responses button:first-child")
    first=state()
    assert first["credits"]==80 and first["xp"]==40 and not first["harvests"]
    print("Crop scouting, protected trigger, radio debrief and one award passed")
    page.context.set_offline(True)
    page.reload()
    action("atlasContinue")
    expect(page.locator("#atlasMission")).to_have_value("ohio.creek")
    page.select_option("#atlasMission","ohio.margin")
    expect(page.locator(".atlasLaunch")).to_be_disabled()
    page.select_option("#atlasMission","ohio.orchard")
    launch()
    tap("#scope")
    tap("#fire")
    page.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.harvests.length===1")
    after=state()
    assert book()==["ohio.margin","ohio.orchard"]
    r=after["harvests"][0]
    assert after["credits"]==80+160+r["reward"] and r["genes"]["sex"]=="Female"
    tap("#pause")
    tap("#quit")
    expect(page.locator("dialog.talk")).to_contain_text("+160 CR")
    page.reload()
    action("atlasContinue")
    assert book()==["ohio.margin","ohio.orchard"] and not errors,errors
    print("Offline contract, actual harvest, stored trophy and reload passed")
    browser.close()
