"""Exercise the field book and the isolated legendary encounter on a disposable origin."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os

out=Path(os.getenv("OHIO_SHOTS","/tmp/white-ghost"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True)
    page.set_default_timeout(45000)
    errors=[]
    page.on("pageerror",lambda e:(errors.append(str(e)),print(e)))
    page.on("dialog",lambda d:(print(d.message),errors.append(d.message),d.dismiss()))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3091/"))
    page.evaluate('navigator.serviceWorker.ready')
    tap=page.tap
    def account():
        return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    def book():
        tap(".routes [data-action=page9]")
        tap(".fieldLink")
    def shot(key):
        page.screenshot(path=out/(key+".png"),animations="disabled")
        assert not errors,errors
    book()
    assert not page.locator("[data-action=license]").count() and "White Ghost" not in page.inner_text("main")
    assert page.locator(".assignment").count()==23
    shot("new")
    page.set_viewport_size({"width":390,"height":844})
    shot("portrait")
    assert page.evaluate("document.querySelector('section').scrollWidth<=innerWidth")
    page.set_viewport_size({"width":844,"height":390})
    tap("[data-action=group2]")
    assert page.locator(".assignment").count()>=7
    # Restore a returning player's earlier long-range harvest.
    page.evaluate("""async()=>{
      const {fresh,regions}=await import('./src/game.js');
      const {habitat,express}=await import('./src/population.js');
      const {plan,deploy,harvest}=await import('./src/free.js');
      const s=fresh(),a=s.freeHunt,w=habitat(a,7,regions[7],"7".repeat(32));
      const h=plan(s,"ohio",[],0);deploy(a,h);
      const record=w.regions[7].Whitetail[0],spec=h.species[0];
      record.born=-63;
      harvest(a,h,{record,spec,genes:express(w,spec,record),zones:["Lungs"]},97);
      const {beginCase,cases,evidence,investigate,collectCase}=await import('./src/story.js');
      for(const [slot,e] of cases(7).entries()){
        beginCase(a,7);evidence(a,7,slot,e.site);investigate(a,7,e.answer);
        if(slot<4)collectCase(a,{c:7,regional:true,slot,confirmed:true,gun:a.gun},{zones:["Body"],distance:24});
      }
      localStorage['trophy.v2']=JSON.stringify(s);
    }""")
    page.reload()
    book()
    tap("[data-action=license]")
    assert account()["field"]["white"]
    tap("[data-action=scout1]")
    assert account()["wildlife"]["farm"]["site"]==1
    # Previously scouted creek and corridor. The normal scan is tested in ohio.py.
    page.evaluate("""async()=>{
      const {survey}=await import('./src/series.js');
      const s=JSON.parse(localStorage['trophy.v2']);
      survey(s.freeHunt,1);survey(s.freeHunt,3);
      localStorage['trophy.v2']=JSON.stringify(s);
    }""")
    page.reload()
    book()
    before=account()
    tap("[data-action=pursuit]")
    page.wait_for_function('document.querySelector("#ammo")?.textContent')
    tap("#fire")
    assert "Identify" in page.text_content("#notice")
    assert not page.is_visible("#farmButton")
    tap("#binoculars")
    page.wait_for_function('document.querySelector("#inspection").textContent.includes("Confirmed")',timeout=80000)
    shot("identified")
    tap("#binoculars")
    tap("#scope")
    page.wait_for_timeout(1700)
    shot("scope")
    tap("#fire")
    page.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.harvests.length===2",timeout=10000)
    after=account()
    assert after["wildlife"]==before["wildlife"]
    assert after["credits"]==before["credits"]+2000 and after["xp"]==before["xp"]+300
    assert after["harvests"][1]["genes"]["score"]==245
    tap("#receipt")
    page.wait_for_selector("dialog canvas")
    assert "Frost Birch" in page.text_content("dialog .line")
    assert page.locator(".earnings span").all_text_contents()==["+2,000 CR","+300 XP"]
    assert page.eval_on_selector(".earnings","e=>e.scrollWidth<=e.clientWidth")
    shot("trophy")
    tap("[data-cmd=exit]")
    page.wait_for_selector(".ghostActions")
    tap(".ghostActions [data-action=page2]")
    page.wait_for_selector('#preview[data-asset=rifle]')
    shot("frost")
    tap("[data-action=finish]")
    assert not account()["field"]["frost"]
    page.context.set_offline(True)
    page.reload()
    book()
    assert not page.locator("[data-action=pursuit]").count()
    tap(".ghostActions [data-action=inspectf1]")
    page.wait_for_selector('dialog canvas')
    assert "White Ghost" in page.text_content("dialog h2")
    assert not errors,errors
    print("Field book, permit, survey link, identification, reward, finish and offline trophy passed")
    b.close()
