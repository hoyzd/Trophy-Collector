"""Only the first trophy and completed survey are seeded. Use actual clue controls and hunt."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
out=Path(os.getenv('CANID_SHOTS','/tmp/canid'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    page.set_default_timeout(40000)
    errors=[]
    page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
    page.on('console',lambda m:errors.append(m.text) if m.type=="error" else None)
    page.on("dialog",lambda d:(errors.append(d.message),d.dismiss()))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    page.wait_for_function("async()=>!!(await navigator.serviceWorker.getRegistration())?.active",timeout=60000)
    page.evaluate("""async()=>{
      const {fresh,restore}=await import('./src/game.js');
      const {cases,beginCase,evidence,investigate,collectCase}=await import('./src/story.js');
      const s=fresh(),a=s.freeHunt;
      beginCase(a,7);evidence(a,7,0,0);investigate(a,7,cases(7)[0].answer);
      collectCase(a,{regional:true,confirmed:true,c:7,slot:0,gun:0},{distance:16,zones:["Body"]});
      beginCase(a,7);evidence(a,7,1,3);
      localStorage["trophy.v2"]=JSON.stringify(restore(JSON.stringify(s)));
      localStorage.mute="1";
    }""")
    tap=page.tap
    def save():return page.evaluate("JSON.parse(localStorage['trophy.v2']).freeHunt")
    def board():
        page.reload()
        tap('[data-action=board7]')
    def review():
        tap('[data-action=casePlay]')
        tap('.responses button:first-child')
        page.wait_for_selector('.frameReview')
        page.evaluate('Promise.all([...document.querySelectorAll(".frameReview img")].map(i=>i.decode()))')
    def shot(name):
        page.screenshot(path=out/(name+".png"),animations="disabled")
        assert not errors,errors
    board()
    before=save()
    review()
    shot("evidence")
    tap(".identify")
    assert page.inner_text('.feedback')
    tap(".closeReel")
    assert before==save()
    page.context.set_offline(True)
    board()
    review()
    tap(".reel button:last-child")
    tap(".identify")
    assert page.inner_text(".feedback")
    tap(".reel button:nth-child(2)")
    tap(".magnify")
    assert page.get_attribute(".magnify","aria-pressed")=="true"
    assert "pale lines" in page.get_attribute(".magnify img","alt")
    for w,h in [(320,568),(568,320),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.eval_on_selector(".frameReview","e=>e.scrollWidth<=e.clientWidth+1")
    shot("detail")
    tap(".identify")
    assert save()["story"]["7"]["stage"]==3 and save()["credits"]==before["credits"]
    print("Wrong picks, dismissal, offline recovery, zoom, captions and identification passed")
    if os.getenv("ONLY_CLUE"):
        b.close()
        raise SystemExit
