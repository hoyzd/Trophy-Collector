"""Disposable localhost profile. Seed legitimate reports, exercise inspection and field UI."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=1)
    errors=[]
    page.on("pageerror",lambda e: (errors.append(str(e)),print(e)))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    url=os.getenv("GAME_URL","http://127.0.0.1:3000/")
    page.goto(url)
    page.evaluate("navigator.serviceWorker.ready")
    page.evaluate("""async()=>{
      const {species,regions,fresh,settle,hunts,restore}=await import('./src/game.js');
      const {habitat,advance,collect}=await import('./src/population.js');
      const {genetics}=await import('./src/genetics.js');
      const s=fresh(),w=habitat(s.freeHunt,6,regions[6],"a".repeat(32));
      advance(w,120,species);
      collect(w,w.ground[0]);collect(w,w.ground[0]);
      settle(s,hunts[0],[{zones:['Lungs'],distance:13,genes:genetics(species[0],"a".repeat(32)),
        date:Date.now(),impacts:[{zone:"Lungs",path:[0,0],point:[.2,0,1],direction:[0,0,-1],contact:[.1,.87,.2]}]}]);
      const {plan,deploy,harvest}=await import('./src/free.js');
      const h=plan(s,"reserve",[],0);
      deploy(s.freeHunt,h);
      harvest(s.freeHunt,h,{spec:species[26],genes:genetics(species[26],"c".repeat(32)),zones:['Lungs']},12);
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""")
    page.reload()
    page.tap('.routes [data-action=page3]')
    assert '1 pairs' in page.inner_text("article")
    def open_item(key):
        page.tap('.card [data-action=inspect'+key+']')
        page.wait_for_selector('dialog canvas')
    open_item("f0")
    cdp=page.context.new_cdp_session(page)
    def touch(event,points):
        cdp.send("Input.dispatchTouchEvent",{"type":event,"touchPoints":points})
    def pixels():
        return page.locator("dialog canvas").screenshot()
    before=pixels()
    touch("touchStart",[dict(x=220,y=160),dict(x=300,y=160)])
    touch("touchMove",[dict(x=190,y=160),dict(x=350,y=160)])
    touch("touchEnd",[])
    assert before!=pixels()
    page.tap('[data-cmd=measure]')
    page.locator('.segments button').first.tap()
    page.tap('[data-cmd=fit]')
    page.fill('dialog input[maxlength]','Oak <b>Ridge</b>')
    page.tap('[data-cmd=name]')
    page.tap(".caption input")
    page.screenshot(path='/tmp/lodge.png')
    with page.expect_download() as dl:
        page.tap('[data-cmd=photo]')
    assert dl.value.path().stat().st_size>5000
    page.tap('[data-cmd=exit]')
    assert page.locator('.card [data-action=inspectf0]').inner_text()=='Oak <b>Ridge</b>'
    open_item("c0")
    page.tap('[data-cmd=impact]')
    assert page.evaluate("""()=>!!document.querySelector("dialog canvas").width""")
    page.screenshot(path='/tmp/hit.png')
    page.tap('[data-cmd=exit]')
    page.select_option('[data-filter=mode]','Shed')
    open_item("s1")
    page.screenshot(path='/tmp/shed.png')
    page.tap('[data-cmd=exit]')
    print('Lodge, filtering, measurements, naming, PNG, impact and shed inspection passed')
    page.tap('nav [data-action=page8]')
    page.tap('.routes [data-action=page9]')
    page.select_option('#region','6')
    page.tap('[data-action=deploy]')
    page.wait_for_selector('#field canvas')
    # Aim at the center of a real shed with the normal drag and 8x controls.
    dx,dy=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {crown}=await import('./src/anatomy.js');
      const {deer}=await import('./src/reserve.js');
      const w=JSON.parse(localStorage['trophy.v2']).freeHunt.wildlife;
      const item=w.ground.find(i=>Math.abs(i.x)<2);
      const mesh=crown(new T.Scene(),deer.find(s=>s.name===item.species),item.genes,false,item.side);
      mesh.scale.setScalar(.01);mesh.rotation.set(1.36,item.side*.4,0);
      const box=new T.Box3().setFromObject(mesh,true),v=box.getCenter(new T.Vector3());
      v.add(new T.Vector3(item.x,.105*Math.sin(.51*item.x)*Math.cos(.4*item.z)+.025-box.min.y-1.46,item.z));
      const f=43*.01745/document.querySelector('#field').clientHeight;
      return [Math.atan2(v.x,-v.z)/f,(-.039-Math.asin(v.y/v.length()))/f];
    }""")
    page.mouse.move(395,155)
    page.mouse.down()
    page.mouse.move(395+dx,155+dy)
    page.mouse.up()
    page.tap('#binoculars')
    page.wait_for_selector('#collect:not([hidden])')
    page.tap('#collect')
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt.wildlife.sheds.length")==3
    print("Collected a field shed through binoculars")
    page.tap('#pause')
    page.tap('#quit')
    page.wait_for_selector('#region')
    state=page.evaluate("localStorage['trophy.v2']")
    page.goto(url+'dev/?species=Moose&seed=review&motion=walk')
    page.wait_for_selector("section canvas")
    page.select_option('[name=motion]','collapse')
    page.select_option('[name=species]','Elk')
    assert page.evaluate("localStorage['trophy.v2']")==state
    assert not errors,errors
    print('Reserve and lab save isolation passed')
