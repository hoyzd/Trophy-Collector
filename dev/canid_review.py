"""Render both saved revisions through the same camera and game lighting."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":960,"height":1150},service_workers="block")
    errors=[]
    page.route("**/favicon.ico",lambda r:r.fulfill(status=204))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/")+"style.css")
    page.evaluate("""async()=>{
      document.body.innerHTML='<main></main><div id="stage"></div>';
      document.body.style='margin:0;background:#192321;color:#eee6d2;font:16px sans-serif';
      const stage=document.querySelector('#stage'),grid=document.querySelector('main');
      stage.style='position:fixed;left:-900px;width:464px;height:256px';
      grid.style='padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px';
      const {studio}=await import('./src/studio.js');
      const {canid,loadCanid,scragg,silver}=await import('./src/canid.js');
      const T=await import('./vendor/three.module.min.js');
      const asset=await loadCanid();
      for(const [name,legacy,current] of [['Scragg','scragg-1',scragg],['Silver Streak','streak-1',silver]]){
        for(const tag of ['Original','Updated']){
          const label=document.createElement('strong');
          label.textContent=name+' · '+tag;grid.append(label);
        }
        const close=[];
        for(const variant of [legacy,current]){
          const view=studio(stage,{name},{},true,null,scene=>{
            const actor=canid(asset,variant);
            actor.root.rotation.y=-Math.PI/2;
            scene.add(actor.root);
            return actor;
          });
          const fox=name==='Silver Streak';
          for(const detail of [false,true]){
            if(detail){
              let target;
              view.model.root.traverse(o=>{
                if(o.material?.name==='Wolf_Eyes')target=new T.Box3().setFromObject(o,true).getCenter(new T.Vector3());
              });
              if(!target)throw Error('Missing eye mesh');
              view.frame(-1.01,.14,target,1,fox?.51:.72);
            }else view.frame(-.24,.06,undefined,.91);
            const img=new Image();img.src=view.canvas.toDataURL();await img.decode();
            if(detail)close.push(img);else grid.append(img);
          }
          view.dispose();
        }
        grid.append(...close);
      }
    }""")
    assert not errors,errors
    page.locator("main").screenshot(path=os.getenv("CANID_REVIEW","docs/wildlife/canids.png"))
    browser.close()
