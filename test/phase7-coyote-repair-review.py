"""Independent exact prior versus repaired review-only Coyote field-size, lighting and movement QA.
Existing Ohio field and source artwork, real inherited genes and spatial route,
actual 90-frame skinned geometry, game camera FOV and natural light only.
No new model registration, save, shot, or release approval.
"""
import base64
import json
import os
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

out=Path(os.getenv("COYOTE_REPAIR_REVIEW_DIR","coyote-repair-review"));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers="block")
    errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" and ("Shader" in m.text or "WebGL" in m.text) else None)
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    rows=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {GLTFLoader}=await import('./src/buck/loaders/GLTFLoader.js');
      const {expansionMammals}=await import('./src/v4ExpansionMammals.js');
      const {expansionMammalModels}=await import('./src/v4ExpansionMammalModels.js');
      const {expansionCandidateModel}=await import('./src/v4ExpansionCandidateRig.js');
      const {genetics}=await import('./src/genetics.js');
      const {ohioWorld}=await import('./src/ohioWorld.js');
      const {loadOhio}=await import('./src/assets.js');
      const {habitats}=await import('./src/landscape.js');
      const {conditions}=await import('./src/farm.js');
      const {ohioNavigationSpace,navigationSegmentClear,planNavigation,navigationPosition}=await import('./src/v4Navigation.js');
      const {makeEdgeProbe}=await import('./test/phase7-rig-review.js');
      const assets=await loadOhio();
      if(!assets.tree||!assets.sky||!assets.straw)throw Error("Missing original Ohio scenery");
      const Renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      const width=844,height=390;Renderer.setSize(width,height,false);
      const camera=new T.PerspectiveCamera(43,width/height,.025,180),rows=[];
      const getHex=buffer=>[...new Uint8Array(buffer)].map(b=>b.toString(16).padStart(2,'0')).join('');
      const name="Coyote",spec=expansionMammals.find(x=>x.name===name),old=expansionMammalModels[name];
      const draft=await (await fetch("./dev/model-intake/coyote-review/coyote-review-2.json")).json();
      for(const variant of ["prior","candidate"]){
        const candidate=variant==="candidate";
        const meta=candidate?{revision:draft.revision,sha256:draft.sha256}:old;
        const url=candidate?"./dev/model-intake/coyote-review/coyote-review-2.glb":"./src/assets/"+old.file;
        const bytes=await (await fetch(url)).arrayBuffer();
        const sha=getHex(await crypto.subtle.digest("SHA-256",bytes));
        if(sha!==meta.sha256)throw Error("Source hash differs "+variant);
        const asset=await new GLTFLoader().parseAsync(bytes,"./src/assets/expansion/");
        const scene=new T.Scene(),w={key:"6".repeat(32),seconds:0,bioSeconds:150,farm:{site:0,plots:habitats.map(()=>({}))}};
        const env=ohioWorld(scene,w,assets);env();
        const space=ohioNavigationSpace(0,env.ragdollObstacles(0)),pad=.5;
        const allowed=p=>navigationSegmentClear(p,p,space,pad)&&!env.water(p.x,p.z);
        const focusPoint=(p,y)=>new T.Vector3(p.x,env.height(p.x,p.z)+y,p.z);
        const eye=()=>new T.Vector3(0,env.height(0,0)+1.46,0);
        const shotCanvas=document.createElement("canvas");shotCanvas.width=width;shotCanvas.height=height;
        const shotCtx=shotCanvas.getContext("2d",{willReadFrequently:true});
        const render=()=>{scene.updateMatrixWorld(true);Renderer.render(scene,camera);Renderer.getContext().finish();
          if(Renderer.getContext().isContextLost())throw Error("WebGL context lost "+name);shotCtx.drawImage(Renderer.domElement,0,0);return shotCtx.getImageData(0,0,width,height).data;};
        const capture=()=>Renderer.domElement.toDataURL("image/png");
        const diff=(a,b)=>{let minX=width,minY=height,maxX=-1,maxY=-1,changed=0;
          for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>20){const k=i/4,x=k%width,y=Math.floor(k/width);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);changed++;}
          return {changed,width:maxX<0?0:maxX-minX+1,height:maxY<0?0:maxY-minY+1};};
        const frame=(a,p,lookHeight,fov)=>{
          camera.position.copy(eye());camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(focusPoint(p,lookHeight));
          const withAnimal=render(),image=capture();a.root.visible=false;const without=render();a.root.visible=true;
          return {...diff(withAnimal,without),image,fov,observerDistance:camera.position.distanceTo(focusPoint(p,lookHeight))};
        };
        const variants=[];
        function bodyProxy(a){
          a.root.updateMatrixWorld(true);const mesh=a.meshes[0],sk=mesh.skeleton;
          const tail=a.bone("Tail").getWorldPosition(new T.Vector3()),mid=a.bone("TailMid").getWorldPosition(new T.Vector3()),brush=a.bone("Brush").getWorldPosition(new T.Vector3()),direction=brush.clone().sub(mid).normalize();
          const brushIndex=sk.bones.indexOf(a.bone("Brush")),indices=mesh.geometry.attributes.skinIndex,weights=mesh.geometry.attributes.skinWeight;
          const v=new T.Vector3();let tip=0,maxX=-Infinity,brushCount=0;
          for(let i=0;i<mesh.geometry.attributes.position.count;i++){
            mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);maxX=Math.max(v.x,maxX);
            let influence=0;for(let k=0;k<4;k++)if(indices.getComponent(i,k)===brushIndex)influence+=weights.getComponent(i,k);
            if(influence>.5){tip=Math.max(tip,v.clone().sub(brush).dot(direction));brushCount++;}
          }
          const tailLength=tail.distanceTo(mid)+mid.distanceTo(brush)+Math.max(0,tip),bodyLength=maxX-tail.x;
          return {bodyLengthProxy:bodyLength,tailLengthProxy:tailLength,ratio:tailLength/bodyLength,brushCount};
        }
        for(const [label,sex,months,seed] of [["Adult male","Male",48,"ab".repeat(16)],["Adult female","Female",36,"bc".repeat(16)],["Juvenile","Female",6,"cd".repeat(16)]]){
          const g=genetics(spec,seed,0,false,{months,sex,month:5}),a=expansionCandidateModel(asset,scene,name,g,candidate?null:meta.revision);
          if(!a.reviewOnly||(candidate?a.bodyVersion!==undefined:a.bodyVersion!==meta.revision))throw Error("Review-only source gate failed");
          const p={x:0,z:-25};if(!allowed(p))throw Error("No genuine dry animal field position");
          a.root.position.set(p.x,0,p.z);a.root.rotation.y=0;Object.assign(a,{velocity:0,mode:"idle",phase:0,hurt:0,impacts:[]});
          a.fieldPose(a,.12,{step(){}},0,env.height);
          const box=new T.Box3().setFromObject(a.root,true),size=box.getSize(new T.Vector3()),look=(box.min.y+box.max.y)/2-env.height(p.x,p.z);
          const shots=[];
          for(const d of [25,50,90]){
            const q={x:0,z:-d};if(!allowed(q))throw Error("Blocked requested field range "+name+" "+d);
            a.root.position.x=q.x;a.root.position.z=q.z;a.fieldPose(a,.03,{step(){}},0,env.height);
            for(const fov of [43,44/8])shots.push({label,range:d,lighting:"Day",look,...frame(a,q,look,fov)});
          }
          w.seconds=105;env();const phase=conditions(w).phase,q={x:0,z:-25};
          a.root.position.x=q.x;a.root.position.z=q.z;a.fieldPose(a,.04,{step(){}},0,env.height);
          shots.push({label,range:25,lighting:phase,look,...frame(a,q,look,44/8)});
          w.seconds=0;env();
          for(const angle of [0,.72,-1.05,Math.PI]){
            a.root.rotation.y=angle;a.fieldPose(a,.03,{step(){}},0,env.height);
            shots.push({label,range:25,lighting:"Day",angle,look,...frame(a,q,look,44/12)});
          }
          a.root.rotation.y=0;a.fieldPose(a,.03,{step(){}},0,env.height);const morphology=bodyProxy(a);
          w.seconds=0;env();
          variants.push({label,genes:{age:g.age,sex:g.sex,coat:g.coat,unit:g.unit,frame:g.frame,chest:g.chest,kg:g.kg},size:size.toArray(),morphology,shots});
          a.dispose();
        }
        const genes=genetics(spec,"ab".repeat(16),0,false,{months:48,sex:"Male",month:5});
        const a=expansionCandidateModel(asset,scene,name,genes,candidate?null:meta.revision);
        a.root.position.set(-6,0,-28);a.root.rotation.y=0;Object.assign(a,{velocity:0,mode:"idle",phase:0,hurt:0,impacts:[]});
        const route=planNavigation({x:-6,z:-28},{x:10,z:-28},space,{padding:pad,cell:2,budget:5000});
        if(!route||route.length<2)throw Error("No actual physical movement lane "+name);
        const probe=makeEdgeProbe(a.meshes[0]),metrics=[],frames=[],feet=["HindL","HindR","ForeL","ForeR"];
        let t=0,travel=0,steps=0,previous=null,lastFeet=null;
        const stages=[["Walk",1.1,"walk"],["Run",3.1,"flee"],["Alert",0,"alert"]];
        for(const [stage,[label,speed,mode]] of stages.entries()){
          for(let i=0;i<30;i++){
            const dt=.05;t+=dt;travel+=speed*dt;
            const p=navigationPosition(route,travel),q={x:p.x,z:p.z};
            if(!allowed(q)||previous&&!navigationSegmentClear(previous,q,space,pad))throw Error("Animal motion left actual physical lane");
            if(previous&&Math.hypot(q.x-previous.x,q.z-previous.z)>.001)a.root.rotation.y=Math.atan2(-(q.z-previous.z),q.x-previous.x);
            a.root.position.x=q.x;a.root.position.z=q.z;Object.assign(a,{velocity:speed,mode});
            a.fieldPose(a,dt,{step(){steps++;}},t,env.height);
            const deformation=probe(),worldFeet=feet.map(n=>a.bone(n+"Foot").getWorldPosition(new T.Vector3()));
            const foot=worldFeet.map(b=>b.y-env.height(b.x,b.z));
            const lowFootSlip=lastFeet?worldFeet.map((b,k)=>foot[k]<.022&&lastFeet[k].clearance<.022?Math.hypot(b.x-lastFeet[k].x,b.z-lastFeet[k].z):null):[null,null,null,null];
            lastFeet=worldFeet.map((b,k)=>({x:b.x,z:b.z,clearance:foot[k]}));
            const mesh=a.meshes[0],v=new T.Vector3(),positions=mesh.geometry.attributes.position;
            let meshClearance=Infinity;
            if(i%3===0)for(let k=0;k<positions.count;k+=8){
              mesh.getVertexPosition(k,v).applyMatrix4(mesh.matrixWorld);
              meshClearance=Math.min(meshClearance,v.y-env.height(v.x,v.z));
            }
            metrics.push({stage:label,frame:i,travel,pos:q,foot,meshClearance:Number.isFinite(meshClearance)?meshClearance:null,lowFootSlip,...deformation});
            if([0,8,16,24,29].includes(i)){
              const box=new T.Box3().setFromObject(a.root,true),look=(box.min.y+box.max.y)/2-env.height(q.x,q.z);
              frames.push({stage:label,frame:i,t,...frame(a,q,look,44/8)});
            }
            previous=q;
          }
        }
        a.dispose();
        rows.push({name,variant,revision:meta.revision,sha,reviewOnly:true,sourceClips:asset.animations.map(v=>v.name),
          actualOhioScene:true,ordinaryFov:43,binocularFov:44/8,route,steps,variants,metrics,frames});
      }
      Renderer.dispose();return rows;
    }""")
    browser.close()
assert not errors,errors
for row in rows:
    slug="coyote-"+row["variant"]
    for variant in row["variants"]:
        tag=variant["label"].lower().replace(" ","-")
        for i,shot in enumerate(variant["shots"]):
            png=base64.b64decode(shot.pop("image").split(",",1)[1]);file=out/f"{slug}-{tag}-{i}.png";file.write_bytes(png);shot["file"]=file.name
    for i,shot in enumerate(row["frames"]):
        png=base64.b64decode(shot.pop("image").split(",",1)[1]);file=out/f"{slug}-motion-{i:02d}.png";file.write_bytes(png);shot["file"]=file.name
    sheet=Image.new("RGB",(844*2,390*3+22*3),"#20271d");draw=ImageDraw.Draw(sheet)
    for i,s in enumerate(row["variants"][0]["shots"][:6]):
        x=(i%2)*844;y=(i//2)*412
        with Image.open(out/s["file"]) as im:sheet.paste(im,(x,y))
        draw.text((x+6,y+394),f'{s["range"]}m FOV {s["fov"]}: {s["width"]}×{s["height"]}px',fill="#eee4cd")
    sheet.save(out/f"{slug}-field-scale.jpg",quality=87)
    sheet=Image.new("RGB",(422*5,(195+21)*3),"#20271d");draw=ImageDraw.Draw(sheet)
    for i,s in enumerate(row["frames"]):
        x=(i%5)*422;y=(i//5)*216
        with Image.open(out/s["file"]) as im:sheet.paste(im.resize((422,195),Image.Resampling.LANCZOS),(x,y))
        draw.text((x+6,y+197),f'{s["stage"]} {s["frame"]}',fill="#eee4cd")
    sheet.save(out/f"{slug}-actual-motion.jpg",quality=90)
    sheet=Image.new("RGB",(844*2,3*412),"#20271d");draw=ImageDraw.Draw(sheet)
    for i,variant in enumerate(row["variants"]):
        for j,s in enumerate([variant["shots"][1],variant["shots"][6]]):
            x=j*844;y=i*412
            with Image.open(out/s["file"]) as im:sheet.paste(im,(x,y))
            draw.text((x+6,y+394),f'{variant["label"]}, {s["lighting"]}, real 25m 8×',fill="#eee4cd")
    sheet.save(out/f"{slug}-age-sex-lighting.jpg",quality=90)
    assert len(row["metrics"])==90 and row["reviewOnly"] and row["steps"]>0,row["name"]
(out/"report.json").write_text(json.dumps(rows,indent=2))
print("Rendered exact prior and candidate Coyote Ohio field, sex/age/lighting, 12x field views and 180 actual skinned motion frames. Visual findings require manual review.")
