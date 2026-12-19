"""Stage two residents on a clear lane in a disposable Free Hunt browser.
Only their arrival, starting positions and maturity are fixed in the fixture.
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
        route.fulfill(body=body,content_type="text/javascript")
    p.route("**/src/hunt.js",fixture)
    p.goto("http://127.0.0.1:3092/")
    tap=p.tap
    tap(".routes [data-action=page9]")
    tap("[data-action=region0]")
    tap("[data-action=deploy]")
    p.wait_for_function("window.pair?.[0]?.stalk?.prey===window.pair?.[1] && window.pair?.length===2")
    p.screenshot(path="/tmp/lion-approach.png")
    assert p.evaluate("pair.map(a=>a.spec.name)")==["Lion","Gazelle"]
    p.wait_for_function("pair[0].stalk?.rush && pair[1].mode==='trot'")
    p.screenshot(path="/tmp/lion-break.png")
    assert p.evaluate("pair[0].root.position.x > -4")
    p.wait_for_function("!pair[0].stalk && pair[0].mode==='watch'")
    assert p.evaluate("pair[1].root.position.x>3")
    tap("#fire")
    assert p.evaluate("pair[0].mode==='charge' && pair[1].mode==='flee'")
    tap("#pause")
    tap("#quit")
    p.wait_for_selector("#weapon")
    assert p.evaluate("""async()=>{
       const {restore}=await import('./src/game.js');
       const a=restore(localStorage['trophy.v2']).freeHunt;
       return a.credits===0&&!a.harvests.length&&!a.xp;
    }""")
    assert not errors,errors
    print("Lion approached, gazelle broke away, lion stopped, gunshot took priority and wallet restored")
    b.close()
