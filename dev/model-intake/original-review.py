"""Render original species meshes in the actual Trophy Collector renderer."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path("candidate-review")
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
    for name in ["Bushpig","Buffalo","Ostrich"]:
        page=browser.new_page(viewport={"width":1160,"height":820},device_scale_factor=1,service_workers="block")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto("http://127.0.0.1:3000/style.css")
        result=page.evaluate("""async name=>{
          const T=await import('/vendor/three.module.min.js');
          const {studio}=await import('/src/studio.js');
          const {species}=await import('/src/game.js');
          const {genetics}=await import('/src/genetics.js');
          const {formation,measure}=await import('/src/trophy.js');
          const {originalTemplate,originalAnimal}=await import('/dev/model-intake/original-wildlife.mjs');
          const spec=species.find(s=>s.name===name),template=originalTemplate(name),geometry=template.scene.getObjectByName("Coat").geometry;
          const w=geometry.attributes.skinWeight;
          for(let i=0;i<w.count;i++){const sum=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i);if(!Number.isFinite(sum)||Math.abs(sum-1)>1e-5)throw Error("Invalid skin weight");}
          const counts={vertices:geometry.attributes.position.count,triangles:geometry.index.count/3,bones:template.cfg.bones.length};
          document.body.innerHTML='<main></main><div id="stage"></div>';
          const css=document.createElement("style");css.textContent="body{margin:4px;background:#16211f;color:white;font:15px sans-serif}main{display:grid;grid-template-columns:repeat(2,560px);gap:8px}#stage{position:fixed;left:-1000px;width:560px;height:250px}img{width:100%;display:block}";document.head.append(css);
          const host=document.querySelector("#stage"),main=document.querySelector("main"),point=new T.Vector3(),rows=[],trail={step(){}};
          for(const [label,mode,speed,sex,months,coat,yaw] of [
            ["Standing profile","watch",0,"Male",96,"Natural",0],
            ["Standing three-quarter","watch",0,"Male",96,"Natural",.72],
            ["Female","watch",0,"Female",96,"Natural",.22],
            ["Walking","walk",.7,"Male",96,"Natural",.24],
            ["Feeding","graze",0,"Male",96,"Natural",.3],
            ["Pale juvenile","watch",0,"Female",18,"Pale",.3]
          ]){
            const g=genetics(spec,"abcdef01".repeat(4),0,false,{sex,months});g.coat=coat;
            const v=studio(host,spec,g,false,undefined,originalAnimal),a=v.model;
            if(a.meshes.length!==1||!a.meshes[0].isSkinnedMesh)throw Error("No real skinned surface");
            if(g.length&&(!a.crownRoot||JSON.stringify(measure(formation(spec,g)))!==JSON.stringify(g.metrics)))throw Error("Trophy geometry lost");
            Object.assign(a,{spec,genes:g,mode,velocity:speed,hurt:0,phase:.6,impacts:[],dir:1});
            for(let i=0;i<60;i++)a.fieldPose(a,1/60,trail,i/60,()=>0);
            const m=a.meshes[0];m.skeleton.update();a.root.updateMatrixWorld(true);
            let low=Infinity;for(let i=0;i<geometry.attributes.position.count;i++){m.getVertexPosition(i,point).applyMatrix4(m.matrixWorld);if(!point.toArray().every(Number.isFinite))throw Error("Nonfinite skin");low=Math.min(low,point.y)}
            if(low<-.065)throw Error("Below ground "+low);
            v.frame(yaw,.09);const card=document.createElement("section"),img=document.createElement("img");img.src=v.canvas.toDataURL();await img.decode();card.append(img,label);main.append(card);
            rows.push({label,low,unit:g.unit,coat});v.dispose();
          }
          return {counts,rows};
        }""",name)
        page.locator("main").screenshot(path=str(out/(name.lower()+"-original.jpg")))
        (out/(name.lower()+"-report.json")).write_text(json.dumps(result,indent=2))
        assert not errors,errors
        page.close()
    browser.close()
