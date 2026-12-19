"""Render all earned and mystery plaques at mobile sizes without writing a save."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=b.new_page(is_mobile=True,has_touch=True)
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/'))
    page.tap('[data-action=board7]')
    page.evaluate('document.fonts.ready')
    for w,h in [(320,568),(568,320),(390,844),(844,390),(1366,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        errors=page.evaluate("""async()=>{
          const {board,dialogue}=await import('./src/board.js');
          const {fresh,regions}=await import('./src/game.js');
          const {order,cases,beginCase,evidence,investigate,collectCase,champion}=await import('./src/story.js');
          const {whiteBuck}=await import('./src/whiteGhost.js');
          const s=fresh(),a=s.freeHunt,article=document.querySelector('.page11'),errors=[];
          const check=(c,e)=>{if(e.scrollWidth>e.clientWidth+1)errors.push([c,e.className,e.textContent.slice(0,35),e.scrollWidth-e.clientWidth])};
          for(const c of order){
            const entries=cases(c);
            article.innerHTML=board(s,c);
            check(c,article);
            for(const [slot,e] of entries.entries()){
              beginCase(a,c);evidence(a,c,slot,e.site);investigate(a,c,e.answer);
              const r={zones:['Body'],distance:17,gun:0};
              if(c!==7)r.genes=champion(regions[c].find(s=>s.name===e.animal),c,slot);
              if(c===7&&slot===4)a.harvests.push({...r,legend:"white",genes:whiteBuck(),reward:2000,xp:300});
              else collectCase(a,{regional:true,c,slot,gun:0,confirmed:true},r);
            }
            article.innerHTML=board(s,c);
            if(article.querySelectorAll('.plaque.won').length!==5)errors.push(c);
            for(const elem of article.querySelectorAll('.engraving,.boardTop,.boardFoot,.caseNotes,.caseNotes button'))check(c,elem);
            check(c,article);
          }
          const entries=order.flatMap(cases);
          dialogue(entries.sort((a,b)=>b.event.length-a.event.length)[0],"clue",()=>{});
          const d=document.querySelector('dialog');
          check("event",d);
          d.querySelector("button").click();
          check("clue",d);
          d.remove();
          return errors;
        }""")
        print(w,h,errors)
        if errors:raise AssertionError(errors)
        if w==390:page.screenshot(path=os.getenv('PLAQUE_SHOT','/tmp/earned.png'),animations='disabled')
    b.close()
