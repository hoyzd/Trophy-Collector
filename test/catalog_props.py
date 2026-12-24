"""Mobile launch, fictional shot/reload and cosmetic preview checks for all thirty-five new game-art candidates."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

out=Path("catalog-review")
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,reduced_motion="reduce",service_workers="block")
    page.set_default_timeout(60000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    page.evaluate("""async()=>{const {fresh,buy}=await import('./src/game.js');const s=fresh();s.freeHunt.xp=20000;s.freeHunt.credits=300000;for(let g=15;g<=49;g++)if(!buy(s.freeHunt,g))throw Error('Candidate purchase failed');s.freeHunt.gun=15;localStorage['trophy.v2']=JSON.stringify(s);}""")
    page.reload()
    page.tap(".routes [data-action=page9]")
    page.tap("nav [data-action=page2]")
    for g,cap,slot,part in [(15,1,"stock","heritage-portrait"),(16,5,"grip","compact-umber"),(17,6,"grip","trail-russet"),(18,1,"stock","whisper-moss"),(19,4,"stock","traverse-copper"),(20,1,"stock","block-amber"),(21,5,"stock","sport-slate"),(22,3,"stock","reed-field"),(23,2,"stock","upland-field"),(24,1,"grip","solo-field"),(25,3,"stock","marshguard-field"),(26,1,"stock","ridgeair-field"),(27,4,"grip","ridgecompact-field"),(28,3,"stock","summit-field"),(29,4,"stock","prairie-field"),(30,3,"stock","willowfen-field"),(31,2,"stock","highmoor-field"),(32,4,"stock","tide-field"),(33,5,"grip","horizon-field"),(34,5,"grip","canyon-field"),(35,6,"grip","pathfinder-field"),(36,1,"grip","lookout-field"),(37,1,"stock","mist-field"),(38,1,"stock","meadow-field"),(39,1,"stock","pioneer-field"),(40,1,"stock","oldridge-field"),(41,3,"stock","glacier-field"),(42,4,"stock","lowland-field"),(43,1,"stock","foundry-field"),(44,1,"stock","timberline-field"),(45,4,"stock","grassland-field"),(46,5,"stock","outpost-field"),(47,4,"stock","drift-field"),(48,4,"grip","copper-field"),(49,2,"stock","crest-field")]:
        page.select_option("#armoryBrowse",str(g))
        page.wait_for_selector(f'#preview[data-rifle="{g}"][data-asset="rifle"]')
        page.tap(f'[data-action="armoryCategory:part:{slot}"]')
        page.tap(f'[data-action="partPreview:{part}"]')
        page.wait_for_function("document.querySelector('#preview')?.dataset.artPalette==='true'")
        page.screenshot(path=out/f"{g}-armory.png")
        page.tap(f'[data-action="partCommit:buy:{part}"]')
        page.tap(f'[data-action="partCommit:equip:{part}"]')
        page.tap("nav [data-action=page9]")
        page.tap("[data-action=farm]")
        page.select_option("#weapon",str(g))
        page.tap(".depart")
        page.wait_for_selector(f'#field[data-weapon="{g}"]')
        page.wait_for_function("text=>document.querySelector('#ammo')?.textContent===text",arg=f"{cap} / {cap}")
        page.screenshot(path=out/f"{g}-field.png")
        # Use the same disposable virtual sky-facing camera input as the
        # existing twin sporting browser fixture, with no animal target.
        page.keyboard.down("ArrowUp")
        page.wait_for_timeout(2000)
        page.keyboard.up("ArrowUp")
        page.tap("#fire")
        page.wait_for_function("text=>document.querySelector('#ammo')?.textContent===text",arg=f"{cap-1} / {cap}")
        page.tap("#reload")
        page.wait_for_function("document.querySelector('#ammo')?.textContent==='Reloading'")
        page.screenshot(path=out/f"{g}-reload.png")
        page.wait_for_function("text=>document.querySelector('#ammo')?.textContent===text",arg=f"{cap} / {cap}")
        page.tap("#pause")
        page.tap("#quit")
        page.wait_for_selector("#weapon")
        page.tap("nav [data-action=page2]")
    assert not errors,errors
    browser.close()
print("Thirty-five new catalog props passed mobile preview, purchase, equip, field launch, shot and reload")
