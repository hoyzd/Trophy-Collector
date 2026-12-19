"""Armory, load changes, multiple contacts, a single award and offline recovery."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=.65)
    errors=[]
    p.on('pageerror',lambda e:(print(e,flush=True),errors.append(str(e))))
    p.on('dialog',lambda d:(print(d.message,flush=True),errors.append(d.message),d.dismiss()))
    p.set_default_timeout(70000)
    p.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/'))
    p.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
    tap=p.tap
    def shot(name):
        p.screenshot(path='/tmp/sport-'+name+'.png',animations='disabled')
        assert not errors,errors
    def board():
        p.reload()
        tap('[data-action=board7]')
        p.select_option('#boardRegion','0')
    def shop():
        tap('.routes [data-action=page9]')
        tap('nav [data-action=page2]')
        tap('[data-action=prev]')
        p.wait_for_selector('#preview[data-rifle="8"]')
    def wallet():
        return p.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    shop()
    shot('locked')
    assert p.is_disabled('[data-action=buy]')
    p.evaluate("""async()=>{
      const {fresh}=await import('./src/game.js');
      const {cases,beginCase,evidence,investigate}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      a.xp=810;a.credits=3000;
      beginCase(a,0);evidence(a,0,0,cases(0)[0].site);investigate(a,0);
      localStorage['trophy.v2']=JSON.stringify(s);
    }""")
    p.reload()
    shop()
    tap('[data-action=buy]')
    assert wallet()['credits']==850 and wallet()['gun']==8
    p.select_option('#shell','buck')
    p.wait_for_selector('#preview[data-rifle="8"]')
    shot('owned')
    tap('nav [data-action=page9]')
    assert p.input_value('#shell')=='buck'
    p.select_option('#weapon','0')
    assert not p.is_visible('#shell')
    p.select_option('#weapon','8')
    p.select_option('#shell','slug')
    assert wallet()['shell']=='slug'
    print('Shop, roster, shell settings passed',flush=True)
    board()
    tap('[data-action=casePlay]')
    p.wait_for_selector('#field[data-weapon="8"]')
    shot('held')
    tap('#pause')
    tap('#pausePanel button:has-text("Load buckshot")')
    tap('#resume')
    p.wait_for_function("document.querySelector('#ammo').textContent==='Reloading'")
    p.wait_for_function("document.querySelector('#ammo').textContent==='4 / 4'")
    assert wallet()['shell']=='buck' and 'Buckshot' in p.text_content('.weapon')
    p.mouse.move(380,190)
    p.mouse.down()
    p.mouse.move(416,190)
    p.mouse.up()
    tap('#binoculars')
    p.wait_for_function("document.querySelector('#clock').textContent.includes('Confirmed')")
    tap('#binoculars')
    tap('#scope')
    tap('#fire')
    p.wait_for_selector('[data-action=plaque0].won')
    p.context.set_offline(True)
    board()
    a=wallet()
    wins=a['story']['0']['trophies']
    assert len(wins)==1 and a['credits']==850+wins[0]['reward']
    hit=wins[0]
    print('award',hit['gun'],hit['shell'],hit['zones'],flush=True)
    assert hit['gun']==8 and hit['shell']=='buck' and 2<=len(hit['impacts'])<=7
    assert len(hit['impacts'])==len(hit['zones'])
    tap('[data-action=plaque0]')
    tap('[data-action=caseInspect]')
    p.wait_for_selector('.examine canvas')
    tap('[data-cmd=impact]')
    shot('impact')
    assert 'Buckshot' in p.text_content('.examine')
    print('Offline award and impact inspection passed')
    b.close()
