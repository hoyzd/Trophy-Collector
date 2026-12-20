"""Ohio touch traversal with deterministic deer, clean storage and frame timings."""
from pathlib import Path
from time import perf_counter
from playwright.sync_api import sync_playwright
import os
import sys

out=Path(os.getenv("OHIO_SHOTS","/tmp/ohio-review"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    page.set_default_timeout(60000)
    errors=[]
    page.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
    page.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("navigator.serviceWorker.ready")
    page.evaluate("""async()=>{
      const {fresh,regions}=await import('./src/game.js');
      const {habitat}=await import('./src/population.js');
      const s=fresh();habitat(s.freeHunt,7,regions[7],"b".repeat(32));
      localStorage["trophy.v2"]=JSON.stringify(s);
    }""")
    page.reload()
    def farm():
        return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.wildlife")
    def herd():
        return [(a["seed"],a["dna"],a["born"]) for a in farm()["regions"]["7"]["Whitetail"]]
    def capture(name):
        page.screenshot(path=out/(name+".png"))
        assert not errors,errors
    page.tap("[data-action=page9]")
    page.select_option("#region","7")
    initial=herd()
    page.tap("[data-gear=camera]")
    page.tap(".camlog button:first-child")
    pin=farm()["farm"]["watch"]
    page.set_viewport_size({"width":375,"height":812})
    assert page.evaluate("document.querySelector('section').scrollWidth<=innerWidth")
    assert page.locator(".watchTrail").is_visible()
    note=page.locator(".watchTrail [data-route='0']")
    assert "1 visit" in note.inner_text() and "06:00" in note.inner_text()
    assert note.bounding_box()["height"]>=44
    def markers():
        assert page.evaluate("""()=>{
          const boxes=Array.from(document.querySelectorAll('[data-place]'),e=>e.getBoundingClientRect());
          return boxes.length===6 && boxes.every((a,i)=>boxes.slice(i+1).every(b=>
            a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right));
        }""")
    markers()
    capture("watch-mobile")
    page.set_viewport_size({"width":844,"height":390})
    markers()
    start=perf_counter()
    page.tap(".depart")
    page.wait_for_function('document.querySelector("#ammo").textContent')
    print("Tap to HUD",round(perf_counter()-start,2))
    if "--profile" in sys.argv:
        page.evaluate("""async()=>{for(let i=0;i<22;i++)await new Promise(requestAnimationFrame)}""")
    print("Field",page.evaluate("""async()=>{
        const marks=[];
        for(let i=0;i<17;i++) marks.push(await new Promise(requestAnimationFrame));
        const frames=marks.slice(1).map((t,i)=>t-marks[i]).sort((a,b)=>a-b);
        return {width:document.querySelector("#field canvas").width,mean:(marks[16]-marks[0])/16, fps:16000/(marks[16]-marks[0]),
          p95:frames[15],heap:performance.memory?.usedJSHeapSize}
    }"""))
    if "--profile" in sys.argv:
        page.tap("#scope")
        page.wait_for_function('document.querySelector("#field canvas").width>=844')
        capture("scoped-profile")
        browser.close()
        sys.exit(0)
    for i,name in [(1,"creek"),(2,"feeding"),(3,"trail"),(4,"ridge"),(5,"ford"),(0,"crop")]:
        page.tap("#farmButton")
        assert farm()["farm"]["watch"]==pin
        page.tap(".watchTrail [data-route='0']")
        page.tap(f'[data-place="{i}"]')
        for key in [["corn"],["stand"],["feeder"],["blind"],["stand"],["camera"]][i]:
            page.tap(f'[data-gear="{key}"]')
        if i==1:
            capture("map")
        start=perf_counter()
        page.tap(".depart")
        page.wait_for_selector(".transfer",state="detached")
        print(name,round(perf_counter()-start,2))
        assert farm()["farm"]["site"]==i and herd()==initial
        if i in (1,3):
            assert page.locator("#field.stand" if i==1 else "#field.blind").count()==1
        capture(name)
    page.tap("#pause")
    page.tap("#quit")
    page.wait_for_selector("#farmPlan")
    before=farm()
    assert before["farm"]["site"]==0
    page.reload()
    page.tap("[data-action=page9]")
    page.tap("[data-action=farm]")
    assert farm()==before
    assert not errors,errors
    print("Map, gear, site identity and resume passed")
    browser.close()
