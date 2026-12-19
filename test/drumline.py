"""Seed earlier cases, then hunt, inspect offline and check measured attachments."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    flint=os.getenv("CASE")=="flint"
    region,slot=(3,4) if flint else (2,3)
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(is_mobile=True,has_touch=True,viewport={"width":844,"height":390})
    errors=[]
    page.on("pageerror",lambda e:(print(e),errors.append(str(e))))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=80000)
    page.evaluate("""async ([c,last])=>{
      const {fresh,regions,restore}=await import('./src/game.js');
      const {cases,beginCase,evidence,investigate,collectCase,champion}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      for(let slot=0;slot<last;slot++){
        const e=cases(c)[slot],spec=regions[c].find(r=>r.name===e.animal);
        beginCase(a,c);evidence(a,c,slot,e.site);investigate(a,c,e.answer);
        collectCase(a,{c,slot,regional:true,confirmed:true,gun:0},
          {genes:champion(spec,c,slot),zones:['Body'],distance:20});
      }
      beginCase(a,c);evidence(a,c,last,cases(c)[last].site);investigate(a,c);
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""",[region,slot])
    page.set_default_timeout(70000)
    def board():
        page.reload()
        page.tap('[data-action=board7]')
        page.select_option('#boardRegion',str(region))
    def shot(name):
        page.screenshot(path=('/tmp/flint-' if flint else '/tmp/drumline-')+name+'.png',animations='disabled')
        assert not errors,errors
    board()
    page.tap('[data-action=casePlay]')
    page.wait_for_selector('#field.regional')
    page.mouse.move(380,190)
    page.mouse.down()
    page.mouse.move(334 if flint else 302,190)
    page.mouse.up()
    shot('hunt')
    page.tap('#binoculars')
    page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Confirmed')")
    shot('glass')
    page.tap('#binoculars')
    page.tap('#scope')
    page.tap('#fire')
    page.wait_for_selector(f"[data-action=plaque{slot}].won")
    page.context.set_offline(True)
    board()
    page.tap(f'[data-action=plaque{slot}]')
    page.tap('[data-action=caseInspect]')
    page.wait_for_selector('.examine canvas')
    hit=page.evaluate(f"JSON.parse(localStorage['trophy.v2']).freeHunt.story[{region}].trophies[{slot}]")
    print(hit['bodyVersion'],hit['zones'],hit['genes']['score'])
    assert hit['bodyVersion']==('rhino-1' if flint else 'hippo-1') and hit['impacts'][0]['path']
    shot('inspect')
    page.tap('[data-cmd=measure]')
    assert page.locator('.segments button').count()==2
    page.locator('.segments button').first.tap()
    shot('horn' if flint else 'tusk')
    page.tap('[data-cmd=impact]')
    shot('impact')
    b.close()
