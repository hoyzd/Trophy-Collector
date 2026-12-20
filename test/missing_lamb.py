"""Seed completed chapter one and seven proofs. Use live glass to close chapter two."""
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
    mission="ohio.mud-print" if tracks else "ohio.camera-ridge"
    bonus=135 if tracks else 210
    page.evaluate("""async mission=>{
      const {fresh,regions,restore}=await import("./src/game.js");
      const {beginCase,cases,evidence,investigate,collectCase}=await import("./src/story.js");
      const {habitat}=await import("./src/population.js");
      const {opening,missingLamb}=await import("./src/ohioContracts.js");
      const s=fresh(),a=s.freeHunt,w=habitat(a,7,regions[7],"7".repeat(32));
      const c=cases(7)[0];
      beginCase(a,7);evidence(a,7,0,c.site);investigate(a,7,c.answer);
      collectCase(a,{regional:true,c:7,slot:0,gun:0,confirmed:true},{zones:["Body"],distance:12});
      s.v4Campaign={version:1,legacyRegions:[],receipts:{ohio:{version:1,
        contracts:[...opening,...missingLamb.filter(j=>j.id!==mission)].map(j=>j.id),trophies:["ohio.copper-king"]}}};
      const buck=w.regions[7].Whitetail[0];
      buck.born=-63;
      Object.assign(buck.trip,{site:4,wait:24,dir:1,lane:.59,stop:0,start:w.seconds-buck.trip.span/buck.trip.speed});
      if(mission==="ohio.mud-print"){
        Object.assign(buck.trip,{site:1,lane:.18,stop:3,start:w.seconds-(buck.trip.span-1)/buck.trip.speed});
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

    else:
        expect(page.locator("#inspection")).to_contain_text("2 / 2 cameras",timeout=90000)
    page.wait_for_function("JSON.parse(localStorage['trophy.v2']).v4Campaign.receipts.ohio.contracts.length===16")
    expect(page.locator("dialog.talk")).to_contain_text(f"+{bonus} CR",timeout=90000)
    page.reload()
    tap("board7")
    expect(page.locator(".caseNotes")).to_contain_text("Start mission")
    assert state()["freeHunt"]["credits"]==before+bonus and not state()["freeHunt"]["harvests"]
    assert state()["v4Campaign"]["receipts"]["ohio"]["trophies"]==["ohio.copper-king"]
    assert not errors,errors
    print(mission,"offline field observation, one bonus and Scragg gate passed")
    browser.close()
