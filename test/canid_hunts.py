"""Two Ohio stakeouts, offline inspection and archived contact recovery."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,
                    device_scale_factor=float(os.getenv("RENDER_SCALE","1")))
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(90000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
    tap=page.tap
    for i,rig,dx,measure in [(1,"scragg-2",89,"Scar"),(2,"streak-2",-86,"Brush")]:
        page.evaluate("""async i=>{
          const {fresh,restore}=await import('./src/game.js');
          const {cases,beginCase,evidence,investigate,collectCase}=await import('./src/story.js');
          const s=i===1?fresh():JSON.parse(localStorage['trophy.v2']),a=s.freeHunt;
          for(let slot=a.story?.[7]?.trophies.length||0;slot<=i;slot++){
            const e=cases(7)[slot];
            beginCase(a,7);evidence(a,7,slot,e.site);investigate(a,7,e.answer);
            if(slot<i)collectCase(a,{regional:true,confirmed:true,c:7,slot,gun:0},{distance:16,zones:["Body"]});
          }
          localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
        }""",i)
        page.reload()
        tap('[data-action=board7]')
        tap('[data-action=casePlay]')
        page.wait_for_selector(f'#field[data-rig="{rig}"]')
        tap('#fire')
        assert 'Confirm' in page.text_content('#notice')
        if i==1:tap('#lure')
        else:assert not page.is_visible('#lure')
        tap('#binoculars')
        page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Scan')")
        page.mouse.move(396,190)
        page.mouse.down()
        page.mouse.move(396+dx,190,steps=3)
        page.mouse.up()
        page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Clear')")
        tap('#binoculars')
        tap('#scope')
        tap('#fire')
        page.wait_for_selector(f'[data-action=plaque{i}].won')
        page.context.set_offline(True)
        page.reload()
        tap('[data-action=board7]')
        tap(f'[data-action=plaque{i}]')
        tap('[data-action=caseInspect]')
        page.wait_for_selector('.examine canvas')
        assert measure in page.inner_text('[data-cmd=measure]')
        tap('[data-cmd=measure]')
        tap('[data-cmd=impact]')
        assert 'recorded surface' in page.inner_text('.details')
        trophies=page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.story[7].trophies")
        assert len(trophies)==i+1 and trophies[i]['rig']==rig and len(trophies[i]['contact'])==4
        assert not errors,errors
        print(rig,trophies[i]['zones'],'offline inspection passed',flush=True)
        tap('[data-cmd=exit]')
    b.close()
