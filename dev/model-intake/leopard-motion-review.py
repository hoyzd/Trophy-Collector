"""Render actual alternate leopard bind and run states, not claimed as a finished walk rig."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path("candidate-review")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1160,"height":1580},service_workers="block")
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
      await capture('Neutral standing side',0);await capture('Neutral standing three quarter',.75);
      const head=a.meshes[0].skeleton.bones.find(x=>x.name==='Bip01_HeadNub_012');
      if(!head)throw Error('Head missing');
      const standingHead=head.getWorldPosition(new T.Vector3()).y;
      const paw=a.meshes[0].skeleton.bones.find(x=>x.name==="Bip01_L_Hand_022");
      if(!paw)throw Error("Paw missing");
      const positions=[];
      for(let i=0;i<90;i++){
        const g=a.pose(1/60,.48,"walk");
        if(g.weight!==0||g.walkWeight<0||g.walkWeight>1)throw Error("Walk incorrectly uses gallop");
        positions.push(paw.getWorldPosition(new T.Vector3()).toArray());
      }
      const range=k=>Math.max(...positions.map(p=>p[k]))-Math.min(...positions.map(p=>p[k]));
      if(range(0)<.03||range(1)<.005)throw Error("Slow walk has no paw travel");
      await capture('Four-beat walk phase A',0);
      for(let i=0;i<15;i++)a.pose(1/60,.48,"walk");
      await capture('Four-beat walk phase B',.75);
      for(let i=0;i<150;i++)a.pose(1/60,0,"drink");
      const drinkingHead=head.getWorldPosition(new T.Vector3()).y;
      const drinkingPass=drinkingHead<standingHead-.025;
      await capture('Drinking candidate pose',0);
      for(let i=0;i<180;i++)a.pose(1/60,0,"rest");
      await capture('Rest candidate pose',.75);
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
      for(let i=0;i<30;i++)a.pose(1/60,2,"run");
      for(let i=0;i<24;i++)a.pose(1/60,0,"down");
      await capture("Terminal collapse midway",.75);
      let settled;
      for(let i=0;i<100;i++)settled=a.pose(1/60,0,"down");
      const ground=new T.Box3().setFromObject(a.root,true).min.y;
      const roll=a.root.rotation.x;
      const finalPose=a.meshes[0].skeleton.bones.map(o=>o.quaternion.clone());
      for(let i=0;i<60;i++)settled=a.pose(1/60,2,"run");
      const stationary=a.meshes[0].skeleton.bones.every((o,i)=>o.quaternion.angleTo(finalPose[i])<.003);
      const collapsePass=settled.terminal&&settled.settled&&roll>1.4&&Math.abs(a.root.rotation.x-roll)<.0001&&Math.abs(ground)<.01&&settled.weight<1e-5&&stationary;
      await capture("Settled terminal pose",0);
      await capture("Settled terminal pose three quarter",.75);
      // Exercise real game genetics on independent instances and their cloned materials.
      const {genetics}=await import('/src/genetics.js');
      const {fauna}=await import('/src/game.js');
      const spec=fauna.find(x=>x.name==='Leopard');
      const baseGenes=genetics(spec,'9'.repeat(32));
      const variants=[];
      const variantScene=new T.Scene();
      variantScene.background=new T.Color(0x344840);
      variantScene.add(new T.HemisphereLight(0xffffff,0x887768,3));
      const variantLight=new T.DirectionalLight(0xffffff,3);variantLight.position.set(3,5,4);variantScene.add(variantLight);
      for(const coat of ['Natural','Pale','Leucistic','Albino','Melanistic']){
        const instance=candidateLeopard(asset,variantScene,{...baseGenes,coat});
        for(let i=0;i<10;i++)instance.pose(1/60,0,'watch');
        const box=new T.Box3().setFromObject(instance.root,true),center=box.getCenter(new T.Vector3());
        camera.position.copy(center).add(new T.Vector3(1.3,.45,2.4));camera.lookAt(center);
        renderer.render(variantScene,camera);
        const image=renderer.domElement.toDataURL();
        const card=document.createElement('section'),img=document.createElement('img');
        img.src=image;await img.decode();card.append(img,'Genetic coat: '+coat);panel.append(card);
        variants.push({coat,variant:instance.appearance.variant,image,materialIsolated:instance.meshes[0].material!==a.meshes[0].material});
        instance.dispose();
      }
      const adultGenes=genetics(spec,'9'.repeat(32),0,false,{months:84,sex:'Male'});
      const youngGenes=genetics(spec,'9'.repeat(32),0,false,{months:6,sex:'Female'});
      const large=candidateLeopard(asset,variantScene,adultGenes);
      const small=candidateLeopard(asset,variantScene,youngGenes);
      const largeSize=new T.Box3().setFromObject(large.root,true).getSize(new T.Vector3()),smallSize=new T.Box3().setFromObject(small.root,true).getSize(new T.Vector3());
      const appearancePass=variants.every((v,i)=>v.variant===i&&v.materialIsolated)&&new Set(variants.map(v=>v.image)).size===5&&largeSize.x>smallSize.x*1.5&&largeSize.y>smallSize.y*1.5;
      large.dispose();small.dispose();
      const result={standingHead,drinkingHead,drinkingPass,collapsePass,appearancePass,coatVariants:variants.map(({image,...v})=>v),largeSize:largeSize.toArray(),smallSize:smallSize.toArray(),ground,roll,walkPawTravel:[range(0),range(1),range(2)],duration:a.clipDuration,joints:a.meshes[0].skeleton.bones.length,neutralSize:a.neutralSize.toArray(),rows};
      a.dispose();b.dispose();renderer.dispose();return result;
    }""")
    assert not errors,errors
    page.locator("main").screenshot(path=str(out/"leopard-motion.jpg"))
    (out/"leopard-report.json").write_text(json.dumps(report,indent=2))
    browser.close()
    assert report['appearancePass'], 'Leopard genetic appearance or rendering failed'
    assert report['collapsePass'], f"Terminal collapse invalid: {report['ground']} {report['roll']}"
    assert report['drinkingPass'], f"Drinking does not lower head {report['standingHead']} {report['drinkingHead']}"
