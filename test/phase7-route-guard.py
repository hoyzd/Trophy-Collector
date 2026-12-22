"""Real mobile UI entry: incomplete expansion routes cannot escape the released atlas."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(os.getenv("PHASE7_ROUTE_SHOTS", "/tmp/trophy-phase7-route-guard"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser_path = os.getenv("PHASE7_CHROMIUM", p.chromium.executable_path if Path(p.chromium.executable_path).exists() else "/usr/bin/chromium")
    browser = p.chromium.launch(executable_path=browser_path, args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 844, "height": 390}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(22000)
    page.goto(os.getenv("GAME_URL", "http://127.0.0.1:3097/"))
    page.wait_for_function("navigator.serviceWorker.controller!==null")
    seed = page.evaluate("""async()=>{const {fresh}=await import("./src/game.js");
      const s=fresh();s.credits=23456;s.freeHunt.credits=7890;
      localStorage["trophy.v2"]=JSON.stringify(s);return s;}""")
    page.reload()
    def action(name):
        page.locator(f'[data-action="{name}"]').first.tap()
    def forged_action(name):
        page.evaluate("""name=>{const b=document.createElement('button');b.dataset.action=name;
          const host=document.querySelector('main');host.append(b);b.click();b.remove();}""", name)
    action("page13")
    try:
        expect(page.locator(".atlasDestination")).to_have_count(8)
    except Exception:
        print("Atlas initial page errors:",errors,flush=True)
        print("Atlas initial body:",page.locator("body").inner_text()[:700],flush=True)
        page.screenshot(path=out/"atlas-initial-failure.png")
        raise
    for n in range(8,20):
        for route in ["atlasRegion", "atlasExpansionRegion", "classic", "board", "region", "visit"]:
            forged_action(route+str(n))
        expect(page.locator(".atlasDestination")).to_have_count(8)
    forged_action("atlasRequiredLegacyStart")
    forged_action("atlasExpansionStart")
    forged_action("atlasExpansionFree")
    forged_action("page15")
    expect(page.locator(".atlasDestination")).to_have_count(8)
    assert not errors, errors
    page.screenshot(path=out/"locked-expansion-atlas.png")
    action("atlasRegion7")
    forged_action("board7")
    expect(page.locator(".plaqueBoard")).to_be_visible()
    for n in range(8,20):
        forged_action("visit"+str(n))
        expect(page.locator(".plaqueBoard")).to_be_visible()
    forged_action("atlasRegion7")
    action("atlasActivity2")
    action("atlasGo")
    expect(page.locator("#region")).to_have_value("7")
    for n in range(8,20):
        forged_action("region"+str(n))
        expect(page.locator("#region")).to_have_value("7")
    page.evaluate("""()=>{const select=document.querySelector('#region');
      const option=document.createElement('option');option.value='19';option.text='Unreleased';select.append(option);
      select.value='19';select.dispatchEvent(new Event('change',{bubbles:true}));option.remove();}""")
    expect(page.locator("#region")).to_have_value("7")
    assert not errors, errors
    page.screenshot(path=out/"legacy-ohio-loadout.png")
    # Validate actual entry uses the original intact profile, not a new reset.
    page.reload()
    assert page.evaluate("""()=>{const x=JSON.parse(localStorage["trophy.v2"]);
      return x.credits===23456&&x.freeHunt.credits===7890&&x.freeHunt.expansionProgress===undefined;}""")
    assert not errors, errors
    browser.close()
print("Phase 7 unavailable route and preserved profile browser checks passed")
