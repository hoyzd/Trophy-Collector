"""Test the opt-in study and harvest loop in a clean touch profile."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    page.set_default_timeout(60000)
    errors=[]
    page.on("pageerror",lambda e:(errors.append(str(e)),print(e)))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("navigator.serviceWorker.ready")
    seed=page.evaluate("""async()=>{
      const {fresh,regions}=await import('./src/game.js');
      const {habitat}=await import('./src/population.js');
      const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"7".repeat(32));
      const a=w.regions[7].Whitetail[0],r=a.trip;
      a.born=-68;
      a.sex="Female";
      Object.assign(r,{wait:29,dir:1,lane:.18,stop:-.14,start:w.seconds-(r.span-.14)/r.speed});
      localStorage['trophy.v2']=JSON.stringify(s);
      return a.seed;
    }""")
    def camp():
        page.reload()
        page.tap("[data-action=page9]")
        page.tap("[data-action=farm]")
    def deploy():
        page.tap(".depart")
        page.wait_for_function('document.querySelector("#ammo").textContent')
    def account():
        return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    camp()
    for jump in ("loadout","farmCalendar","fieldHelp"):
        page.tap("[data-jump="+jump+"]")
        assert page.locator("#"+jump).is_visible()
    assert page.locator(".farmHelp").is_visible()
    deploy()
    page.tap("#binoculars")
    page.wait_for_selector("#inspection[aria-pressed=false]")
    assert seed[:8] in page.text_content("#inspection")
    page.tap("#pause")
    page.tap("#quit")
    page.tap("[data-jump=herdBook]")
    order="[data-order='"+seed+"']"
    page.tap(order)
    assert page.get_attribute(order,"aria-pressed")=="true"
    page.screenshot(path="/tmp/oh-order.png")
    camp()
    page.tap("[data-jump=herdBook]")
    assert page.get_attribute(order,"aria-pressed")=="true"
    deploy()
    page.tap("#scope")
    page.wait_for_timeout(1600)
    page.screenshot(path="/tmp/order-aim.png")
    page.tap("#fire")
    page.wait_for_timeout(1000)
    page.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.harvests.length===1")
    a=account()
    assert a["credits"]==a["harvests"][0]["reward"]
    assert a["harvests"][0]["stewardship"]==120
    assert a["harvests"][0]["tag"]==dict(version=1,kind="antlerless",identity=seed,year=1)
    assert a["harvests"][0]["genes"]["seed"]==seed
    assert not errors,errors
    print("Camp shortcuts, study, accepted order, reload and matching harvest passed",a["credits"])
    browser.close()
