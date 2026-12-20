"""Verify region navigation, advisory loadouts and preserved saves in Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(os.getenv("ATLAS_SHOTS", "/tmp/trophy-atlas"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1366, "height": 768}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: (errors.append(d.message), d.dismiss()))
    page.set_default_timeout(22000)
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3092/"))
    page.wait_for_function("navigator.serviceWorker.controller!==null")
    saved = page.evaluate("""async()=>{
      const {fresh}=await import("./src/game.js");
      const s=fresh();
      s.credits=7727;
      s.freeHunt.credits=3091;
      s.freeHunt.stock.optics=1;
      s.freeHunt.stock.scope1=1;
      s.freeHunt.stock.scope2=1;
      s.freeHunt.mounts={"0":"scope1"};
      localStorage["trophy.v2"]=JSON.stringify(s);
      return s;
    }""")
    page.reload()

    def action(name, pos=0):
        page.locator(f'[data-action="{name}"]').nth(pos).tap()

    def screenshot(name):
        page.screenshot(path=out / (name+".png"), animations="disabled")
        assert not errors, errors

    def title(text):
        expect(page.locator(".atlasBrief h2")).to_contain_text(text)

    screenshot("camp-desktop")
    action("atlasContinue")
    title("Impala")
    expect(page.locator(".atlasWallet")).to_contain_text("7,727 CR")
    screenshot("serengeti-desktop")
    action("atlasActivity1")
    title("First sign")
    expect(page.locator(".atlasBrief")).to_contain_text("Binoculars")
    expect(page.locator(".atlasWallet")).to_contain_text("3,091 CR")
    action("atlasActivity3")
    title("The lookout")
    expect(page.locator(".atlasBrief")).to_contain_text("225 CR")
    action("atlasGearpower")
    expect(page.locator(".atlasGearDetail")).to_contain_text("supplied")
    action("atlasActivity5")
    expect(page.locator(".atlasBrief")).to_contain_text("Plains sampler")
    action("page13")
    expect(page.locator(".atlasDestination")).to_have_count(8)
    screenshot("regions-desktop")

    # Preview every destination via the shared directory and return.
    for region in [7, 6, 0, 1, 2, 3, 4, 5]:
        action("atlasRegion"+str(region))
        expect(page.locator(".regionalAtlas")).to_have_attribute("data-region", str(region))
        expect(page.locator('[data-action="atlasActivity2"]')).to_be_visible()
        if 0 < region < 6:
            expect(page.locator(".atlasGate")).to_contain_text("campaign finale")
            expect(page.locator(".atlasLaunch")).to_be_disabled()
            action("atlasActivity2")
            expect(page.locator(".atlasLaunch")).to_be_enabled()
        action("atlasActivity2")
        action("atlasGo")
        expect(page.locator("#region")).to_have_value(str(region))
        action("page12")
        action("page13")
    page.reload()
    action("atlasContinue")
    expect(page.locator(".regionalAtlas")).to_have_attribute("data-region", "5")
    action("atlasNext")
    expect(page.locator(".regionalAtlas")).to_have_attribute("data-region", "7")
    action("atlasPrev")
    expect(page.locator(".regionalAtlas")).to_have_attribute("data-region", "5")

    page.set_viewport_size({"width":844,"height":390})
    action("atlasNext")
    action("atlasActivity2")
    expect(page.locator("[data-action=atlasGearscope].good")).to_contain_text("9×")
    expect(page.locator(".atlasLaunch")).to_be_enabled()
    screenshot("ohio-landscape")
    action("atlasGearscope")
    action("atlasGearShop")
    expect(page.locator("#category")).to_have_value("scope")
    expect(page.locator(".page6")).to_contain_text("Ridge variable scope")
    action("page12")
    action("page14")
    expect(page.locator(".atlasExpedition")).to_contain_text("Sealed regional legend")
    expect(page.locator('[data-action="atlasGhost"]')).to_have_count(0)
    action("atlasContinue")
    action("atlasActivity2")
    action("atlasGo")
    expect(page.locator("#farmPlan")).to_be_visible()
    expect(page.locator(".kit[aria-label=scope]")).to_have_value("scope1")

    action("page12")
    page.set_viewport_size({"width":568,"height":320})
    assert page.locator(".regionalAtlas").evaluate("e=>e.scrollWidth<=e.clientWidth")
    screenshot("ohio-compact")
    page.set_viewport_size({"width":375,"height":812})
    action("atlasActivity2")
    page.locator(".atlasScreen").evaluate("e=>e.scrollTop=0")
    screenshot("ohio-portrait")
    assert page.locator(".regionalAtlas").evaluate("e=>e.scrollWidth<=e.clientWidth")
    assert page.evaluate("""s=>{
      const a=JSON.parse(localStorage["trophy.v2"]);
      return a.credits===s.credits&&a.freeHunt.credits===s.freeHunt.credits&&
        a.freeHunt.mounts[0]===s.freeHunt.mounts[0]&&a.next===s.next&&a.reports.length===s.reports.length&&
        JSON.stringify(a.freeHunt.stock)===JSON.stringify(s.freeHunt.stock);
    }""",saved)

    # A separate local save fixture reaches a legitimately unlocked late chapter.
    page.evaluate("""async()=>{
      const {fresh}=await import("./src/game.js");
      const s=fresh();s.next=22;s.xp=400;
      s.reports=Array.from({length:22},(_,n)=>({n,zones:["Lungs"],reward:300}));
      localStorage["trophy.v2"]=JSON.stringify(s);
      localStorage["trophy.lastRegion"]="2";
    }""")
    page.reload()
    page.set_viewport_size({"width":844,"height":390})
    action("atlasContinue")
    title("Hunt 1")
    expect(page.locator(".gearTile.low")).to_contain_text("Power")
    action("atlasGearpower")
    action("atlasGearCompare1")
    expect(page.locator(".page2 .shop h3")).to_contain_text("Savanna Hunter")
    expect(page.locator(".page2 > small")).to_contain_text("Campaign")
    action("page12")
    expect(page.locator(".atlasLaunch")).to_be_enabled()
    action("atlasGo")
    expect(page.locator("#ammo")).not_to_be_empty(timeout=45000)
    assert not errors, errors
    print("All eight destinations, locked classic preview, mission selection, optional gear and real launch passed.")
    browser.close()
