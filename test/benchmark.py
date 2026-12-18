from playwright.sync_api import sync_playwright
import sys,time
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport=dict(width=844,height=390),device_scale_factor=.5,has_touch=True,is_mobile=True)
 page.on('pageerror',lambda e: print(str(e)))
 page.goto("http://127.0.0.1:3000/")
 page.evaluate("navigator.serviceWorker.ready")
 page.tap('.routes [data-action=page0]')
 page.evaluate("""()=>{let n=42; Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 crypto.getRandomValues=a=>a.fill(321);
 window.start=performance.now()}""")
 page.tap('.start')
 print(page.evaluate("""async()=>{const frames=[]; let start;
 for(let i=0;i<41;i++){const t=await new Promise(requestAnimationFrame); if(!i)start=t;frames.push(t)}
 const times=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b);
 return {load:start-window.start,avg:(frames.at(-1)-start)/40,p95:times[37],fps:40000/(frames.at(-1)-start),heap:performance.memory.usedJSHeapSize}}"""))
 page.screenshot(path='/tmp/'+sys.argv[1]+'-game.png')
 page.goto('http://127.0.0.1:3000/')
 page.evaluate("""async()=>{
 const T=await import('./vendor/three.module.min.js'),{fauna}=await import('./src/game.js'),{animal}=await import('./src/models.js'),{light}=await import('./src/world.js'),{genetics}=await import('./src/genetics.js')
 fauna.push(...(await import("./src/reserve.js")).deer);let r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(840,630);document.body.replaceChildren(r.domElement);
 window.shot=(ids,angle=0)=>{r.setScissorTest(true);r.setScissor(0,0,840,630);r.clear();ids.forEach((id,i)=>{
 let s=new T.Scene();light(s);s.background=new T.Color(0x374442);let c=new T.PerspectiveCamera(30,4/3,.01,100)
 const spec=fauna[id],g=genetics(spec,'b'.repeat(32));let a=animal(s,spec,false,g);a.root.rotation.y=angle;
 let box=new T.Box3().setFromObject(a.root),v=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()); c.position.copy(center);c.position.z+=Math.max(v.x*.75,v.y)*2.14+v.z*.23;c.lookAt(center);
 let view=[i%3*280,420-Math.floor(i/3)*210,280,210];r.setViewport(...view);r.setScissor(...view);r.render(s,c)
 });return r.domElement.toDataURL().split(',')[1]}
 }""")
 import base64
 for i,ids in enumerate([[0,5,9,4,10,15,8,14,20],[1,2,3,6,7,11,12,13,16],[17,18,19,21,22,23,24,25],[26,27,28,29]]):
  for j,angle in enumerate([0,-1.1,2.35]):
   data=page.evaluate('args=>shot(...args)',[ids,angle])
   open(f'/tmp/{sys.argv[1]}{i}{j}.png','wb').write(base64.b64decode(data))
 b.close()
