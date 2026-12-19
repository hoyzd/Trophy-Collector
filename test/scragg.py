"""Only the first trophy and completed survey are seeded. Use actual clue controls and hunt."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.getenv('CANID_SHOTS','/tmp/canid'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    page.set_default_timeout(40000)
    errors=[]
    fallback=os.getenv('TEST_PLATE')
    page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
    page.on('console',lambda m:errors.append(m.text) if m.type=="error" and not (fallback and m.location["url"].endswith("/src/story/canis.glb") and "404" in m.text) else None)
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    # A registration can have an active worker before clients.claim() completes.
    # Wait for actual control before testing a disconnected navigation.
    page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=60000)
    ridge=os.getenv("RIDGE")
    page.evaluate("""async ridge=>{
      const {fresh,restore}=await import('./src/game.js');
      const {cases,beginCase,evidence,investigate,collectCase}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      beginCase(a,7);evidence(a,7,0,0);investigate(a,7,cases(7)[0].answer);
      collectCase(a,{regional:true,confirmed:true,c:7,slot:0,gun:0},{distance:16,zones:["Body"]});
      beginCase(a,7);
      if(ridge){
        const {regions}=await import('./src/game.js');
        const {habitat}=await import('./src/population.js');
        const w=habitat(a,7,regions[7],"7".repeat(32));
        const deer=w.regions[7].Whitetail.find(r=>r.trip.site===3);
        Object.assign(deer.trip,{wait:24,dir:1,lane:.18,stop:0,start:w.seconds-deer.trip.span/deer.trip.speed});
      }else evidence(a,7,1,3);
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
      localStorage.mute="1";
    }""",ridge)
    tap=page.tap
    def save():return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    def board():
        page.reload()
        tap('[data-action=board7]')
    def review():
        tap('[data-action=casePlay]')
        tap('.responses button:first-child')
        page.wait_for_selector('.frameReview')
        page.evaluate('Promise.all([...document.querySelectorAll(".frameReview img")].map(i=>i.decode()))')
    def shot(name):
        page.screenshot(path=out/(name+".png"),animations="disabled")
        assert not errors,errors
    board()
    if ridge:
        page.set_viewport_size(dict(width=844,height=390))
        initial=save()
        if ridge=="reduced":page.emulate_media(reduced_motion="reduce")
        tap('[data-action=casePlay]')
        page.wait_for_selector('.surveyRun[data-weapon]')
        assert page.is_hidden("#fire")
        tap("#binoculars")
        page.wait_for_selector(".recording,.talk",timeout=60000)
        if ridge!="reduced":
            assert 'SOUTH RIDGE' in page.inner_text(".recording")
            page.keyboard.press("Space")
            assert save()["story"]["7"]["stage"]==2
            if ridge=="skip":tap(".recording button")
            elif ridge=="reload":
                page.context.set_offline(True)
                board()
            else:
                for t,name in [(1.45,"alert"),(4.2,"shoulder")]:
                    page.wait_for_function("t=>parseFloat(document.querySelector('.recording time')?.textContent.slice(3))>=t",arg=t,timeout=60000)
                    shot(name)
        else:assert not page.locator(".recording").count()
        if ridge!="reload":
            page.wait_for_selector(".talk",timeout=60000)
            tap(".responses button:first-child")
            tap(".closeReel")
        assert save()["story"]["7"]["stage"]==2 and save()["field"]["survey"]&8
        assert save()["story"]["7"]["trophies"]==initial["story"]["7"]["trophies"]
        assert not save()["harvests"]
        print("Protected ridge survey passed",ridge)
    before=save()
    review()
    shot("evidence")
    tap(".identify")
    assert page.inner_text('.feedback')
    tap(".closeReel")
    assert before==save()
    if fallback:
        # Simulate a missing optional file even if the HTTP cache is warm.
        assert page.evaluate("""async()=>{
          const url="./src/story/canis.glb";
          for(const key of await caches.keys()){
            const cache=await caches.open(key);
            if(await cache.match(url))await cache.put(url,new Response("",{status:404}));
          }
          return (await fetch(url)).status===404;
        }""")
    page.context.set_offline(True)
    board()
    review()
    tap(".reel button:last-child")
    tap(".identify")
    assert page.inner_text(".feedback")
    tap(".reel button:nth-child(2)")
    tap(".magnify")
    assert page.get_attribute(".magnify","aria-pressed")=="true"
    assert "pale lines" in page.get_attribute(".magnify img","alt")
    for w,h in [(320,568),(568,320),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.eval_on_selector(".frameReview","e=>e.scrollWidth<=e.clientWidth+1")
    shot("detail")
    tap(".identify")
    assert save()["story"]["7"]["stage"]==3 and save()["credits"]==before["credits"]
    print("Wrong picks, dismissal, offline recovery, zoom, captions and identification passed")
    if os.getenv("ONLY_CLUE"):
        b.close()
        raise SystemExit
    tap('[data-action=casePlay]')
    page.wait_for_selector('#field[data-weapon]')
    assert (page.get_attribute('#field','data-rig')=='scragg-2')!=bool(fallback)
    tap("#fire")
    assert "Confirm" in page.text_content("#notice")
    tap("#lure")
    tap("#binoculars")
    page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Scan')")
    page.mouse.move(396,190)
    page.mouse.down()
    page.mouse.move(485,190,steps=3)
    page.mouse.up()
    page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Clear')",timeout=65000)
    shot('target')
    tap('#binoculars')
    tap('#scope')
    tap('#fire')
    page.wait_for_selector('.plaqueBoard')
    shot('award')
    record=save()['story']['7']['trophies'][1]
    assert save()['credits']==before['credits']+440
    if fallback:
        assert "rig" not in record
        print('Illustrated fallback passed')
        b.close()
        raise SystemExit
    assert record['rig']=='scragg-2' and len(record["contact"])==4
    board()
    tap('[data-action=plaque1]')
    assert save()['story']['7']['trophies'][1]==record
    print('Actual animated contact, one award and offline restore passed',record['zones'])
    tap('[data-action=caseInspect]')
    page.wait_for_selector('.examine canvas')
    assert "41 lbs" in page.text_content(".seal")
    assert "Scragg" in page.text_content(".examine h2")
    shot("studio")
    tap('[data-cmd=measure]')
    shot('scar')
    tap('[data-cmd=impact]')
    shot('impact')
    assert 'recorded surface' in page.inner_text('.details')
    tap('[data-cmd=fit]')
    page.fill('.notes input[maxlength]',"Fence Runner")
    tap('[data-cmd=name]')
    with page.expect_download() as dl:
        tap('[data-cmd=photo]')
    assert dl.value.suggested_filename.endswith(".png")
    tap('[data-cmd=exit]')
    board()
    tap('[data-action=plaque1]')
    tap('[data-action=caseInspect]')
    page.wait_for_selector('.examine canvas')
    assert page.text_content('.notes h2')=="Fence Runner"
    assert not errors,errors
    print("Scragg studio, impact, scar view, photo export and persistent name passed")
    b.close()
