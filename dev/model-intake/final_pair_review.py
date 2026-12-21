
"""Render each candidate through its real field and saved-trophy builders."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path("dev/model-intake/reviews");out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    for name in ["Moose","Bushpig"]:
        page=browser.new_page(viewport={"width":1040,"height":540},service_workers="block")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto("http://127.0.0.1:3000/style.css")
        page.evaluate("""async name=>{
          const T=await import('./vendor/three.module.min.js');
          const {studio}=await import('./src/studio.js');
          const {genetics}=await import('./src/genetics.js');
          const {formation,measure}=await import('./src/trophy.js');
          const {species}=await import('./src/game.js');
          const {fieldBuilder,savedBuilder}=await import('./src/wildlife.js');
          const spec=species.find(s=>s.name===name),build=await fieldBuilder([spec]),saved=await savedBuilder(spec,name.toLowerCase()+'-1',true);
          document.body.innerHTML='<main></main><div id="stage"></div>';
          const css=document.createElement('style');css.textContent='body{background:#15241f;color:white;font:14px sans-serif}main{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#stage{position:fixed;left:-1000px;top:0;width:330px;height:230px}img{width:100%;display:block}';document.head.append(css);
          const main=document.querySelector('main'),host=document.querySelector('#stage'),trail={step(){}};
          for(const [label,mode,speed] of [['Standing','watch',0],['Walking','walk',.65],['Running','trot',2.1],['Feeding','graze',0],['Female','watch',0],['Saved trophy','alert',0]]){
            const genes=genetics(spec,'abcdef01'.repeat(4),0,false,{sex:label==='Female'?'Female':'Male',months:81});
            const view=studio(host,spec,genes,false,undefined,label==='Saved trophy'?saved:build);
            const a=view.model;
            if(name==="Bushpig"&&a.crownRoot){
              a.root.updateMatrixWorld(true);
              const parts=formation(spec,genes).filter(p=>p.kind==="Tusk");
              if(parts.length){
                const center=new T.Vector3();
                for(const p of parts)center.add(new T.Vector3(...p.path[0]).applyMatrix4(a.crownRoot.matrixWorld));
                center.multiplyScalar(1/parts.length);
                const socket=new T.Vector3(...a.crownRoot.userData.socket).applyMatrix4(a.root.matrixWorld);
                if(center.distanceTo(socket)>1e-5)throw Error("Measured tusks not seated at specified donor socket");
              }
            }
            if(!a.fieldPose||!a.meshes[0].isSkinnedMesh)throw Error('Expected skinned '+name);
            if((name==='Moose'||name==='Bushpig')&&(!a.crownRoot||a.crownRoot.children.filter(o=>o.isMesh).length!==formation(spec,genes).length))throw Error('Crown mismatch');
            if(genes.length&&JSON.stringify(measure(formation(spec,genes)))!==JSON.stringify(genes.metrics))throw Error('Trophy metrics changed');
            Object.assign(a,{spec,genes,phase:.6,velocity:speed,mode,hurt:0,impacts:[],dir:1});
            for(let i=0;i<35;i++)a.fieldPose(a,.033,trail,i*.033,()=>0);
            a.root.updateMatrixWorld(true);
            const p=new T.Vector3();
            for(let i=0;i<a.meshes[0].geometry.attributes.position.count;i+=89){
              a.meshes[0].getVertexPosition(i,p);if(![p.x,p.y,p.z].every(Number.isFinite))throw Error('Nonfinite deformed skin');
            }
            view.frame(label==="Saved trophy"?.94:.35,.06,undefined,.95);
            const card=document.createElement('section'),img=document.createElement('img');
            img.src=view.canvas.toDataURL();await img.decode();card.append(img,label);main.append(card);
            a.collapse(a,.12,()=>0);view.dispose();
          }
        }""",name)
        assert not errors,errors
        p=out/(name.lower()+"-rig.jpg");page.locator("main").screenshot(path=str(p),type="jpeg",quality=78)
        print("PREVIEW "+name+"-rig "+base64.b64encode(p.read_bytes()).decode(),flush=True)
        page.close()
    browser.close()
