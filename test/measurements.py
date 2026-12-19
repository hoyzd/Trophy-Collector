"""Check actual trophy points against the camera, on both sides and after resize."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(service_workers='block')
    page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/')+'style.css')
    print(page.evaluate("""async()=>{
      document.body.innerHTML='<div id="stage" style="position:fixed;left:0;top:0;width:450px;height:240px"></div>';
      const T=await import('./vendor/three.module.min.js');
      const {studio}=await import('./src/studio.js'),{fieldBuilder}=await import('./src/wildlife.js');
      const {regions}=await import('./src/game.js'),{champion,cases}=await import('./src/story.js');
      const results=[];
      for(const [c,i] of [[0,1],[0,2],[2,3],[2,4],[3,4],[1,1],[6,1]]){
        const spec=regions[c].find(s=>s.name===cases(c)[i].animal),g=champion(spec,c,i);
        const build=await fieldBuilder([spec]);
        const view=studio(stage,spec,g,true,null,build),{camera,model}=view;
        if(!model.bodyVersion)throw Error('Missing '+spec.name);
        const start=camera.position.clone();
        let max=0,sides=new Set();
        for(const part of model.crownRoot.children){
          view.focusPart(part);
          sides.add(Math.sign(camera.position.z));
          for(const width of [178,450]){
            stage.style.width=width+'px';
            view.draw();
            const v=new T.Vector3();
            const points=part.geometry.attributes.position;
            for(let j=0;j<points.count;j++){
              v.fromBufferAttribute(points,j).applyMatrix4(part.matrixWorld).project(camera);
              max=Math.max(max,Math.abs(v.x),Math.abs(v.y));
            }
          }
        }
        view.reset();
        if(g.feature==='Tusk'&&sides.size!==2)throw Error('Wrong flank '+spec.name);
        if(!max||max>.96||camera.position.distanceTo(start)>.001)throw Error(spec.name+' '+max);
        results.push([spec.name,model.crownRoot.children.length,max]);
        view.dispose();
      }
      return results;
    }"""))
    browser.close()
