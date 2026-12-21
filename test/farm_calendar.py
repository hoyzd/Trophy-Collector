"""Exercise the actual camp selector and a summer hunt in isolated storage."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("dialog",lambda d:d.accept() if d.type=="confirm" else (errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("navigator.serviceWorker.ready")
    def camp():
        page.tap("[data-action=page9]")
        page.tap("[data-action=farm]")
        page.wait_for_selector("#season")
    def wildlife():
        return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.wildlife")
    camp()
    initial={a["seed"]:a["dna"] for a in wildlife()["regions"]["7"]["Whitetail"]}
    assert page.input_value("#season")=="Fall"
    page.locator(".habitatPlan summary").tap()
    page.tap('[data-habitat="clover"]')
    page.tap('[data-habitat="cover"]')
    for target in ["Winter","Spring","Summer"]:
        page.select_option("#season",target)
        page.tap("#advanceSeason")
        assert not errors,errors
        assert page.input_value("#season")==target and page.is_disabled("#advanceSeason")
    current=wildlife()
    page.reload()
    camp()
    assert wildlife()==current and page.input_value("#season")=="Summer"
    assert sum(initial.get(a["seed"])==a["dna"] for a in current["regions"]["7"]["Whitetail"])>40
    assert "100% seasonal forage" in page.text_content(".habitatPlan")
    assert "Restored cover · Established" in page.text_content(".habitatPlan")
    page.tap(".depart")
    page.wait_for_function('document.querySelector("#ammo").textContent')
    page.wait_for_timeout(1500)
    page.screenshot(path="/tmp/oh-summer.png")
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#farmPlan")
    assert not errors,errors
    w=wildlife()
    assert abs((w["seconds"]-current["seconds"])/30-(w["bioSeconds"]-current["seconds"]))<.001
    print("Season changes, herd continuity, reload and slow encounter clock passed")
    browser.close()
