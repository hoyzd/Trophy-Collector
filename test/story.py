"""Mobile campaign and trophy board. Uses a throwaway browser profile."""
from playwright.sync_api import sync_playwright
import os
from pathlib import Path
out=Path(os.getenv("STORY_SHOTS","/tmp/v3story"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,device_scale_factor=1)
    page.set_default_timeout(35000)
    errors=[]
    page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
    page.on("console",lambda m:(print(m.text[:170]),errors.append(m.text)) if m.type=="error" else None)
    page.on('dialog',lambda d:(print(d.message),errors.append(d.message),d.dismiss()))
    page.on("requestfailed",lambda r:print("Failed",r.url,r.failure))
    page.on("response",lambda r:print("HTTP",r.status,r.url) if r.status>=400 else None)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/'))
    page.evaluate('''Promise.race([navigator.serviceWorker.ready.then(()=>true),
        new Promise((_,reject)=>setTimeout(()=>reject(Error("Offline cache did not activate")),45000))])''')
    tap=page.tap
    def shot(name):
        page.screenshot(path=out/(name+".png"),animations="disabled")
        assert not errors,errors
    def board():
        tap('.routes [data-action=page3]')
        tap('[data-action=board7]')
    def action(key):tap('[data-action='+key+']')
    def save():
        return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    def view(w,h):
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(130)
        assert page.eval_on_selector("section","e=>e.scrollWidth<=innerWidth+1")
    board()
    page.evaluate("document.fonts.ready")
    shot("new")
    assert "White Ghost" not in page.inner_text("main")
    for c in range(8):
        page.select_option('#boardRegion',str(c))
        assert page.locator('.plaque').count()==5 and page.locator('.medal').all_text_contents()==['?']*5
    view(844,390)
    shot("landscape")
    action('plaque4')
    assert not page.locator('[data-action=casePlay]').count()
    action('plaque0')
    assert not page.locator('[data-action=casePlay]').count()
    action("atlasBook")
    assert page.locator("#atlasMission").count()==1
    # Fixture for the campaign immediately after earning all eight receipts.
    page.evaluate("""async()=>{
      const {fresh,restore}=await import("./src/game.js");
      const {opening}=await import("./src/ohioContracts.js");
      const state=fresh();
      state.v4Campaign={version:1,legacyRegions:[],receipts:{ohio:{
        version:1,contracts:opening.map(c=>c.id),trophies:[]}}};
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(state)));
    }""")
    page.reload()
    board()
    action("casePlay")
    shot("intro")
    tap(".responses button:last-child")
    page.wait_for_selector(".surveyRun")
    assert save()["story"]["7"]["stage"]==1
    # Pick an established deer on a reachable crossing. Keep actual scope, input and ray tests.
    page.evaluate("""async()=>{
      const {regions,restore}=await import('./src/game.js'),{habitat}=await import('./src/population.js');
      const s=JSON.parse(localStorage['trophy.v2']),w=habitat(s.freeHunt,7,regions[7],"7".repeat(32));
      const buck=w.regions[7].Whitetail[0];
      buck.born=-63;
      Object.assign(buck.trip,{wait:24,dir:1,lane:.18,stop:0,start:w.seconds-buck.trip.span/buck.trip.speed});
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""")
    page.reload()
    board()
    reduced=os.getenv("STORY_REDUCED")
    skip=os.getenv("STORY_SKIP")
    if reduced:page.emulate_media(reduced_motion="reduce")
    action("casePlay")
    page.wait_for_selector(".surveyRun")
    assert page.is_hidden("#fire")
    page.keyboard.press('Space')
    assert not save()["harvests"]
    tap("#binoculars")
    if reduced:
        page.wait_for_selector(".caseNotes,.recording",timeout=47000)
        assert not page.locator(".recording").count()
    else:
        page.wait_for_selector(".recording",timeout=47000)
        assert save()["story"]["7"]["stage"]==2
        page.keyboard.press("Space")
        assert not save()["harvests"] and not save()["story"]["7"]["trophies"]
        page.wait_for_function("parseFloat(document.querySelector('.recording time')?.textContent.split(':')[1]) >= 1.9")
        shot("crossing")
        assert page.is_hidden("#fire")
        if skip:tap(".recording button")
    if os.getenv("STORY_RECOVERY"):
        # Simulate closing the app during the one-time camera recording.
        page.context.set_offline(True)
        page.reload()
        board()
        assert "Follow lead" in page.text_content(".caseNotes")
        assert not page.locator(".recording").count()
        action("casePlay")
    page.wait_for_selector(".caseNotes",timeout=49000)
    assert not page.locator(".talk").count()
    shot("interruption")
    assert save()["story"]["7"]["stage"]==3
    print("All boards, fresh save, interruption and field lead passed")
    if reduced or skip or os.getenv("STORY_RECOVERY"):
        browser.close()
        print("Reduced motion passed" if reduced else "Skip passed" if skip else "Offline recovery from interrupted 3D playback passed")
        raise SystemExit
    for i in range(4):
        if i in (1,2):
            action("plaque"+str(i))
            assert not page.locator("[data-action=casePlay]").count()
            page.evaluate("""async i=>{
              const {books}=await import("./src/ohioContracts.js");
              const s=JSON.parse(localStorage["trophy.v2"]);
              s.v4Campaign.receipts.ohio.contracts.push(...books[i].jobs.map(j=>j.id));
              localStorage["trophy.v2"]=JSON.stringify(s);
            }""",i)
        if i:
            # Test each stakeout independently of resident movement.
            page.evaluate("""async i=>{
              const {beginCase,evidence,investigate,cases}=await import('./src/story.js');
              const s=JSON.parse(localStorage['trophy.v2']),a=s.freeHunt,e=cases(7)[i];
              beginCase(a,7);evidence(a,7,i,e.site);investigate(a,7,e.answer);
              localStorage['trophy.v2']=JSON.stringify(s);
            }""",i)
            page.reload()
            board()
        action("casePlay")
        page.wait_for_selector("#field[data-weapon]")
        if i in (1,2):assert page.get_attribute("#field","data-rig")==["","scragg-2","streak-2"][i]
        if i!=2:tap("#lure")
        else:assert not page.is_visible('#lure')
        tap("#binoculars")
        page.wait_for_timeout(3400)
        # Drag the binoculars to the center of each broadside.
        dx=[-63,89,-86,142][i]
        page.mouse.move(395,190)
        page.mouse.down()
        page.mouse.move(395+dx,190,steps=3)
        page.mouse.up()
        shot("glass"+str(i))
        page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Clear')",timeout=70000)
        shot("id"+str(i))
        tap("#binoculars")
        tap("#scope")
        tap("#fire")
        page.wait_for_selector(".plaqueBoard")
        shot("won"+str(i))
        assert len(save()["story"]["7"]["trophies"])==i+1
        assert page.evaluate("JSON.parse(localStorage['trophy.v2']).v4Campaign.receipts.ohio.trophies")==["ohio.copper-king","ohio.scragg","ohio.silver-streak"][:i+1]
        if i==2:
            r=save()["story"]["7"]["trophies"][i]
            assert r["rig"]=="streak-2" and len(r["contact"])==4
            action("plaque2")
            action("caseInspect")
            page.wait_for_selector(".examine canvas")
            assert "16 lbs" in page.text_content(".seal")
            shot("silver")
            tap('[data-cmd=measure]')
            shot("brush")
            tap('[data-cmd=impact]')
            assert "recorded surface" in page.inner_text(".details")
            shot("foximpact")
            tap('[data-cmd=exit]')
        print("Stakeout passed",i)
    page.context.set_offline(True)
    page.reload()
    board()
    assert page.locator(".plaque.won").count()==4
    assert not page.locator("[data-action=pursuit]").count()
    assert save()["credits"]==2090
    shot("restored")
    print("Offline route, permanent rewards and final lock passed")
    browser.close()
