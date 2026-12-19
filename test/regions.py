"""Play a regional investigation and inspect a saved trophy without fixture data."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    page.set_default_timeout(20000)
    errors=[]
    page.on("pageerror",lambda e:(print(e),errors.append(str(e))))
    page.on("dialog",lambda d:(print(d.message),errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.evaluate("navigator.serviceWorker.ready")
    tap=page.tap
    def action(name):tap("[data-action="+name+"]")
    def snapshot(name):
        page.screenshot(path=os.getenv("REGION_SHOTS","/tmp/region-")+name+".png",animations="disabled")
        assert not errors,errors
    deer=os.getenv("REGION")=="reserve"
    def enter():
        action("board7")
        page.select_option('#boardRegion',"6" if deer else "0")
    def aim(dx):
        page.wait_for_selector("#field.regional")
        page.mouse.move(380,190)
        page.mouse.down()
        page.mouse.move(380+dx,190)
        page.mouse.up()
        tap("#binoculars")
    snapshot("camp")
    enter()
    action("casePlay")
    tap(".responses button:last-child")
    aim(35)
    snapshot("survey")
    page.wait_for_selector(".caseNotes")
    assert not page.locator(".talk").count()
    action("casePlay")
    tap("#fire")
    assert "Confirm" in page.text_content("#notice"),page.text_content("#notice")
    aim(43)
    page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Confirmed')")
    snapshot("glass")
    tap("#binoculars")
    tap("#scope")
    tap("#fire")
    page.wait_for_selector(".plaque.won")
    page.context.set_offline(True)
    page.reload()
    enter()
    action("plaque0")
    snapshot("won")
    action("caseInspect")
    page.wait_for_selector(".examine canvas")
    if deer:
        trophy=page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.story[6].trophies[0]")
        assert trophy["bodyVersion"]=="buck-1" and trophy["impacts"][0]["path"]
    assert page.inner_text(".examine h2").upper()==("THICKET PRINCE" if deer else "HIGH STEP")
    assert ("CERVID" if deer else "SERENGETI") in page.inner_text(".origin").upper()
    snapshot("inspect")
    print("Regional field lead, protected trigger, harvest, offline restore and 3D inspection passed")
    b.close()
