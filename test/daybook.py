"""Play through The Plow's investigation with only earlier progress seeded."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('BOOK_SHOTS','/tmp/daybook'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("()=>navigator.serviceWorker.controller?.state==='activated'",timeout=60000)
    page.evaluate("""async()=>{
      const {fresh,restore}=await import('./src/game.js');
      const {beginCase,cases,collectCase,evidence,investigate}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      for(const [slot,e] of cases(7).entries()){
        beginCase(a,7);evidence(a,7,slot,e.site);
        if(slot===3)break;
        investigate(a,7,e.answer);
        collectCase(a,{regional:true,c:7,slot,gun:0,confirmed:true},{distance:17,zones:['Body']});
      }
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
    }""")
    tap=page.tap
    def save():return page.evaluate("JSON.parse(localStorage['trophy.v2'])")
    def review(which):
        page.reload()
        tap('[data-action=board7]')
        tap('[data-action=casePlay]')
        tap('.responses button:'+which+'-child')
        page.wait_for_selector('.ledger')
    before=save()
    review("first")
    assert page.is_disabled('.ledger .identify')
    for w,h in [(320,568),(568,320),(844,390),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.screenshot(path=out/(str(w)+".png"),animations="disabled")
        assert page.eval_on_selector_all(".fieldBook p,.fieldBook small","els=>els.every(e=>getComputedStyle(e).color===getComputedStyle(e.parentNode).color)")
        assert page.eval_on_selector(".ledger","e=>e.scrollWidth<=e.clientWidth+1")
        assert page.eval_on_selector_all(".slips button","buttons=>buttons.length===3&&buttons.every(b=>b.offsetHeight>=44)")
    def choose(i):
        tap('.slips button:nth-child('+str(i)+')')
        tap('.ledger .identify')
    choose(1)
    assert 'Right ear' in page.inner_text('.ledger [role=status]')
    choose(3)
    assert 'hill' in page.inner_text('.ledger [role=status]')
    assert save()==before
    tap('.ledger .cameraHead button')
    page.context.set_offline(True)
    review("last")
    choose(2)
    assert 'bucket' in page.inner_text('.ledger [role=status]')
    assert save()==before
    page.screenshot(path=out/'match.png')
    tap('.ledger .identify')
    expected=before
    expected["freeHunt"]["story"]["7"]["stage"]=3
    assert save()==expected
    page.reload()
    tap('[data-action=board7]')
    assert 'Lot 09' in page.inner_text('.caseNotes')
    assert page.locator('.plaque.won').count()==3 and not errors,errors
    print("Daybook, both failed deductions, no charge, skip, offline recovery, confirmation and hunt unlock passed")
    b.close()
