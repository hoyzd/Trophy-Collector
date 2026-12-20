"""Run with a local static server on port 3000, Chromium and Python Playwright."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium',
        args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':844,'height':390},
        has_touch=True, is_mobile=True, device_scale_factor=.5, service_workers="block")
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    # Hold the camera on a moving rig through the normal raycast and damage path.
    # Fixed pixel offsets were calibrated against the earlier primitive models.
    def camera(route):
        response=route.fetch()
        js=response.text().replace("  function aim() {", """  function aim() {
        const actor=herd.find(a=>a.target);
        if(actor && window.follow){
          const v=actor.meshes?actor.root.localToWorld(actor.torso.position.clone()):actor.torso.getWorldPosition(new T.Vector3());
          v.sub(camera.position);
          camera.rotation.set(Math.atan2(v.y,Math.hypot(v.x,v.z)), Math.atan2(-v.x,-v.z),0);
          camera.updateMatrixWorld();
          return;
        }""")
        route.fulfill(response=response,body=js)
    page.route("**/src/hunt.js",camera)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3000/'))
    page.set_viewport_size({"width":390,"height":844})
    tap_selector = ".routes [data-action=campShop]"
    page.locator(tap_selector).tap()
    assert page.locator("main").evaluate("e=>e.scrollWidth <= e.clientWidth")
    page.locator("nav [data-action=page8]").tap()
    page.set_viewport_size({"width":844,"height":390})
    def tap(selector):
        page.locator(selector).tap()
    tap('.routes [data-action=page0]')
    # Hold the first impala's size constant for this fixed screen-space aim.
    page.evaluate('''()=>{
      const random=crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues=a=>{
        if(a instanceof Uint32Array && a.length===4){
          crypto.getRandomValues=random;
          return a.fill(4);
        }
        return random(a);
      };
    }''')
    tap('.start')
    page.evaluate("window.follow=true")
    page.wait_for_selector("#ammo:not(:empty)")
    page.wait_for_timeout(120)
    tap("#binoculars")
    page.wait_for_function("document.querySelector('#inspection').textContent.includes('Impala')")
    output=os.getenv("OHIO_SHOTS","/tmp")
    os.makedirs(output,exist_ok=True)
    page.screenshot(path=os.path.join(output,"impala-scan.png"))
    tap("#binoculars")
    tap('#fire')
    print("Opening shot",page.evaluate("document.querySelector('#notice')?.innerText"))
    page.wait_for_selector('.summary')
    assert "Hunt complete" in page.text_content(".summary h2"),page.inner_text(".summary")
    page.wait_for_selector("dialog canvas")
    assert "XP" in page.inner_text(".earnings")
    assert "Frontier Scout" in page.inner_text(".facts")
    tap('[data-cmd=exit]')
    assert 'Hunt complete' in page.get_by_role('heading',name='Hunt complete').text_content()
    page.reload()
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).next") == 1
    print('Hunt and save passed')
    page.evaluate("""async()=>{
        const {fresh,settle,hunts}=await import('./src/game.js')
        let state=fresh()
        for(let h of hunts.slice(0,10))settle(state,h,Array(h.count).fill(['Lungs']))
        state.version=1; delete state.stock;
        localStorage.removeItem("trophy.v2");
        localStorage["trophy.v1"]=JSON.stringify(state)
    }""")
    page.reload()
    page.wait_for_selector(".routes")
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).next") == 10
    tap(".routes [data-action=campShop]")
    tap("[data-action=walletCampaign]")
    tap("[data-action=supply1]")
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).stock.clip") == 1
    tap("nav [data-action=page8]")
    tap('.routes [data-action=campArsenal]')
    tap('[data-action=walletCampaign]')
    tap('[data-action=upgrade0]')
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).gear[0][0]") == 1
    tap('nav [data-action=page0]')
    tap('.start')
    page.wait_for_selector("#ammo:not(:empty)")
    assert 'King of Embers' in page.locator('.hud').text_content()
    tap('#scope')
    assert page.locator('.scoped').count()==1
    stick = page.locator('#stick').bounding_box()
    cdp = page.context.new_cdp_session(page)
    def touch(kind, points):
        cdp.send('Input.dispatchTouchEvent', {'type':kind,'touchPoints':points})
    touch('touchStart',[dict(x=stick['x']+stick['width']*.8,y=stick['y']+stick['height']/2)])
    assert page.locator('#stick i').evaluate('e=>e.style.transform') != ''
    touch('touchEnd',[])
    tap('#fire')
    tap('#reload')
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).stock.clip") == 0
    assert page.evaluate("JSON.parse(localStorage['trophy.v1']).version") == 1
    tap('#pause')
    assert page.locator('#pausePanel').is_visible()
    tap('#quit')
    print('Purchase, boss launch, scope, touch stick and pause passed')
    # Give a test profile a fully upgraded rifle to exercise a legendary kill.
    page.evaluate("""()=>{
      const state=JSON.parse(localStorage['trophy.v2'])
      state.gun=4
      state.gear[4]=[3,3,3,1]
      localStorage['trophy.v2']=JSON.stringify(state)
    }""")
    page.reload()
    tap('.routes [data-action=page0]')
    tap('.start')
    page.evaluate("window.follow=true")
    page.wait_for_selector("#ammo:not(:empty)")
    page.wait_for_timeout(120)
    tap('#fire')
    page.wait_for_selector('.summary')
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).next") == 11
    print('Legendary completion passed')
    tap("[data-cmd=exit]")
    tap("[data-action=classic0]")
    assert page.locator(".plaque").count()==5 and "King of Embers" in page.text_content(".caseNotes")
    assert "0/5" in page.text_content(".boardTop") and "?" in page.text_content(".crown")
    tap("[data-action=board0]")
    assert page.locator(".plaque.won").count()==0
    saved=page.context.storage_state()
    page=browser.new_page(storage_state=saved)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.wait_for_function("!!navigator.serviceWorker.controller")
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector('h1')
    assert not errors, errors
    assert page.evaluate("JSON.parse(localStorage['trophy.v2']).next")==11
    print('Offline reload passed')
    browser.close()
