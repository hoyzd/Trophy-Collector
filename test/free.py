"""Run like mobile.py with a disposable browser profile and static server."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.4)
    errors=[]
    page.on("pageerror", lambda e: (errors.append(str(e)), print(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("navigator.serviceWorker.ready")
    def tap(action):
        page.locator("[data-action="+action+"]").tap()
    def save():
        return page.evaluate("JSON.parse(localStorage['trophy.v2'])")
    tap("page9")
    page.evaluate("""async()=>{
      const {fresh}=await import('./src/game.js')
      const a=fresh()
      a.credits=8000
      a.freeHunt.credits=1500
      localStorage['trophy.v2']=JSON.stringify(a)
    }""")
    page.reload()
    tap("page9")
    page.locator('article [data-action=page6]').tap()
    page.select_option("#category",value="cover")
    page.get_by_text("Field Tree stand",exact=True).locator("..").locator("button").tap()
    page.select_option("#category",value="bait")
    page.get_by_text("Field Deer corn",exact=True).locator("..").locator("button").tap()
    assert save()["credits"] == 8000 and save()["freeHunt"]["credits"] == 862
    tap("page9")
    assert page.locator("option[value=stand1]").count()==0
    page.select_option("#region","1")
    page.locator("select.kit").nth(0).select_option("stand1")
    page.locator("select.kit").nth(1).select_option("corn1")
    tap("deploy")
    page.wait_for_selector("#field.stand")
    a=save()["freeHunt"]
    assert a["stock"]["corn1"]==0 and a["stock"]["stand1"]==1
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#region")
    print("Separate purchase, region compatibility, stand deployment, deductions and exit passed")
    page.reload()
    tap("page9")
    # Accelerate arrivals and hold the impala still for a repeatable center hit.
    page.evaluate("""async()=>{
      const {tuning}=await import('./src/free.js');
      tuning.wait=.2; tuning.jitter=0;
      tuning.maxHerd=1;
      const {fauna}=await import('./src/game.js');
      fauna[0].speed=0;
      Math.random=()=>.01;
    }""")
    tap("deploy")
    page.wait_for_function("document.querySelector('#bearing').textContent.length>0",timeout=60000)
    assert "862 CR" in page.inner_text("#clock")
    page.mouse.move(590,180)
    page.mouse.down()
    page.mouse.move(210,180)
    page.mouse.up()
    page.wait_for_timeout(500)
    page.tap("#fire")
    page.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.harvests.length===1",timeout=15000)
    page.tap("#receipt")
    page.wait_for_selector("dialog canvas")
    assert "XP" in page.inner_text(".earnings")
    page.tap("[data-cmd=exit]")
    page.wait_for_selector("#pausePanel", state="hidden")
    assert len(save()["freeHunt"]["harvests"]) == 1
    assert save()["freeHunt"]["credits"] > 862
    assert save()["credits"]==8000
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#region")
    assert save()["freeHunt"]["stock"]["stand1"]==1
    assert save()["next"]==0
    assert not errors,errors
    print("Wildlife arrival, unlimited HUD and inventory reload passed")
    browser.close()
