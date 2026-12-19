"""Two earlier Okavango awards seeded. Play the protected third survey."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(is_mobile=True,has_touch=True,viewport={"width":844,"height":390})
    errors=[]
    page.set_default_timeout(75000)
    page.on("pageerror",lambda e:(print(e),errors.append(str(e))))
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=80000)
    page.evaluate("""async()=>{
      const {fresh,regions,restore}=await import('./src/game.js');
      const {cases,beginCase,evidence,investigate,collectCase,champion}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      for(const slot of [0,1]){
        const e=cases(2)[slot],spec=regions[2].find(r=>r.name===e.animal);
        beginCase(a,2);evidence(a,2,slot,e.site);investigate(a,2,e.answer);
        collectCase(a,{c:2,slot,regional:true,confirmed:true,gun:0},
          {genes:champion(spec,2,slot),zones:['Body'],distance:20});
      }
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""")
    def state():return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    tap=page.tap
    def board():
        page.reload()
        tap('[data-action=board7]')
        page.select_option('#boardRegion','2')
    before=state()
    page.context.set_offline(True)
    board()
    tap('[data-action=casePlay]')
    tap('.talk p')
    page.wait_for_selector('.surveyRun')
    assert page.is_hidden('#fire')
    page.keyboard.press('Space')
    page.screenshot(path='/tmp/delta.png')
    assert state()['story']['2']['stage']==1
    tap('#binoculars')
    page.wait_for_function("document.querySelector('#inspection')?.textContent.includes('Hold steady')",timeout=70000)
    page.screenshot(path='/tmp/eyes.png')
    page.wait_for_function("document.querySelector('.fieldRadio')?.textContent.includes('ferry')")
    page.screenshot(path='/tmp/dive.png')
    page.wait_for_selector('.caseNotes')
    board()
    after=state()
    assert after['story']['2']['stage']==3 and after['story']['2']['trophies']==before['story']['2']['trophies']
    print(before["credits"],after["credits"],page.text_content(".caseNotes h3:nth-of-type(1)"))
    assert after['credits']==before['credits'] and 'Dead Water' in page.text_content('.caseNotes')
    assert not errors,errors
    print('Offline channel survey, protected identification, dive, no early award and unlock passed')
    tap('[data-action=casePlay]')
    page.wait_for_selector('#field.regional')
    ammo=page.text_content('#ammo')
    tap('#fire')
    assert page.text_content('#ammo')==ammo
    assert 'dry ground' in page.text_content('#notice')
    page.screenshot(path='/tmp/approach.png')
    tap('#binoculars')
    page.wait_for_function("document.querySelector('#clock')?.textContent.includes('Confirmed')",timeout=120000)
    page.screenshot(path='/tmp/bank.png')
    tap('#binoculars')
    tap('#scope')
    tap('#fire')
    page.wait_for_selector('[data-action=plaque2].won',timeout=80000)
    board()
    tap('[data-action=plaque2]')
    tap('[data-action=caseInspect]')
    page.wait_for_selector('.examine canvas')
    r=state()['story']['2']['trophies'][2]
    assert r['genes']['seed'].startswith('f31d22') and r['impacts'][0]['zone']==r['zones'][0]
    assert len(state()['story']['2']['trophies'])==3
    assert state()['credits']==before['credits']+r['reward']
    page.screenshot(path='/tmp/landing.png',animations='disabled')
    assert not errors,errors
    print('Approach, early trigger lock, bank confirmation, harvest and offline plaque passed',r['zones'])
    b.close()
