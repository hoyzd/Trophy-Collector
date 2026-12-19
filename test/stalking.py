"""Stage two residents on a clear lane in a disposable Free Hunt browser.
The fixture fixes arrival, starting positions, maturity and test camera tracking.
The game handles the actual steering, escape, contacts and player controls."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    p=b.new_page(viewport={"width":844,"height":390},is_mobile=True,has_touch=True,
                 service_workers="block",device_scale_factor=.5)
    errors=[]
    p.on("pageerror",lambda e:(errors.append(str(e)),print(e)))
    p.set_default_timeout(80000)
    def fixture(route):
        body=route.fetch().text()
        body=body.replace("if (t < nextVisit || herd.length >= tuning.maxHerd) return;",
                          "if(herd.length>=2)return;")
        body=body.replace("const lead=h.leads?.shift();","const lead=herd.length?'Gazelle':'Lion';")
        body=body.replace("herd.push(a);","""
          a.genes.maturity=1;
          a.root.position.set(herd.length?3:-4,-.01,-12);
          a.root.rotation.y=0;a.dir=1;a.timer=15;a.mode='graze';
          herd.push(a);window.pair=herd;
        """)
        # Keep the lens trained on each moving animal. Actual occlusion,
        # binocular input, skin picking, observation and saves run as shipped.
        body=body.replace("function aim() {","""function aim() {
          if(window.clearLane){yaw=1;pitch=.28}
          if(glass && window.subject!==undefined && herd[window.subject]){
            const a=herd[window.subject],p=a.root.localToWorld(a.torso.position.clone());
            yaw=Math.atan2(-p.x,-p.z);
            pitch=Math.atan2(p.y-camera.position.y,-p.z);
          }""")
        route.fulfill(body=body,content_type="text/javascript")
    p.route("**/src/hunt.js",fixture)
    p.goto("http://127.0.0.1:3092/")
    tap=p.tap
    tap(".routes [data-action=page9]")
    tap("[data-action=region0]")
    tap("[data-action=deploy]")
    p.wait_for_function("window.pair?.[0]?.stalk?.prey===window.pair?.[1] && window.pair?.length===2")
    p.evaluate("window.subject=0")
    tap("#binoculars")
    p.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.field?.pursuit?.hunter")
    assert p.inner_text("#power")=="8×"
    tap("#power")
    assert p.inner_text("#power")=="2×"
    p.screenshot(path="/tmp/lion-approach.png")
    p.evaluate("window.subject=1")
    p.wait_for_function("JSON.parse(localStorage['trophy.v2']).freeHunt.field?.pursuit?.quarry")
    tap("#binoculars")
    assert p.evaluate("pair.map(a=>a.spec.name)")==["Lion","Gazelle"]
    p.wait_for_function("pair[0].stalk?.rush && pair[1].mode==='trot'")
    p.screenshot(path="/tmp/lion-break.png")
    assert p.evaluate("pair[0].root.position.x > -4")
    p.wait_for_function("!pair[0].stalk && pair[0].mode==='watch'")
    assert p.evaluate("pair[1].root.position.x>3")
    # Aim away from both subjects so this explicitly tests the sound
    # reaction, not a direct hit on the animal last in the binoculars.
    p.evaluate("window.clearLane=true")
    tap("#fire")
    assert p.is_hidden("#power")
    assert p.evaluate("pair[0].mode==='charge' && pair[1].mode==='flee'")
    tap("#pause")
    tap("#quit")
    p.wait_for_selector("#weapon")
    assert p.evaluate("""async()=>{
       const {restore,species}=await import('./src/game.js');
       const {series}=await import('./src/series.js');
       const state=restore(localStorage['trophy.v2']),a=state.freeHunt,notes=a.field.pursuit;
       if(series(state,species).balance!==2 || species[notes.hunter.id].name!=='Lion' ||
         species[notes.quarry.id].name!=='Gazelle')return false;
       return a.credits===0&&!a.harvests.length&&!a.xp;
    }""")
    assert not errors,errors
    print("Both sides earned 2 TC, gazelle escaped, gunshot took priority and wallet restored")
    b.close()
