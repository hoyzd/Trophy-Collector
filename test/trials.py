"""Play both loaner missions through the public menus in a disposable browser."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=.55)
    errors=[]
    page.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
    page.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
    page.set_default_timeout(55000)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/'))
    page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
    tap=page.tap
    def shot(name):
        page.screenshot(path='/tmp/trial-'+name+'.png',animations='disabled')
        assert not errors,errors
    def book():
        tap('.routes [data-action=page9]')
        tap('.fieldLink')
    def begin(gun):
        tap(f'[data-action=trial{gun}]')
        tap('.talk .responses .gold')
        page.wait_for_selector(f'#field[data-weapon="{gun}"]')
    def drag(dx):
        page.mouse.move(380,190)
        page.mouse.down()
        page.mouse.move(380+dx,190)
        page.mouse.up()
    def state():
        return page.evaluate("JSON.parse(localStorage['trophy.v2'])?.freeHunt")
    book()
    shot('book')
    for gun in [6,7]:
        begin(gun)
        tap('#fire')
        assert page.inner_text('#ammo')==('6 / 6' if gun==6 else '2 / 2')
        if gun==6:
            drag(-41)
            tap('#binoculars')
            shot('lookout')
            page.wait_for_function("document.querySelector('#clock').textContent.includes('Gazelle')",timeout=16000)
            tap('#binoculars')
            page.wait_for_timeout(1150)
            drag(77)
        else:
            drag(-73)
        tap('#binoculars')
        shot(str(gun)+'-scan')
        page.wait_for_function("document.querySelector('#clock').textContent.includes('Confirmed')",timeout=16000)
        tap('#binoculars')
        tap('#scope')
        tap('#fire')
        page.wait_for_selector('.examine canvas')
        shot(str(gun)+'-win')
        tap('[data-cmd=impact]')
        shot(str(gun)+'-impact')
        tap('[data-cmd=exit]')
        tap('[data-action=page10]')
        a=state()
        assert a['gun']==0 and len(a['gear'])==5 and not a['harvests']
        assert a['trials'][-1]['gun']==gun and a['trials'][-1]['impacts']
        print('Trial',gun,a['credits'],a['trials'][-1]['zones'],flush=True)
    assert a['credits']==585 and a['xp']==215
    page.context.set_offline(True)
    page.reload()
    book()
    tap('[data-action=inspectt7]')
    page.wait_for_selector('.examine canvas')
    tap('[data-cmd=exit]')
    begin(6)
    tap('#pause')
    tap('#quit')
    page.wait_for_selector('.loaners')
    assert state()==a and not errors,errors
    print('Offline inspection and abandonment preserved both trials')
    b.close()
