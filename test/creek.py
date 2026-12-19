"""Seed two completed cases. Play the actual protected creek sighting."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(is_mobile=True,has_touch=True,viewport={"width":844,"height":390})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=60000)
    page.evaluate("""async()=>{
      const {fresh}=await import('./src/game.js');
      const {beginCase,evidence,collectCase,investigate,cases}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      for(const slot of [0,1]){
        const e=cases(7)[slot];
        beginCase(a,7);evidence(a,7,slot,e.site);investigate(a,7,e.answer);
        collectCase(a,{regional:true,c:7,slot,gun:0,confirmed:true},{distance:17,zones:["Body"]});
      }
      localStorage["trophy.v2"]=JSON.stringify(s)
    }""")
    tap=page.tap
    def state():return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    old=state()
    page.context.set_offline(True)
    page.reload()
    tap("[data-action=board7]")
    tap("[data-action=casePlay]")
    tap(".talk p")
    page.wait_for_selector(".surveyRun[data-weapon]")
    assert page.is_hidden("#fire")
    print(page.text_content(".fieldRadio"))
    assert 'white-tipped' in page.text_content('.fieldRadio').lower(),errors
    page.keyboard.press('Space')
    tap('#binoculars')
    page.mouse.move(395,190)
    page.mouse.down()
    page.mouse.move(309,190,steps=3)
    page.mouse.up()
    page.screenshot(path="/tmp/foxwalk.png")
    assert not page.text_content("#bearing") and page.text_content("#notice")!="FLEEING"
    page.wait_for_function("document.querySelector('.fieldRadio')?.textContent.includes('There she goes')",timeout=60000)
    page.screenshot(path="/tmp/foxleave.png")
    page.wait_for_selector(".caseNotes")
    assert not page.locator(".talk").count()
    a=state()
    assert a["field"]["survey"]&2
    assert a['story']['7']['stage']==3 and a['credits']==old['credits']
    assert a['story']['7']['trophies']==old['story']['7']['trophies'] and not a["harvests"]
    assert not errors,errors
    print("Offline creek observation, protected fox exit, direct unlock and saved awards passed")
    browser.close()
