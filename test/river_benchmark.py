"""Short isolated studio comparison via software WebGL. No player saves."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':480,'height':288},service_workers='block')
 page.goto(os.getenv('GAME_URL','http://127.0.0.1:3092/')+'style.css?'+os.getenv('RIG','hippo'))
 print(page.evaluate("""async()=>{
 document.body.innerHTML='<div id="preview" style="position:fixed;inset:0"></div>';
 const {studio}=await import('./src/studio.js');
 const {regions}=await import('./src/game.js'),{champion}=await import('./src/story.js');
 const rig=location.search.slice(1);
 const [region,slot]=({wildebeest:[0,2],warthog:[0,1],cheetah:[3,3],lion:[0,4],hippo:[2,3],rhino:[3,4],elephant:[2,4],zebra:[0,3]})[rig];
 const spec=regions[region].find(s=>s.name.toLowerCase()===rig);
 const {savedBuilder}=await import('./src/wildlife.js');
 const results=[];
 for(const name of ['classic',rig+'-1']){
 let start=performance.now();
 const build=name==='classic'?undefined:await savedBuilder(spec,name);
 const view=studio(preview,spec,champion(spec,region,slot),true,null,build);
 const {calls,triangles}=view.renderer.info.render;
 const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())));
 for(let i=0;i<3;i++){view.frame(0,0);await frame()}
 const ready=performance.now()-start;
 start=performance.now();
 for(let i=0;i<16;i++){view.frame(.39*i,.08);await frame()}
 const avg=(performance.now()-start)/16;
 results.push({name,calls,triangles,ready,avg,fps:1000/avg,heap:performance.memory?.usedJSHeapSize});
 view.dispose();
 }
 return results
 }"""))
 b.close()
