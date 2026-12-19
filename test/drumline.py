"""Seed three earlier cases and the fourth investigation. Play the hunt."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(is_mobile=True,has_touch=True,viewport={"width":844,"height":390})
    errors=[]
    page.on("pageerror",lambda e:(print(e),errors.append(str(e))))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=80000)
    page.evaluate("""async()=>{
      const {fresh,regions,restore}=await import('./src/game.js');
      const {cases,beginCase,evidence,investigate,collectCase,champion}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      for(const slot of [0,1,2]){
        const e=cases(2)[slot],spec=regions[2].find(r=>r.name===e.animal);
        beginCase(a,2);evidence(a,2,slot,e.site);investigate(a,2,e.answer);
        collectCase(a,{c:2,slot,regional:true,confirmed:true,gun:0},
          {genes:champion(spec,2,slot),zones:['Body'],distance:20});
      }
      beginCase(a,2);evidence(a,2,3,cases(2)[3].site);investigate(a,2);
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""")
    page.set_default_timeout(70000)
    def board():
        page.reload()
        page.tap('[data-action=board7]')
        page.select_option('#boardRegion','2')
    def shot(name):
        page.screenshot(path='/tmp/drumline-'+name+'.png',animations='disabled')
        assert not errors,errors
    board()
    page.tap('[data-action=casePlay]')
    page.wait_for_selector('#field.regional')
    page.mouse.move(380,190)
    page.mouse.down()
    page.mouse.move(302,190)
    page.mouse.up()
    shot('hunt')
    page.tap('#binoculars')
    page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Confirmed')")
    shot('glass')
    page.tap('#binoculars')
    page.tap('#scope')
    page.tap('#fire')
    page.wait_for_selector("[data-action=plaque3].won")
    page.context.set_offline(True)
    board()
    page.tap('[data-action=plaque3]')
    page.tap('[data-action=caseInspect]')
    page.wait_for_selector('.examine canvas')
    hit=page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.story[2].trophies[3]")
    print(hit['bodyVersion'],hit['zones'],hit['genes']['score'])
    assert hit['bodyVersion']=='hippo-1' and hit['impacts'][0]['path']
    shot('inspect')
    page.tap('[data-cmd=measure]')
    assert page.locator('.segments button').count()==2
    page.locator('.segments button').first.tap()
    shot('tusk')
    page.tap('[data-cmd=impact]')
    shot('impact')
    b.close()
