"""Exercise the Trophy Board, binocular ray, crossing lock and saves in Chromium."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True, device_scale_factor=.5, service_workers="block")
    page.set_default_timeout(45000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("dialog", lambda dialog: (errors.append(dialog.message), dialog.dismiss()))
    # Supply repeatable camera angles while exercising the real raycasts
    # and input handlers. Use the full renderer unless explicitly profiling logic.
    def instrument_hunt(route):
        response=route.fetch()
        js=response.text()
        if os.getenv("RESERVE_LOGIC_ONLY"):
            js=js.replace("renderer.render(scene, camera);","scene.updateMatrixWorld();camera.updateMatrixWorld();")
            js=js.replace("renderer.render(hands, eye);","")
        js=js.replace('  loop(last);', """ window.reserveAim=(which)=>{
    const actor=herd.find(a=>which==="answer"? !a.target:a.target);
    const locations={shed:[.6,.22,-8.8],mud:[-.72,.03,-16.1],tag:[-.85,.13,-9.63],fresh:[1.34,.13,-10.13]};
    const center=locations[which]?new T.Vector3(...locations[which]):
      actor.meshes?actor.root.localToWorld(actor.torso.position.clone()):actor.torso.getWorldPosition(new T.Vector3());
    center.sub(camera.position);
    yaw=Math.atan2(-center.x,-center.z);
    pitch=Math.atan2(center.y,Math.hypot(center.x,center.z));
  };
  loop(last);""")
        route.fulfill(response=response,body=js)
    page.route("**/src/hunt.js",instrument_hunt)
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3092/"))

    def tap(selector):
        page.locator(selector).dispatch_event("pointerdown" if selector in ["#binoculars", "#scope", "#fire"] else "click", {})

    def action(name):
        tap(f"[data-action={name}]")

    def glass():
        tap("#binoculars")

    def intro():
        action("casePlay")
        tap(".responses button:last-child")
        page.wait_for_selector("#field.regional canvas")

    def hunt():
        action("casePlay")
        page.wait_for_selector("#field.regional canvas")

    def wait_text(selector, text, timeout=45000):
        expect(page.locator(selector)).to_contain_text(text, timeout=timeout)

    assert not errors, errors
    tap("[data-action^=board]:visible")
    page.select_option("#boardRegion", "6")
    intro()
    assert page.locator("#fire").is_hidden()
    page.evaluate('reserveAim("buck")')
    glass()
    wait_text("#inspection", "fallen timber")
    glass()
    page.evaluate('reserveAim("shed")')
    glass()
    wait_text("#inspection", "Shed found")
    if os.getenv("RESERVE_SCREENSHOT"):
        page.screenshot(path=os.environ["RESERVE_SCREENSHOT"])
    print("Found the shed", flush=True)
    glass()
    page.evaluate('reserveAim("buck")')
    glass()
    page.wait_for_selector(".caseNotes")
    hunt()
    page.evaluate('reserveAim("buck")')
    glass()
    wait_text("#clock", "Confirmed")
    glass()
    tap("#scope")
    tap("#fire")
    page.wait_for_selector(".plaque.won")
    print("Thicket Prince shed and harvest passed", flush=True)
    page.locator("[data-action=plaque1]").first.dispatch_event("click")

    intro()
    page.evaluate('reserveAim("buck")')
    glass()
    page.wait_for_selector(".caseNotes")
    hunt()
    page.evaluate('reserveAim("buck")')
    glass()
    wait_text("#clock", "Crossing")
    print("The doe entered the crossing", flush=True)
    glass()
    tap("#fire")
    wait_text("#notice", "Doe crossing")
    assert page.locator("#ammo").inner_text().replace(" ", "") == "3/3"
    wait_text("#clock", "Confirmed", timeout=120000)
    tap("#scope")
    tap("#fire")
    expect(page.locator(".plaque.won")).to_have_count(2, timeout=45000)
    print("Switchback crossing and harvest passed", flush=True)

    def aim(which):
        page.evaluate("(which)=>reserveAim(which)",which)

    def confirm_harvest(total):
        hunt()
        aim("buck")
        glass()
        wait_text("#clock", "Confirmed")
        glass()
        tap("#scope")
        tap("#fire")
        expect(page.locator(".plaque.won")).to_have_count(total, timeout=45000)

    tap(".plaque[data-action=plaque2]")
    intro()
    aim("buck")
    glass()
    wait_text("#inspection", "answering bull on the left")
    aim("answer")
    wait_text("#inspection", "Answering bull noted")
    aim("buck")
    page.wait_for_selector(".caseNotes")
    confirm_harvest(3)
    print("Last Echo two-bull survey and harvest passed", flush=True)

    tap(".plaque[data-action=plaque3]")
    intro()
    aim("mud")
    glass()
    wait_text("#inspection", "Fresh tracks")
    aim("buck")
    page.wait_for_selector(".caseNotes")
    confirm_harvest(4)
    print("North Fork track survey and harvest passed", flush=True)

    tap(".plaque[data-action=plaque4]")
    intro()
    aim("tag")
    glass()
    wait_text("#inspection", "Tagged fragment found")
    aim("fresh")
    wait_text("#inspection", "Both fragments found")
    aim("buck")
    page.wait_for_selector(".caseNotes")
    confirm_harvest(5)
    print("Thunder Crown fragment survey and harvest passed", flush=True)
    expect(page.locator(".boardTop")).to_contain_text("5/5")
    trophy_data = "JSON.parse(localStorage['trophy.v2']).freeHunt.story[6].trophies"
    trophies = page.evaluate(trophy_data)
    assert len(trophies) == 5
    assert [r["reward"] for r in trophies] == [320, 440, 570, 760, 1200]
    assert [r["bodyVersion"] for r in trophies[:2]] == ["buck-1", "mule-1"]
    assert all(r["impacts"] for r in trophies)

    page.reload()
    assert page.evaluate(trophy_data) == trophies
    assert not errors, errors
    print("All five rewards and saved trophies survived reload")
    browser.close()
