"""Actual mobile browser historical-format board fixture, not player data.
Verifies all old boards and wallet survive a real app/service-worker reload,
without treating the historical records as newly verified required receipts.
"""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
out=Path(os.getenv('PHASE7_LEGACY_HISTORY_SHOTS','/tmp/phase7-legacy-history-ui'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    path=os.getenv('PHASE7_CHROMIUM',p.chromium.executable_path if Path(p.chromium.executable_path).exists() else '/usr/bin/chromium')
    browser=p.chromium.launch(executable_path=path,args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(30000)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3097/'));page.wait_for_function('navigator.serviceWorker.controller!==null')
    seed=page.evaluate("""async()=>{
      const {fresh,species}=await import('./src/game.js'),{cases,order,champion,collectCase,validStory}=await import('./src/story.js'),{currentBodyVersion}=await import('./src/wildlife.js');
      const state=fresh(),a=state.freeHunt;a.story={};
      for(const c of order){const b=a.story[c]={stage:0,trophies:[]};for(let slot=0;slot<(c===7?4:5);slot++){
        b.stage=3;const e=cases(c)[slot],spec=species.find(s=>s.name===e.animal),hit={distance:42+slot,zones:['Heart']};
        if(c!==7){if(!spec)throw Error('missing existing historical species');hit.genes=champion(spec,c,slot);hit.bodyVersion=currentBodyVersion(spec);}
        if(!collectCase(a,{regional:true,c,slot,survey:false,confirmed:true,gun:0},hit,1700000000000+c*5+slot)||!validStory(a))throw Error('historical writer rejected fixture');
      }}
      a.credits+=800000;a.xp+=5000;state.v4Campaign={version:1,legacyRegions:['ohio','reserve'],receipts:{}};
      const saved=JSON.stringify(state);localStorage['trophy.v2']=saved;return JSON.parse(saved);
    }""")
    page.reload()
    def action(name):page.locator(f'[data-action="{name}"]').first.tap()
    def forged_action(name):page.evaluate("""name=>{const b=document.createElement('button');b.dataset.action=name;document.querySelector('main').append(b);b.click();b.remove();}""",name)
    action('page13');expect(page.locator('.atlasDestination')).to_have_count(8)
    for n in range(8,20):forged_action('atlasRegion'+str(n))
    forged_action('atlasRequiredLegacyStart');expect(page.locator('.atlasDestination')).to_have_count(8)
    action('atlasRegion7');forged_action('board7');expect(page.locator('.plaqueBoard')).to_be_visible()
    board_counts={}
    for c in [7,6,0,1,2,3,4,5]:
        page.locator('#boardRegion').select_option(str(c));count=4 if c==7 else 5
        expect(page.locator('.plaque.won')).to_have_count(count);expect(page.locator('.boardTop span')).to_have_text(f'{count}/5')
        board_counts[str(c)]=count
        if c in (7,6):page.screenshot(path=out/f'historical-board-{c}.png')
    page.reload();page.wait_for_function('navigator.serviceWorker.controller!==null')
    saved=page.evaluate("""async()=>{const {restore,species}=await import('./src/game.js'),{canonicalLegacyVerifier}=await import('./src/v4LegacyRequiredRuntime.js');const raw=localStorage['trophy.v2'],saved=restore(raw),v=canonicalLegacyVerifier(species);return {state:JSON.parse(raw),verified:v.inspect(saved),next:v.next(saved),unlocks:[7,6,0,1,2,3,4,5].map(c=>v.verifyRequiredLegacyCampaign(saved,c))};}""")
    assert saved['state']['freeHunt']['story']==seed['freeHunt']['story']
    for k in ('gear','credits','xp'):assert saved['state']['freeHunt'][k]==seed['freeHunt'][k],k
    assert saved['state']['v4Campaign']==seed['v4Campaign'] and 'v4RequiredLegacy' not in saved['state']
    assert saved['verified']=={'version':2,'receipts':[],'completed':{}} and saved['next']['region']==7 and saved['next']['kind']=='contract' and not any(saved['unlocks'])
    assert sum(board_counts.values())==39 and not errors,errors
    (out/'verified-historical-board-counts.json').write_text(json.dumps({'counts':board_counts,'wallet':saved['state']['freeHunt']['credits'],'xp':saved['state']['freeHunt']['xp'],'required':saved['verified'],'next':saved['next'],'unlocks':saved['unlocks']},indent=2))
    browser.close()
print('Actual historical-format mobile UI: 39 old boards, original wallet, no new required progression after service-worker reload')
