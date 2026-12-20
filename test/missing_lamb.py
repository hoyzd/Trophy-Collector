"""Offline field traces and field book finales after seven seeded proofs."""
import os
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=.65)
    page.set_default_timeout(90000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("!!navigator.serviceWorker.controller")
    tracks=os.getenv("TEST_TRACKS")=="1"
    shadow=os.getenv("TEST_SHADOW")=="1"
    mission="ohio.mud-print" if tracks else "ohio.clear-glass" if shadow else "ohio.camera-ridge"
    water=os.getenv("TEST_WATER")=="1"
    if water: mission="ohio.clouded-ridge"
    bonus=185 if water else 135 if tracks else 175 if shadow else 210
    page.evaluate("""async mission=>{
      const {fresh,regions,restore}=await import("./src/game.js");
      const {beginCase,cases,evidence,investigate,collectCase}=await import("./src/story.js");
      const {habitat}=await import("./src/population.js");
      const {books}=await import("./src/ohioContracts.js");
      const s=fresh(),a=s.freeHunt,w=habitat(a,7,regions[7],"7".repeat(32));
      const chapter=books.findIndex(b=>b.jobs.some(j=>j.id===mission));
      for(let i=0;i<chapter;i++){
        const c=cases(7)[i];
        beginCase(a,7);evidence(a,7,i,c.site);investigate(a,7,c.answer);
        collectCase(a,{regional:true,c:7,slot:i,gun:0,confirmed:true},{zones:["Body"],distance:12});
      }
      s.v4Campaign={version:1,legacyRegions:[],receipts:{ohio:{version:1,
        contracts:books.slice(0,chapter+1).flatMap(b=>b.jobs.filter(j=>j.id!==mission).map(j=>j.id)),
        trophies:books.slice(0,chapter).map(b=>b.trophy)}}};
      const buck=w.regions[7].Whitetail[0];
      buck.born=-63;
      Object.assign(buck.trip,{site:4,wait:24,dir:1,lane:.59,stop:0,start:w.seconds-buck.trip.span/buck.trip.speed});
      if(mission==="ohio.mud-print"){
        Object.assign(buck.trip,{site:1,lane:.18,stop:3,start:w.seconds-(buck.trip.span-1)/buck.trip.speed});
      }
      if(chapter===2){
        for(const [site,sex] of ["Male","Female"].entries()){
          const d=w.regions[7].Whitetail[site];
          // A drinking trip uses the moving waterline instead of the camera lane.
          d.sex=sex;d.born=-63;
          delete d.trip.water;
          Object.assign(d.trip,{site,wait:24,dir:1,lane:.18,stop:0,start:w.seconds-d.trip.span/d.trip.speed});
        }
      }
      for(const site of [0,4])w.farm.plots[site].log=[{seed:buck.seed,sex:buck.sex,at:w.seconds}];
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""",mission)
    def tap(action): page.locator('[data-action="'+action+'"]').first.tap()
    def state(): return page.evaluate("JSON.parse(localStorage['trophy.v2'])")
    page.context.set_offline(True)
    page.reload()
    tap("board7")
    assert not page.locator('[data-action=casePlay]').count()
    expect(page.locator('.caseNotes')).to_contain_text('7/8')
    tap("atlasBook")
    expect(page.locator("#atlasMission")).to_have_value(mission)
    before=state()["freeHunt"]["credits"]
    tap("atlasGo")
    page.tap(".responses button:last-child")
    page.wait_for_selector("#ammo:not(:empty)",state="attached")
    assert page.is_hidden("#fire")
    page.tap("#binoculars")
    if tracks:
        page.tap("#power")
        expect(page.locator("#power")).to_have_text("2×")

    elif shadow:
        expect(page.locator("#clock")).to_have_text("1 / 2",timeout=60000)
        assert "Next · Creek bottom doe" in page.text_content("#pausePanel")
        assert state()["freeHunt"]["credits"]==before
        page.tap("#farmButton")
        page.tap('[data-place="1"]')
        page.tap(".depart")
        page.wait_for_selector(".transfer",state="detached")
        page.tap("#binoculars")
    elif water:
        expect(page.locator("#inspection")).to_contain_text("1 / 1 camera",timeout=90000)
    else:
        expect(page.locator("#inspection")).to_contain_text("2 / 2 cameras",timeout=90000)
    page.wait_for_function("n=>JSON.parse(localStorage['trophy.v2']).v4Campaign.receipts.ohio.contracts.length===n",arg=32 if water else 24 if shadow else 16)
    expect(page.locator("dialog.talk")).to_contain_text(f"+{bonus} CR",timeout=90000)
    page.reload()
    tap("board7")
    expect(page.locator(".caseNotes")).to_contain_text("Start mission")
    assert state()["freeHunt"]["credits"]==before+bonus and not state()["freeHunt"]["harvests"]
    assert state()["v4Campaign"]["receipts"]["ohio"]["trophies"]==["ohio.copper-king","ohio.scragg","ohio.silver-streak"][:3 if water else 2 if shadow else 1]
    assert not errors,errors
    print(mission,"offline field observation, one bonus and trophy gate passed")
    browser.close()
