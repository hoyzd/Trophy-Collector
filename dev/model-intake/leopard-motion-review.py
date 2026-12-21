"""Render actual alternate leopard bind and run states, not claimed as a finished walk rig."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path("candidate-review")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1160,"height":840},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:3000/style.css")
    report=page.evaluate("""async()=>{
      const T=await import('/vendor/three.module.min.js');
      const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
      const {candidateLeopard,leopardGaitClock}=await import('/dev/model-intake/leopard-candidate.mjs');
      const asset=await new GLTFLoader().loadAsync('/dev/model-intake/candidates/leopard-archive-5a368681.glb');
      const scene=new T.Scene();scene.background=new T.Color(0x344840);
      scene.add(new T.HemisphereLight(0xffffff,0x887768,3));
      const sun=new T.DirectionalLight(0xffffff,3);sun.position.set(3,5,4);scene.add(sun);
      const a=candidateLeopard(asset,scene),b=candidateLeopard(asset,new T.Scene());
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(560,250);
      const camera=new T.PerspectiveCamera(35,560/250,.01,100);
      const panel=document.createElement('main');panel.style.cssText='display:grid;grid-template-columns:repeat(2,560px);gap:5px;color:white;font:14px sans-serif';
      document.body.style.background='#16211f';document.body.replaceChildren(panel);
      const rows=[],point=new T.Vector3(),other=b.meshes[0].skeleton.bones.map(o=>o.quaternion.clone());
      const capture=async(label,angle)=>{
        const box=new T.Box3().setFromObject(a.root,true),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
        camera.position.copy(center).add(new T.Vector3(Math.sin(angle)*2.8,.55,Math.cos(angle)*2.8));camera.lookAt(center);
        renderer.render(scene,camera);const card=document.createElement('section'),img=document.createElement('img');
        img.src=renderer.domElement.toDataURL();await img.decode();card.append(img,label);panel.append(card);
        rows.push({label,size:size.toArray(),min:box.min.toArray()});
      };
      await capture('Inverse-bind neutral side',0);await capture('Inverse-bind neutral three quarter',.75);
      for(let i=0;i<90;i++)a.pose(1/60,2,"run");
      await capture('Authored gallop phase A',0);
      for(let i=0;i<8;i++)a.pose(1/60,2,"run");
      await capture('Authored gallop phase B',0);
      for(let i=0;i<8;i++)a.pose(1/60,2,"run");
      await capture('Authored gallop phase C',.75);
      for(let i=0;i<120;i++)a.pose(1/60,0,"watch");
      await capture('Return to neutral',.75);
      if(!b.meshes[0].skeleton.bones.every((o,i)=>o.quaternion.angleTo(other[i])<.003))throw Error('Shared pose mutation');
      const clock=leopardGaitClock(a.clipDuration);
      if(clock(0,0,'watch').weight!==0)throw Error('Bad initial state');
      let state;for(let i=0;i<90;i++)state=clock(1/60,2,'run');
      if(state.weight<.99)throw Error('Gallop failed to engage');
      for(let i=0;i<120;i++)state=clock(1/60,0,'watch');
      if(state.weight>1e-5)throw Error('Gallop failed to disengage');
      const result={duration:a.clipDuration,joints:a.meshes[0].skeleton.bones.length,neutralSize:a.neutralSize.toArray(),rows};
      a.dispose();b.dispose();renderer.dispose();return result;
    }""")
    assert not errors,errors
    page.locator("main").screenshot(path=str(out/"leopard-motion.jpg"))
    (out/"leopard-report.json").write_text(json.dumps(report,indent=2))
    browser.close()
