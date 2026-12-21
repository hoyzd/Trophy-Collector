"""Real Free Hunt route in a disposable Chromium profile. Serve the repository root."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(os.getenv("OHIO_SHOTS","/tmp/ohio-review"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda e:(errors.append(str(e)),print(e)))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.on("dialog",lambda d:(errors.append(d.message),print(d.message),d.dismiss()))
    page.set_default_timeout(60000)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("navigator.serviceWorker.ready")
    # Use the approved six-year-old at the start of a broadside stop.
    seed=page.evaluate("""async ([offset,wind,flight,tagged])=>{
      const {fresh,restore,regions}=await import('./src/game.js');
      const {habitat}=await import('./src/population.js');
      const {genome}=await import('./src/dna.js');
      const s=fresh(),w=habitat(s.freeHunt,7,regions[7],(wind?"5":"7").repeat(32));
      const buck=w.regions[7].Whitetail[0];
      buck.seed="ccccccccccccccccccccccccccccccaf";
      buck.dna=genome(buck.seed);buck.born=-63;buck.nutrition=.98;
      Object.assign(buck.trip,{wait:24,dir:1,lane:.18,stop:offset,start:w.seconds-(buck.trip.span+offset)/buck.trip.speed});
      if(flight){
        // Resume a saved chest wound. Keep the actual renderer, injury
        // integration, camera transfer, settlement and wallet code in play.
        const {flush}=await import('./src/farm.js');
        const {recordInjury}=await import('./src/impact.js');
        const {express}=await import('./src/population.js');
        const hit={zone:"Lungs",point:[.1,0,0],contact:[-.3,.7,0],direction:[0,0,1],path:[]};
        flush(buck,w.seconds,3.5);
        const actor={record:buck,genes:express(w,regions[7][0],buck),target:true};
        if(tagged){
          const {study}=await import('./src/v4HerdManagement.js');
          const {preflightTags}=await import('./src/ohioTags.js');
          study(buck,9,{age:[4,8],stage:"Hard",rack:[130,180]});
          actor.ticket=preflightTags(s.freeHunt,[actor]).tickets.get(actor);
        }
        recordInjury({...actor,
          hp:36,bleed:10,limp:.12,impacts:[hit],lastDistance:42},w.seconds);
      }
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
      return buck.seed;
    }""",[.34 if os.getenv("TEST_WOUND") else 0,bool(os.getenv("TEST_WIND")),bool(os.getenv("TEST_FLIGHT")),bool(os.getenv("TEST_TAG_FLIGHT"))])
    def tap(q):
        page.tap(q)
    def save():
        return page.evaluate("JSON.parse(localStorage['trophy.v2'])")["freeHunt"]
    def shot(name):
        page.screenshot(path=out/(name+".png"),animations="disabled")
        assert not errors,errors
    page.reload()
    tap("[data-action=page9]")
    tap("[data-action=farm]")
    tap("[data-gear=camera]")
    if os.getenv("TEST_WIND"):
        assert page.get_attribute(".farmActions svg","aria-label")=="ahead"
        shot("wind-map")
    assert save()["wildlife"]["farm"]["plots"][0]["log"]
    archive=save()["wildlife"]["farm"]["cameraHistory"]
    assert seed in archive and archive[seed]["visits"][0]["ageMonths"]==72
    page.locator(".cameraHistory summary").tap()
    page.select_option("[data-history]",seed)
    assert "Age 6 yr" in page.inner_text(".cameraHistoryRows")
    if not (os.getenv("TEST_FLIGHT") or os.getenv("TEST_WIND") or os.getenv("TEST_WOUND")):
        tap('[data-watch="'+seed+'"]')
        assert save()["wildlife"]["farm"]["watch"]==seed
        assert "Latest · Crop field" in page.inner_text(".watchTrail")
        shot("watch")
        page.reload()
        tap("[data-action=page9]")
        tap("[data-action=farm]")
        tap(".watchTrail [data-route='0']")
    tap(".depart")
    page.wait_for_function('document.querySelector("#ammo").textContent')
    if os.getenv("TEST_FLIGHT"):
        credits=save()["credits"]
        def frames(n):
            page.evaluate("async n=>{while(n--)await new Promise(requestAnimationFrame)}",n)
        frames(13)
        shot("burst")
        tap("#farmButton")
        tap('[data-place="1"]')
        tap(".depart")
        page.wait_for_selector(".transfer",state="detached")
        assert save()["wildlife"]["farm"]["site"]==1 and not save()["harvests"]
        page.wait_for_selector("#receipt:not([hidden])",timeout=90000)
        shot("away")
        tap("#farmButton")
        tap('[data-place="0"]')
        tap(".depart")
        page.wait_for_selector(".transfer",state="detached")
        frames(24)
        shot("settled")
        tap("#pause")
        tap("#quit")
        page.wait_for_selector("#farmPlan")
        page.reload()
        account=save()
        report,=account["harvests"]
        assert report["site"]==0 and report["genes"]["seed"]==seed
        if os.getenv("TEST_TAG_FLIGHT"):
            assert report["tag"]==dict(version=1,kind="trophy",year=1,identity=seed)
        else:
            assert "tag" not in report
        assert account["credits"]==credits+report["reward"]
        assert all(a["seed"]!=seed for a in account["wildlife"]["regions"]["7"]["Whitetail"])
        assert not errors,errors
        print("Saved wound, off-camera recovery, single award, return and reload passed")
        browser.close()
        raise SystemExit
    if os.getenv("TEST_WIND"):
        assert page.get_attribute(".hud small svg","aria-label")=="ahead"
        page.wait_for_function('document.querySelector("#notice").textContent.includes("Downwind")')
        page.wait_for_function('document.querySelector("#notice").textContent.includes("spooked")')
        shot("flight")
        tap("#pause")
        tap("#quit")
        page.wait_for_selector("#farmPlan")
        buck=save()["wildlife"]["regions"]["7"]["Whitetail"][0]
        assert buck["memory"]["site"]==0 and buck["trip"]["speed"]>1
        assert not save()["harvests"] and not errors,errors
        print("Downwind alert, flight and memory passed")
        browser.close()
        raise SystemExit
    if os.getenv("TEST_WOUND"):
        tap("#binoculars")
        page.wait_for_selector("#inspection[aria-pressed=false]")
        tap("#binoculars")
        tap("#fire")
        page.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.wildlife.regions[7].Whitetail[0].injury",timeout=15000)
        def injured():
            return save()["wildlife"]["regions"]["7"]["Whitetail"][0]["injury"]
        first=injured()
        assert "pendingTag" not in first
        assert first["genes"]["seed"]==seed and first["genes"]["score"]==172
        assert first["impacts"][0]["zone"] in ["Body","Abdomen"]
        tap("#pause")
        tap("#quit")
        page.wait_for_selector("#farmPlan")
        assert save()["wildlife"]["farm"]["site"]==0,save()["wildlife"]["farm"]["site"]
        page.reload()
        tap("[data-action=page9]")
        tap("[data-action=farm]")
        assert save()["wildlife"]["farm"]["site"]==0,save()["wildlife"]["farm"]["site"]
        assert "High pressure" in page.text_content(".parcel")
        tap(".depart")
        page.wait_for_function('document.querySelector("#ammo").textContent')
        assert injured()==first and not save()["harvests"]
        assert not errors,errors
        print("Nonfatal hit and re-entry passed",first["impacts"][0]["zone"])
        browser.close()
        raise SystemExit
    before=page.text_content("#ammo")
    tap("#fire")
    assert "Glass this deer" in page.text_content("#notice")
    assert before==page.text_content("#ammo") and not save()["harvests"]
    tap("#binoculars")
    page.wait_for_function('document.querySelector("#inspection").textContent.includes("cccccccc")')
    assert "Watched" in page.text_content("#inspection")
    page.wait_for_selector("#inspection[aria-pressed=false] em")
    assert "2 left" in page.text_content("#inspection"),page.text_content("#inspection")
    page.wait_for_function('document.querySelector("#inspection.fieldProfile")?.textContent.includes("Rack")')
    profile=page.inner_text("#inspection")
    assert "172 in" not in profile and "220.5 lbs" not in profile
    assert "Points" in profile and "Spread" in profile and "–" in profile
    assert page.locator("#inspection").evaluate("e=>e.getBoundingClientRect().right<innerWidth*.4")
    def unobstructed():
        assert page.locator("#inspection").evaluate("""e=>{
          const r=e.getBoundingClientRect();
          const zoom=document.querySelector("#power").getBoundingClientRect();
          const less=document.querySelector("#lessPower").getBoundingClientRect();
          const tag=e.querySelector("em");
          const label=e.querySelector("small");
          if(tag && (!label.offsetHeight || tag.offsetWidth<90 || tag.offsetHeight<10 ||
            [...e.children].some(row=>row.getBoundingClientRect().bottom>r.bottom+1)))return false;
          return zoom.left>innerWidth*.75 && less.top>zoom.bottom && r.right<innerWidth*.4 && r.bottom<=document.querySelector("#stick").getBoundingClientRect().top &&
            r.top>document.querySelector(".hud").getBoundingClientRect().bottom;
        }""")
    unobstructed()
    shot("optics")
    page.wait_for_selector("#inspection[aria-pressed=false]")
    tap("#inspection")
    assert "Pinned" in page.text_content("#inspection")
    assert "left" not in page.text_content("#inspection")
    tap("#inspection")
    assert page.get_attribute("#inspection","aria-pressed")=="false"
    page.set_viewport_size({"width":568,"height":320})
    shot("compact")
    assert page.locator("#inspection .fieldRarity").is_visible()
    unobstructed()
    page.set_viewport_size({"width":844,"height":390})
    tap("#binoculars")
    tap("#scope")
    page.wait_for_timeout(600)
    shot("scope")
    tap("#fire")
    page.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.harvests.length===1")
    a=save()
    record=a["harvests"][0]
    print("Shot",record["zones"],record["reward"],record["genes"]["score"])
    assert "watch" not in a["wildlife"]["farm"] and record["cameraSites"]==[0]
    assert a["field"]["survey"]&1
    assert record["genes"]["seed"]==seed and record["c"]==7 and record["site"]==0
    assert record["tag"]==dict(version=1,kind="trophy",year=1,identity=seed)
    assert record["genes"]["score"]==172 and record["genes"]["metrics"]["spread"]==56.4
    assert record["impacts"][0]["path"] and a["credits"]==record["reward"]>0
    assert record["impacts"][0]["shotPose"]["rig"]=="buck-1"
    assert record["impacts"][0]["shotPose"]["range"]>0
    assert all(r["seed"]!=seed for r in a["wildlife"]["regions"]["7"]["Whitetail"])
    page.wait_for_timeout(1400)
    shot("down")
    tap("#pause")
    tap("#review")
    page.wait_for_selector("dialog canvas")
    if a["xp"]>=125:
        page.wait_for_selector(".reward-celebration[open]")
        assert page.locator(".reward-celebration").get_attribute("aria-label")=="Rank up"
        assert page.locator(".reward-celebration h2").inner_text().casefold()=="rank up!"
        tap(".reward-celebration button")
    page.wait_for_function("(v)=>document.querySelector('.earnings').textContent.includes('+'+v.toLocaleString('en-US')+' XP')",arg=record["xp"])
    # Ohio gross antler scores are measured in inches, not generic game points.
    badge=page.locator(".seal strong")
    expected=str(record["genes"]["score"])+" in"
    assert badge.is_visible()
    assert badge.text_content().strip()==expected, (badge.text_content(), badge.inner_text(), expected)
    assert badge.inner_text().strip().casefold()==expected.casefold(), badge.inner_text()
    assert "XP" in page.inner_text(".earnings")
    assert page.locator(".harvest-info .facts").is_visible()
    assert page.locator(".harvest-footer .earnings").is_visible()
    assert page.locator(".harvest-shot").is_visible()
    assert "Frontier Scout" in page.inner_text(".facts")
    shot("harvest")
    tap("[data-cmd=exit]")
    tap("#review")
    page.wait_for_selector("dialog canvas")
    assert not page.locator(".reward-celebration[open]").count()
    assert not page.locator(".fresh-trophy").count()
    tap("[data-cmd=exit]")
    tap("#quit")
    tap("[data-action=inspectf0]")
    page.wait_for_selector("dialog canvas")
    facts=page.inner_text("dialog .facts")
    assert "Crop field" in facts
    assert "20.3 in" in facts and "172 in" in facts
    assert "220.5 lbs" in facts and "30.1 in" in facts
    shot("inspect")
    tap("[data-cmd=impact]")
    assert "Recorded pose" in page.inner_text(".details")
    assert "Contact 1/" in page.inner_text(".details")
    assert page.locator("dialog canvas").get_attribute("data-xray")=="active"
    assert int(page.locator("dialog canvas").get_attribute("data-xray-bones"))>=35
    page.set_viewport_size({"width":568,"height":320})
    assert page.locator(".harvest-footer").is_visible()
    assert page.locator("dialog").evaluate("(d)=>d.scrollWidth<=d.clientWidth+2")
    page.set_viewport_size({"width":844,"height":390})
    tap("[data-cmd=fit]")
    assert "Recorded pose" not in page.inner_text(".details")
    assert page.locator("dialog canvas").get_attribute("data-xray")=="normal"
    tap("[data-cmd=impact]")
    shot("impact")
    assert record["bodyVersion"]=="buck-1" and record["phenotype"]["packed"]["version"]==1
    tap(".certify")
    page.wait_for_selector(".register div:nth-child(2)")
    assert "recovered geometry" in page.text_content(".scorePaper"),page.text_content(".scorePaper")
    shot("ceremony")
    tap("[data-skip]")
    assert "172 in" in page.text_content(".scorePaper strong")
    shot("certificate")
    page.set_viewport_size({"width":568,"height":320})
    shot("certificate-compact")
    page.set_viewport_size({"width":844,"height":390})
    tap("[data-skip]")
    assert page.inner_text("[data-skip]").lower()=="skip"
    tap("[data-return]")
    tap("[data-cmd=measure]")
    assert "Spread 22.2 in" in page.inner_text("dialog .details")
    details=page.inner_text("dialog .details")
    assert "Left beam" in details and "Right beam" in details and details.count("Base girth")==2,details
    shot("measured")
    tap(".segments button:first-child")
    assert page.locator(".segments button").first.get_attribute("aria-pressed")=="true"
    assert " in" in page.locator(".segments button").first.inner_text()
    assert page.locator(".segments button").count()==len(record["genes"]["metrics"]["segments"])
    tap("[data-cmd=exit]")
    page.context.set_offline(True)
    page.reload()
    tap("[data-action=page9]")
    tap("[data-action=farm]")
    assert save()["harvests"]==[record]
    assert not errors,errors
    print("Ohio harvest, model, impact, measurement and offline reload passed")
    browser.close()
