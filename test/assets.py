"""Local Phase 4 smoke test. Serve the repository root on port 3000."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv("GAME_URL", "http://127.0.0.1:3000/")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium",
                                args=["--enable-unsafe-swiftshader"])
    errors = []
    for offline in [True, False]:
        page = browser.new_page(viewport={"width":844,"height":390}, has_touch=True,
                                is_mobile=True, service_workers="allow" if offline else "block")
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        if offline:
            page.evaluate("navigator.serviceWorker.ready")
            page.context.set_offline(True)
            page.reload()
        else:
            page.route("**/src/assets/**", lambda route: route.abort())
            assert page.evaluate("""async () => {
                const {loadOhio} = await import('./src/assets.js');
                return Object.keys(await loadOhio()).length;
            }""") == 0
            page.unroute("**/src/assets/**")

        assert page.evaluate("""async () => {
            const {loadOhio}=await import('./src/assets.js');
            const a=await loadOhio(), b=await loadOhio();
            const T=await import('./vendor/three.module.min.js');
            const {ohioWorld}=await import('./src/ohioWorld.js');
            const {habitat}=await import('./src/population.js');
            const {regions,fresh}=await import('./src/game.js');
            const w=habitat(fresh().freeHunt,7,regions[7],'b'.repeat(32));
            const old=ohioWorld(new T.Scene(),w), current=ohioWorld(new T.Scene(),w,a);
            const ray=new T.Raycaster();
            ray.ray.origin.y=1.46;
            for(let i=0;i<4;i++){
                w.farm.site=i;
                old.switchTo(i);
                current.switchTo(i);
                for(let j=0;j<720;j++){
                    const angle=j*Math.PI/360;
                    ray.ray.direction.set(Math.sin(angle),0,-Math.cos(angle));
                    for(const distance of [15,30,70])
                        if(old.blocked(ray,distance)!==current.blocked(ray,distance))
                            throw Error('Changed blocker at '+[i,j,distance]);
                }
            }
            return Object.keys(a).length===8 && Object.keys(a).every(k=>a[k]===b[k]);
        }""")
        page.tap(".routes [data-action=page2]")
        page.wait_for_selector("#preview[data-asset=rifle]")
        if os.getenv("ARMORY_SHOT"):
            page.screenshot(path=os.environ["ARMORY_SHOT"])
        page.tap("[data-action=next]")
        page.wait_for_selector("#preview:not([data-asset]) canvas")
        page.tap("[data-action=prev]")
        page.wait_for_selector("#preview[data-asset=rifle]")
        page.context.close()
        print("Offline" if offline else "Retry", "assets, blocker parity and preview passed")
    browser.close()
    assert not errors, errors
