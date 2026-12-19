"""Seed earlier cases, then hunt, inspect offline and check measured attachments."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    case=os.getenv("CASE","drumline")
    survey=os.getenv("SURVEY")=="1"
    region,slot,version={
        "wildebeest":(0,2,"wildebeest-1"),"warthog":(0,1,"warthog-1"),"cheetah":(3,3,"cheetah-1"),"lion":(0,4,"lion-1"),"zebra":(0,3,"zebra-1"),"eland":(1,2,"antelope-1"),"duiker":(4,0,"antelope-1"),
        "oryx":(3,0,"antelope-1"),
        "gazelle":(0,0,"antelope-1"),"impala":(1,0,"antelope-1"),
        "drumline":(2,3,"hippo-1"),"flint":(3,4,"rhino-1"),
        "queen":(2,4,"elephant-1"),"cathedral":(5,4,"elephant-1")
    }[case]
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(is_mobile=True,has_touch=True,device_scale_factor=float(os.getenv("RENDER_SCALE","1")),viewport={"width":844,"height":390})
    errors=[]
    page.on("pageerror",lambda e:(print(e),errors.append(str(e))))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=80000)
    page.evaluate("""async ([c,last,survey])=>{
      const {fresh,regions,restore}=await import('./src/game.js');
      const {cases,beginCase,evidence,investigate,collectCase,champion}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      for(let slot=0;slot<last;slot++){
        const e=cases(c)[slot],spec=regions[c].find(r=>r.name===e.animal);
        beginCase(a,c);evidence(a,c,slot,e.site);investigate(a,c,e.answer);
        collectCase(a,{c,slot,regional:true,confirmed:true,gun:0},
          {genes:champion(spec,c,slot),zones:['Body'],distance:20});
      }
      beginCase(a,c);
      if(!survey){evidence(a,c,last,cases(c)[last].site);investigate(a,c)}
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""",[region,slot,survey])
    page.set_default_timeout(70000)
    def board():
        page.reload()
        page.tap('[data-action=board7]')
        page.select_option('#boardRegion',str(region))
    def shot(name):
        page.screenshot(path=f'/tmp/{case}-{name}.png',animations='disabled')
        assert not errors,errors
    board()
    page.tap('[data-action=casePlay]')
    page.wait_for_selector('#field.regional')
    page.mouse.move(380,190)
    page.mouse.down()
    collar=survey and case=="cheetah"
    dx,dy=(17,39) if collar else ({0:416,1:415,2:409,3:302,4:334}[slot]-380,0)
    page.mouse.move(380+dx,190+dy)
    page.mouse.up()
    if version in ('elephant-1','zebra-1'):assert page.inner_text('#binoculars')=='2×'
    if version in ('lion-1','cheetah-1','warthog-1','wildebeest-1'):assert page.inner_text('#binoculars')=='3×'
    if version=='antelope-1':assert page.inner_text('#binoculars')==('2×' if case in ('oryx','eland') else '3×')
    shot('hunt')
    page.tap('#binoculars')
    if survey:
        page.wait_for_selector('.fieldRadio:not([hidden])')
        assert not page.is_visible('#fire')
        page.keyboard.press('Space')
        if collar:
            page.wait_for_function("document.querySelector('#notice')?.textContent==='Collar found'")
            shot('collar')
            page.tap('#binoculars')
            page.wait_for_function("document.querySelector('#notice')?.textContent!=='Collar found'")
            page.mouse.move(415,190)
            page.mouse.down()
            page.mouse.move(415-78-dx,190-dy)
            page.mouse.up()
            page.tap('#binoculars')
        if case=="wildebeest":shot("strap")
        if case in ("wildebeest","warthog","eland","duiker","lion","cheetah"):
            page.wait_for_function("document.querySelector('#notice')?.textContent==='Sighting recorded'")
            page.wait_for_function("document.querySelector('#notice')?.textContent!=='Sighting recorded'")
        else:
            page.wait_for_timeout(700)
        shot('sighting')
        page.wait_for_selector('[data-action=casePlay]')
        page.context.set_offline(True)
        board()
        progress=page.evaluate(f"JSON.parse(localStorage['trophy.v2']).freeHunt.story[{region}]")
        assert len(progress['trophies'])==slot and progress['stage']==3
        print("Survey advanced once, no premature award, offline stage 3")
        b.close()
        raise SystemExit
    page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Confirmed')")
    if version=='elephant-1':
        assert ('The Delta Queen' if region==2 else 'Old Cathedral') in page.inner_text('#inspection')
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
    assert hit['bodyVersion']==version and hit['impacts'][0]['path']
    if version=='elephant-1':
        assert hit['genes']['age']==(38 if region==2 else 48) and hit['distance']>=22
    shot('inspect')
    page.tap('[data-cmd=measure]')
    if version in ('zebra-1','lion-1','cheetah-1'):
        assert page.locator('.segments button').count()==0
        assert hit['genes']['score']=={"zebra":108,"lion":129,"cheetah":120}[case]
    else:
        assert page.locator('.segments button').count()==2
        segments=page.locator('.segments button')
        segments.first.tap()
        assert segments.first.get_attribute('aria-pressed')=='true'
        shot('tusk' if version in ('elephant-1','hippo-1','warthog-1') else 'horn')
        segments.last.tap()
        assert segments.first.get_attribute('aria-pressed')=='false'
        assert segments.last.get_attribute('aria-pressed')=='true'
        shot('second')
    page.tap('[data-cmd=impact]')
    shot('impact')
    b.close()
