"""Buy and mount the long-range scope in a disposable touch profile."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.set_default_timeout(30000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("navigator.serviceWorker.ready")
    page.evaluate("""async()=>{
      const {fresh,regions}=await import('./src/game.js');
      const {habitat}=await import('./src/population.js');
      const s=fresh(),a=s.freeHunt,w=habitat(a,7,regions[7],"7".repeat(32));
      Object.assign(a,{xp:3600,credits:12000});
      Object.assign(a.stock,{scope1:1,range2:1,tripod1:1});
      a.gear[1]=[0,0,0,0];
      const buck=w.regions[7].Whitetail[4],r=buck.trip;
      buck.born=-63;
      Object.assign(r,{wait:28,dir:1,lane:.59,stop:0,start:w.seconds-r.span/r.speed});
      w.farm.site=4;
      localStorage['trophy.v2']=JSON.stringify(s);
    }""")
    def enter():
        page.reload()
        page.tap(".routes [data-action=page9]")
        page.tap("[data-action=farm]")
    enter()
    page.tap("article [data-action=page6]")
    page.select_option("#category","scope")
    page.get_by_text("Horizon 28–36×",exact=True).locator("..").locator("button").tap()
    page.tap("nav [data-action=page9]")
    page.tap("[data-action=farm]")
    scope='.kit[aria-label=scope]'
    assert page.input_value(scope)=="scope5"
    page.select_option(scope,"scope1")
    page.select_option("#weapon","1")
    assert page.input_value(scope)=="scope5"
    enter()
    assert page.input_value(scope)=="scope1"
    page.select_option(scope,"scope5")
    page.tap('[data-place="4"]')
    page.tap(".depart")
    page.wait_for_function(r"/\d+\.\d yd/.test(document.querySelector('#rangeRead').textContent)")
    print("Ridge",page.inner_text("#rangeRead"))
    page.tap("#scope")
    for i,power in enumerate([28,32,36]):
        page.locator("#scopeSlider").fill(str(i))
        assert page.inner_text("#scopeValue")==str(power)+"×"
    page.wait_for_timeout(900)
    if os.getenv("GEAR_SHOT"):page.screenshot(path=os.getenv("GEAR_SHOT"))
    page.locator("#scopeSlider").fill("0")
    assert page.inner_text("#scopeValue")=="28×"
    page.tap("#scope")
    assert not page.is_visible("#lessPower")
    state=page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    assert state["stock"]["scope5"]==1 and state["credits"]==1200
    assert state["mounts"]["0"]=="scope5" and not errors,errors
    print("Shop, mounted optics, reload, 36× zoom and reverse slider passed")
    browser.close()
