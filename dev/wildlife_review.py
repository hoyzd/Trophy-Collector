"""Render actual old and current studio actors with identical traits per row."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

hog=os.getenv("WARTHOG_REVIEW")=="1"
runner=os.getenv('CHEETAH_REVIEW')=='1'
cats=os.getenv('LION_REVIEW')=='1'
stripe=os.getenv('ZEBRA_REVIEW')=='1'
forest=os.getenv('FOREST_HERD')=='1'
angles=os.getenv('ANGLE_REVIEW')=='1'
extra=os.getenv('EXTRA_HERD')=='1'
output=Path(os.getenv('REVIEW_OUTPUT','/tmp/wildlife-angles.png' if angles else 'docs/wildlife/forest.png' if forest else 'docs/wildlife/spirals.png' if extra else 'docs/wildlife/comparison.png'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1000,'height':3652},service_workers='block')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/')+'style.css')
    page.evaluate("""async ([pairs,angles])=>{
      document.body.innerHTML='<main></main><div id="stage"></div>';
      const style=document.createElement('style');
      style.textContent=`
        body{margin:0;background:#101918;color:#eee8d7;font:17px sans-serif}
        main{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:16px}
        #stage{position:fixed;left:-1000px;top:0;width:480px;height:310px}
        main>b{line-height:40px;letter-spacing:3px;text-transform:uppercase;color:#efcc8f}
        img{display:block;width:480px;height:310px}
        section{background:#1d2a26}
        section div{padding:0 14px;line-height:40px}
      `;
      document.head.append(style);
      const main=document.querySelector('main'),stage=document.querySelector('#stage');
      main.innerHTML='<b>Classic body</b><b>Licensed field rig</b>';
      const {studio}=await import('./src/studio.js');
      const {regions}=await import('./src/game.js');
      const {fieldBuilder}=await import('./src/wildlife.js');
      const {champion,cases}=await import('./src/story.js');
      if(angles)main.innerHTML='<b>Front</b><b>Rear quarter</b>';
      for(const [c,i,normal,months] of pairs){
        const entry=cases(c)[i];
        const spec=regions[c].find(s=>s.name===entry.animal);
        const genes=normal?(await import("./src/genetics.js")).genetics(spec,"abcdef01".repeat(4),0,false,{sex:normal,months}):champion(spec,c,i),frozen=JSON.stringify(genes);
        const field=await fieldBuilder([spec]);
        for(const [build,yaw] of (angles?[[field,Math.PI/2],[field,-.92]]:[[undefined,.44],[field,.44]])){
          const view=studio(stage,spec,genes,!normal,undefined,build);
          if(build&&!view.model.bodyVersion)throw Error('Missing '+spec.name);
          view.frame(yaw,.09,undefined,.93);
          const card=document.createElement('section');
          const image=document.createElement('img');
          image.src=view.canvas.toDataURL();
          await image.decode();
          const label=document.createElement('div');
          label.textContent=(normal?normal+" · "+genes.age+" yr":entry.name)+' · '+spec.name+' · '+genes.score+' pts';
          card.append(image,label);
          main.append(card);
          view.dispose();
          if(JSON.stringify(genes)!==frozen)throw Error('Traits changed');
        }
      }
    }""", [[[0,1,"Female",46],[0,1]] if hog else [[3,3,"Female",60],[3,3]] if runner else [[0,4],[0,4,"Male",59],[0,4,"Female",73],[0,4,"Male",12]] if cats else [[0,3,"Male"],[0,3]] if stripe else [[1,2],[4,0]] if forest else [[1,1],[3,0],[4,1],[5,0]] if extra else [[6,0],[6,1],[2,3],[3,4],[5,4],[0,0],[1,0],[2,0],[2,1],[3,1]],angles])
    assert not errors,errors
    page.locator('main').screenshot(path=str(output))
    browser.close()
