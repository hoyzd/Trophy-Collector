"""Exercise candidate adapter with actual game species, genes, studio and terrain."""
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright

out=Path("candidate-review")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1160,"height":840},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto("http://127.0.0.1:3000/style.css")
    mobile=os.environ.get("CROC_MOBILE")=="1"
    report=page.evaluate("""async mobile=>{
        const T=await import('/vendor/three.module.min.js');
        const {GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
        const {genetics}=await import('/src/genetics.js');
        const {species}=await import('/src/game.js');
        const {studio}=await import('/src/studio.js');
        const {candidateCrocodile}=await import('/dev/model-intake/crocodile-candidate.mjs');
        const asset=await new GLTFLoader().loadAsync('/dev/model-intake/candidates/crocodile-archive-rig-v2'+(mobile?'-mobile':'')+'.glb');
        const spec=species.find(s=>s.name==='Crocodile');
        if(!spec)throw Error('Species missing');
        const build=(...args)=>candidateCrocodile(asset,...args);
        document.body.innerHTML='<main></main><div id="stage"></div>';
        const css=document.createElement('style');
        css.textContent='body{margin:4px;background:#16211f;color:white;font:14px sans-serif}main{display:grid;grid-template-columns:repeat(2,560px);gap:4px}#stage{position:fixed;left:-1000px;width:560px;height:250px}img{width:100%;display:block}';
        document.head.append(css);
        const main=document.querySelector('main'),host=document.querySelector('#stage'),trail={step(){}};
        const rows=[],v=new T.Vector3();
        // Measure actual skinned extents with identical inherited body size.
        // A frame-only change must lengthen game X, not the lateral Z axis.
        const g=genetics(spec,'abcdef01'.repeat(4),0,false,{sex:'Male',months:96});
        const scene=new T.Scene(),make=genes=>build(scene,spec,false,genes);
        const extent=a=>{
          a.root.updateMatrixWorld(true);
          const box=new T.Box3();
          for(const m of a.meshes){m.skeleton.update();for(let i=0;i<m.geometry.attributes.position.count;i++){
            m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);box.expandByPoint(a.root.worldToLocal(v));
          }}
          return box.getSize(new T.Vector3());
        };
        const standard=make({...g,frame:1,chest:1}),long=make({...g,frame:1.4,chest:1}),wide=make({...g,frame:1,chest:1.4});
        const baseSize=extent(standard),longSize=extent(long),wideSize=extent(wide);
        if(longSize.x/baseSize.x<1.15||Math.abs(longSize.z/baseSize.z-1)>.01||wideSize.z/baseSize.z<1.15||Math.abs(wideSize.x/baseSize.x-1)>.01)throw Error('Wrong phenotype axes');
        const spine=standard.root.getObjectByName('Spine');
        if(standard.skinZone(spine,standard.torso.position)!=='Torso'||standard.skinZone(standard.head,standard.torso.position)!=='Head'||standard.skinZone(standard.neck,standard.torso.position)!=='Neck')throw Error('Trunk classifier');
        Object.assign(standard,{spec,genes:g,mode:'walk',velocity:.8,hurt:0});
        standard.fieldPose(standard,.3,trail,0,()=>0);
        for(const a of [standard,long,wide])a.dispose();

        for(const [label,mode,speed,sex,months,coat] of [
          ['Adult male walk','walk',.8,'Male',96,'Natural'],
          ['Adult female alert','alert',0,'Female',84,'Natural'],
          ['Juvenile watch','watch',0,'Male',18,'Natural'],
          ['Pale adult bask','bask',0,'Male',96,'Pale'],
          ['Adult trot on slope','trot',1.8,'Male',96,'Natural'],
          ['Adult collapse','rest',0,'Male',96,'Natural']
        ]){
          const g=genetics(spec,'abcdef01'.repeat(4),0,false,{sex,months});
          g.coat=coat;
          const view=studio(host,spec,g,false,undefined,build),a=view.model;
          Object.assign(a,{spec,genes:g,phase:.6,velocity:speed,mode,hurt:0,impacts:[],dir:1});
          const height=label.includes('slope')?(x,z)=>.12*x+.08*z:()=>0;
          for(let i=0;i<90;i++)a.fieldPose(a,1/60,trail,i/60,height);
          if(label.includes('collapse'))for(let i=0;i<120;i++)a.collapse(a,1/60,height);
          a.root.updateMatrixWorld(true);
          let min=Infinity,max=-Infinity;
          for(const m of a.meshes){m.skeleton.update();for(let j=0;j<m.geometry.attributes.position.count;j++){
            m.getVertexPosition(j,v).applyMatrix4(m.matrixWorld);
            if(![v.x,v.y,v.z].every(Number.isFinite))throw Error('Invalid skinned vertex');
            min=Math.min(min,v.y-height(v.x,v.z));max=Math.max(max,v.y);
          }}
          if(min<-.08)throw Error('Candidate below terrain '+label+' '+min);
          view.frame(.35,.10,undefined,.95);
          const card=document.createElement('section'),img=document.createElement('img');
          img.src=view.canvas.toDataURL();await img.decode();card.append(img,label);main.append(card);
          rows.push({label,min,max,unit:g.unit,meshes:a.meshes.length,settled:!!a.settled});
          view.dispose();
        }
        return rows;
    }""",mobile)
    assert not errors,errors
    page.locator("main").screenshot(path=str(out/("crocodile-field-mobile.jpg" if mobile else "crocodile-field.jpg")))
    (out/("field-mobile-report.json" if mobile else "field-report.json")).write_text(json.dumps(report,indent=2))
    browser.close()
