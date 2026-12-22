"""Exercise the Ohio shop and upgraded optics in a disposable touch profile."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.65)
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.set_default_timeout(60000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    # A pending service worker promise otherwise blocks this test forever
    # on a public host where registration or propagation stalls.
    page.evaluate("""async()=> {
      let timer;
      try {
        await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Service worker did not become ready within 90 seconds')),90000)})
        ]);
      } finally {clearTimeout(timer);}
    }""")
    page.evaluate("""async()=>{
      const {fresh,regions}=await import('./src/game.js');
      const {habitat}=await import('./src/population.js');
      const s=fresh(),a=s.freeHunt,w=habitat(a,7,regions[7],"7".repeat(32));
      Object.assign(a,{xp:1800,credits:6000});
      Object.assign(a.stock,{optics:1,range2:1,corn1:1});
      const trip=w.regions[7].Whitetail[0].trip;
      Object.assign(trip,{wait:28,dir:1,lane:.18,stop:0,start:w.seconds-trip.span/trip.speed});
      localStorage['trophy.v2']=JSON.stringify(s);
    }""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap("article [data-action=page6]")
    for category,name in [("scope","Summit variable scope"),("support","Hunting tripod")]:
        page.select_option("#category",category)
        page.get_by_text(name,exact=True).locator("..").locator("button").tap()
    page.tap("nav [data-action=page2]")
    page.wait_for_selector(".armoryCategories")
    page.wait_for_selector("#preview canvas")
    # Locked previews must neither grant the finish nor change the saved profile.
    page.tap('[data-action="armoryCategory:finish"]')
    before_finish=page.evaluate("localStorage.getItem('trophy.v2')")
    page.tap('[data-action="finishPreview:bronze"]')
    page.wait_for_selector('#preview[data-asset="rifle"]')
    assert page.locator('[data-action="customFinish:bronze"]').is_disabled()
    assert page.evaluate("localStorage.getItem('trophy.v2')")==before_finish
    page.tap('[data-action="finishPreview:walnut"]')
    page.tap('[data-action="customFinish:walnut"]')
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.finishes[0]")=="walnut"
    page.tap('[data-action="finishPreview:original"]')
    page.tap('[data-action="customFinish:original"]')
    assert page.evaluate("!JSON.parse(localStorage['trophy.v2']).freeHunt.finishes")
    page.tap('[data-action="armoryCategory:scope"]')
    page.wait_for_selector("#preview canvas")
    page.evaluate("window.originalPreview=document.querySelector('#preview canvas')")
    before=page.evaluate("localStorage.getItem('trophy.v2')")
    page.tap('[data-action="armoryCategory:power"]')
    page.tap('[data-action="upgradePreview:3"]')
    assert page.locator('[data-action="upgradeCommit:3"]').is_disabled()
    assert page.evaluate("localStorage.getItem('trophy.v2')")==before
    assert page.evaluate("window.originalPreview===document.querySelector('#preview canvas')")
    page.tap('[data-action="armoryCategory:scope"]')
    page.tap('[data-action="opticPreview:"]')
    assert page.evaluate("localStorage.getItem('trophy.v2')")==before
    page.tap('[data-action="opticCommit"]')
    page.tap('[data-action="opticPreview:scope2"]')
    page.tap('[data-action="opticCommit"]')
    assert page.evaluate("JSON.parse(localStorage.getItem('trophy.v2')).freeHunt.mounts[0]")=="scope2"
    assert page.evaluate("JSON.parse(localStorage.getItem('trophy.v2')).freeHunt.credits")==1750
    page.tap("nav [data-action=page9]")
    page.tap("[data-action=farm]")
    page.locator(".habitatPlan summary").tap()
    page.tap('[data-habitat="clover"]')
    page.tap('[data-habitat="cover"]')
    assert "2 mo remaining" in page.inner_text(".habitatPlan")
    assert "3 mo remaining" in page.inner_text(".habitatPlan")
    page.select_option("[data-ammo-profile]", "precision")
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.ammoProfiles[0]")=="precision"
    page.select_option("[data-ammo-profile]", "standard")
    assert page.input_value('.kit[aria-label=scope]')=="scope2"
    assert page.input_value('.kit[aria-label=support]')=="tripod1"
    page.select_option('.kit[aria-label=bait]',"corn1")
    page.tap(".depart")
    page.wait_for_function(r"/\d+\.\d yd/.test(document.querySelector('#rangeRead').textContent)")
    print("Sight",page.inner_text("#rangeRead"))
    assert page.inner_text("#glassBadge")=="12×"
    page.tap("#binoculars")
    page.wait_for_function("document.querySelector('#inspection').textContent.includes(' · ')")
    assert page.inner_text("#power")=="12×"
    page.tap("#power")
    assert page.inner_text("#power")=="2×"
    page.tap("#binoculars")
    assert page.inner_text("#binoculars")=="2×"
    page.tap("#scope")
    page.wait_for_selector("#scopeZoom",state="visible")
    page.wait_for_selector("#breathHold",state="visible")
    page.keyboard.down("h")
    page.wait_for_function("document.querySelector('#breathHold').getAttribute('aria-pressed')==='true'")
    page.wait_for_function("parseInt(document.querySelector('#breathCharge').textContent)<100")
    page.keyboard.up("h")
    assert page.get_attribute("#breathHold","aria-pressed")=="false"
    page.tap("#pause")
    page.select_option("#pausePanel [data-sight-style]","dot")
    assert page.get_attribute("#field","data-sight")=="dot"
    page.select_option("#pausePanel [data-sight-style]","standard")
    page.tap("#resume")
    for i,power in enumerate([4,8,12]):
        page.locator("#scopeSlider").fill(str(i))
        assert page.inner_text("#scopeValue")==str(power)+"×"
        assert page.get_attribute("#scopeSlider","aria-valuetext")==str(power)+"×"
    page.wait_for_timeout(900)
    if os.getenv("GEAR_SHOT"):page.screenshot(path=os.getenv("GEAR_SHOT"))
    page.tap("#scope")
    page.wait_for_selector("#scopeZoom",state="hidden")
    page.wait_for_selector("#power",state="hidden")
    page.tap("#farmButton")
    assert "Corn" in page.text_content(".feedStatus")
    page.tap(".backFarm")
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#farmPlan")
    state=page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    assert state["stock"]["corn1"]==0 and state["stock"]["tripod1"]==1
    assert state["credits"]==1750 and state["wildlife"]["farm"]["plots"][0]["corn"]
    assert state["wildlife"]["farm"]["plots"][0]["habitat"]["crop"]=="clover"
    assert "cover" in state["wildlife"]["farm"]["plots"][0]["habitat"]
    assert not errors,errors
    print("Shop, range lock, binoculars, variable scope, provisioning and exit passed")
    # Recovery must never show a playable blank profile or rewrite unreadable bytes.
    backup=page.evaluate("localStorage.getItem('trophy.v2')")
    corrupt=' {"version":999,"credits":9876} '
    page.evaluate("(raw)=>localStorage.setItem('trophy.v2',raw)",corrupt)
    page.reload()
    page.get_by_role("heading",name="Save recovery").wait_for()
    assert page.locator("nav").count()==0
    assert page.evaluate("localStorage.getItem('trophy.v2')")==corrupt
    with page.expect_download() as recovered:
        page.get_by_role("button",name="Export original save").click()
    assert recovered.value.suggested_filename=="trophy-original-recovery.json"
    assert recovered.value.path().read_text()==corrupt
    page.once("dialog",lambda dialog:dialog.accept())
    page.locator('input[type=file]').set_input_files({"name":"backup.json","mimeType":"application/json","buffer":backup.encode()})
    page.wait_for_function("!document.body.innerText.includes('Save recovery')")
    assert page.evaluate("JSON.parse(localStorage.getItem('trophy.v2')).freeHunt.credits")==state["credits"]
    assert not errors,errors
    print("Save recovery, byte-exact export and verified import passed")
    browser.close()
