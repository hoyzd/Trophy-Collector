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
    const center=which==="shed"?new T.Vector3(.6,.22,-8.8):
      herd.find(a=>a.target).root.localToWorld(herd.find(a=>a.target).torso.position.clone());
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
    trophy_data = "JSON.parse(localStorage['trophy.v2']).freeHunt.story[6].trophies"
    trophies = page.evaluate(trophy_data)
    assert len(trophies) == 2
    assert [r["reward"] for r in trophies] == [320, 440]
    assert [r["bodyVersion"] for r in trophies] == ["buck-1", "mule-1"]
    assert all(r["impacts"][0]["path"] for r in trophies)

    page.reload()
    assert page.evaluate(trophy_data) == trophies
    assert not errors, errors
    print("Switchback crossing, harvest, rewards and save reload passed")
    browser.close()
