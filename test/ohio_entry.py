"""Run against a local game server. Time real rig builds during entry and a month change."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: (errors.append(d.message), d.dismiss()))
    # Only instrument the test context. Count work by animation frame, excluding GPU time.
    page.add_init_script("""window.builds=[]; window.frameNo=0;
      requestAnimationFrame(function tick(){frameNo++;requestAnimationFrame(tick)})""")
    fallback=bool(os.getenv("OHIO_NO_WORKER"))
    if fallback:
        page.add_init_script("window.Worker=undefined")
    early = bool(os.getenv("OHIO_EARLY_SHOT"))
    if early:
        page.add_init_script("""requestAnimationFrame(function fire(){
          if(window.builds?.length!==1)return requestAnimationFrame(fire);
          document.getElementById('fire').dispatchEvent(new PointerEvent('pointerdown'));
        })""")
    def profile(route):
        res = route.fetch()
        js = res.text().replace('const shape=builds[spec.name];',
            'const begin=performance.now();const shape=builds[spec.name];').replace(
            '    pose(0);','''    pose(0);
    window.builds.push({worker:!!surfaces,seed:g.seed,month:g.month,frame:frameNo,ms:performance.now()-begin});''')
        route.fulfill(response=res,body=js)
    page.route("**/src/buck/model.js",profile)
    page.goto("http://127.0.0.1:3000/")
    seeds = page.evaluate("""async()=>{
        const {fresh,restore,regions}=await import('./src/game.js');
        const {habitat}=await import('./src/population.js');
        const {genome}=await import('./src/dna.js');
        const s=fresh(), w=habitat(s.freeHunt,7,regions[7],"7".repeat(32));
        const bucks=w.regions[7].Whitetail.slice(0,3);
        w.seconds=299.2;
        const base=bucks[0].trip;
        for(const [i,a] of bucks.entries()){
          a.sex="Male";a.born=-63;
          a.seed=(i+1).toString(16).padStart(32,"0");a.dna=genome(a.seed);
          a.trip={...base,wait:24,lane:.18+i*.2,stop:0,start:w.seconds-base.span/base.speed};
        }
        localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
        return bucks.map(a=>a.seed);
    }""")
    page.reload()
    for selector in ("[data-action=page9]","[data-action=farm]",".depart"):
        page.tap(selector)
    if early:
        page.wait_for_function("builds.length>=3")
        page.tap("#pause")
        page.tap("#quit")
        page.wait_for_selector("#farmPlan")
        data=page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
        first=page.evaluate("builds[0].seed")
        for seed in seeds:
            if seed==first: continue
            deer=next(a for a in data["wildlife"]["regions"]["7"]["Whitetail"] if a["seed"]==seed)
            assert deer["memory"]["site"]==0 and "injury" not in deer
        assert all(r["genes"]["seed"]==first for r in data["harvests"])
        assert not errors, errors
        print("Pending deer heard the shot and could not be hit")
        browser.close()
        raise SystemExit
    page.wait_for_function("builds.filter(b=>b.month===10).length>=3",timeout=30000)
    entries = page.evaluate("builds")
    assert all(b["worker"]!=fallback for b in entries),entries
    assert not errors, errors
    for month in (9,10):
        rows = [b for b in entries if b["month"]==month]
        assert sorted(b["seed"] for b in rows)==seeds, rows
        frames = {b["frame"] for b in rows}
        peak = max(sum(b["ms"] for b in rows if b["frame"]==f) for f in frames)
        print("Month",month,"frames",len(frames),"peak construction ms",round(peak,1))
        assert len(frames)==3
    browser.close()
