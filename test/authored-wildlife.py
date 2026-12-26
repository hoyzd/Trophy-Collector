"""Render actual authored wildlife field builders and saved trophy rigs."""
from pathlib import Path
import hashlib, json, math, os, struct
from playwright.sync_api import sync_playwright
out=Path(os.getenv("WILDLIFE_REVIEW","candidate-review"))
out.mkdir(exist_ok=True)
name=os.environ.get("SPECIES","Buffalo")
# Regenerate for comparison only. The browser must exercise the committed
# release asset, not a silently substituted temporary model.
if name not in {"Buffalo","Bushpig","Ostrich"}:
    raise ValueError("Unsupported authored candidate")
import subprocess, shutil
subprocess.run(["node","dev/build-authored-wildlife.mjs","--out",str(out),name],check=True)
generated=out/(name.lower()+"-v2.glb")
candidate=Path("src/assets/"+name.lower()+"-v2.glb")
assert generated.read_bytes()==candidate.read_bytes(), "Committed GLB differs from deterministic source"
manifest=json.loads((out/"authored-manifest.json").read_text())
assert len(manifest)==1 and manifest[0]["species"]==name
data=candidate.read_bytes()
assert len(data)<1800000, "Candidate exceeds mobile asset budget"
magic,version,size,json_size,json_type=struct.unpack_from("<4sIIII",data)
assert (magic,version,size,json_type)==(b"glTF",2,len(data),0x4E4F534A)
doc=json.loads(data[20:20+json_size])
bin_size,bin_type=struct.unpack_from("<II",data,20+json_size)
bin_start=28+json_size
assert bin_type==0x004E4942 and bin_start+bin_size==len(data)
assert doc["asset"]["extras"]["species"]==name
assert doc["asset"]["extras"]["license"]=="Original game asset"
assert all("uri" not in x for x in doc["buffers"]+doc["images"])
assert all(v.get("byteOffset",0)+v["byteLength"]<=bin_size for v in doc["bufferViews"])
p=doc["meshes"][0]["primitives"][0]
a=doc["accessors"]
attrs=p["attributes"]
n=a[attrs["POSITION"]]["count"]
joint_count=len(doc["skins"][0]["joints"])
assert joint_count==(14 if name=="Ostrich" else 19)
assert all(a[attrs[k]]["count"]==n for k in ("NORMAL","COLOR_0","JOINTS_0","WEIGHTS_0"))
assert 0<n<=65535
def start(key):
    v=a[key]
    return bin_start+doc["bufferViews"][v["bufferView"]].get("byteOffset",0)+v.get("byteOffset",0)
ix=a[p["indices"]]
assert ix["componentType"]==5123 and ix["count"]%3==0 and 0<ix["count"]//3<=48000
assert max(struct.unpack_from("<"+"H"*ix["count"],data,start(p["indices"])))<n
for i in range(n):
    w=struct.unpack_from("<4f",data,start(attrs["WEIGHTS_0"])+16*i)
    j=struct.unpack_from("<4B",data,start(attrs["JOINTS_0"])+4*i)
    assert all(math.isfinite(x) and 0<=x<=1 for x in w) and abs(sum(w)-1)<1e-5
    assert all(x<joint_count for x in j)
    xyz=struct.unpack_from("<3f",data,start(attrs["POSITION"])+12*i)
    assert all(math.isfinite(x) for x in xyz)
fingerprint={"species":name,"sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data),"triangles":ix["count"]//3,"vertices":n,"joints":joint_count}
assert all(fingerprint[key]==manifest[0][key] for key in ("species","sha256","bytes","triangles","vertices","joints"))
(out/(name.lower()+"-asset.json")).write_text(json.dumps(fingerprint,indent=2))
shutil.copyfile(candidate,out/(name.lower()+"-refined.glb"))
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":1280,"height":1080},device_scale_factor=1,service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/").rstrip("/")+"/style.css")
    report=page.evaluate("""async name=>{
      const T=await import('/vendor/three.module.min.js');
      const {species,regions,fresh,restore}=await import('/src/game.js');
      const {genetics}=await import('/src/genetics.js');
      const {formation,measure}=await import('/src/trophy.js');
      const {fieldBuilder,savedBuilder}=await import('/src/wildlife.js');
      const {studio}=await import('/src/studio.js');
      const {plan,deploy,harvest}=await import('/src/free.js');
      const {skinHit}=await import('/src/buck/field.js');
      const {validContact}=await import('/src/impact.js');
      const spec=species.find(s=>s.name===name),version=name.toLowerCase()+"-2",build=await fieldBuilder([spec]);
      document.body.innerHTML='<main></main><div id="stage"></div>';
      const css=document.createElement('style');css.textContent='body{margin:4px;background:#18241f;color:#eee;font:14px sans-serif}main{display:grid;grid-template-columns:repeat(2,620px);gap:8px}#stage{position:fixed;left:-1000px;width:620px;height:320px}img{width:100%;display:block}section{background:#23352e;padding-bottom:6px}';
      document.head.append(css);
      const main=document.querySelector("main"),host=document.querySelector("#stage"),point=new T.Vector3(),rows=[];
      for(const [label,mode,speed,sex,age,coat,yaw] of [
        ["Adult side","watch",0,"Male",84,"Natural",0],
        ["Adult three-quarter","watch",0,"Male",84,"Natural",.65],
        ["Adult front","watch",0,"Male",84,"Natural",Math.PI/2],
        ["Mature high-quality front","watch",0,"Male",name==="Buffalo"?132:120,"Natural",Math.PI/2],
        ["Walking","walk",.7,"Male",84,"Natural",.15],
        ["Running","flee",3.8,"Male",84,"Natural",.35],
        ["Feeding","graze",0,"Male",84,"Natural",.4],
        ["Drinking","drink",0,"Male",84,"Natural",.4],
        ["Alert","alert",0,"Male",84,"Natural",.4],
        ["Wounded","flee",2,"Male",84,"Natural",.4],
        ["Resting","rest",0,"Male",84,"Natural",.4],
        ["Female / natural","watch",0,"Female",72,"Natural",.55],
        ["Pale","watch",0,"Male",84,"Pale",.55],
        ["Leucistic","watch",0,"Male",84,"Leucistic",.55],
        ["Albino","watch",0,"Male",84,"Albino",.55],
        ["Melanistic","watch",0,"Male",84,"Melanistic",.55],
        ["Piebald","watch",0,"Male",84,"Piebald",.55],
        ["Juvenile","watch",0,"Male",15,"Natural",.2]
      ]){
        const g=label.startsWith("Mature high-quality")?Array.from({length:32},(_,i)=>genetics(spec,i.toString(16).padStart(32,"0"),0,false,{sex,months:age})).sort((a,b)=>b.score-a.score)[0]:genetics(spec,"ab".repeat(16),0,false,{sex,months:age});g.coat=coat;
        const before=JSON.stringify(g),view=studio(host,spec,g,false,undefined,build),a=view.model;
        if(a.bodyVersion!==version||!a.meshes[0]?.isSkinnedMesh)throw Error("Classic fallback");
        if(g.length){
          if(a.crownRoot.children.filter(o=>o.isMesh).length!==formation(spec,g).length)throw Error("Wrong trophy parts");
          if(JSON.stringify(measure(formation(spec,g)))!==JSON.stringify(g.metrics))throw Error("Trophy measurements changed");
        }
        Object.assign(a,{spec,genes:g,mode,velocity:speed,phase:.3,hurt:label==="Wounded"?.21:0,impacts:[],dir:1});
        for(let i=0;i<60;i++)a.fieldPose(a,1/60,{step(){}},i/60,()=>0);
        a.root.updateMatrixWorld(true);
        let low=Infinity;const m=a.meshes[0];m.skeleton.update();
        for(let i=0;i<m.geometry.attributes.position.count;i++){
          m.getVertexPosition(i,point).applyMatrix4(m.matrixWorld);
          if(!point.toArray().every(Number.isFinite))throw Error("Nonfinite skin");
          low=Math.min(low,point.y);
        }
        if(low<-.06)throw Error("Ground penetration "+label+" "+low);
        if(JSON.stringify(g)!==before)throw Error("Mutation of phenotype");
        view.frame(yaw,.09);
        const card=document.createElement("section"),img=document.createElement("img");img.src=view.canvas.toDataURL();await img.decode();card.append(img,label);main.append(card);
        const headHeight=a.head.getWorldPosition(new T.Vector3()).y/g.unit;
        const spineHeight=m.skeleton.bones.find(b=>b.name==="Spine").getWorldPosition(new T.Vector3()).y/g.unit;
        if(!Number.isFinite(headHeight+spineHeight))throw Error("Nonfinite pose landmarks");
        rows.push({label,mode,sex,coat,age,headHeight,spineHeight,vertices:m.geometry.attributes.position.count,low,bodyVersion:a.bodyVersion,score:g.score,metrics:g.metrics??null});
        view.dispose();
      }
      const neutral=rows.find(r=>r.label==="Adult side"),feed=rows.find(r=>r.label==="Feeding"),drink=rows.find(r=>r.label==="Drinking"),rest=rows.find(r=>r.label==="Resting");
      if(feed.headHeight>=neutral.headHeight-.15||drink.headHeight>=neutral.headHeight-.15)throw Error("No meaningful head reach");
      if(rest.spineHeight>=neutral.spineHeight-.10)throw Error("No meaningful resting crouch");
      // Verify intermediate frames, not just isolated end poses.
      const transitionGenes=genetics(spec,"ab".repeat(16),0,false,{sex:"Male",months:84}),transitionScene=new T.Scene();
      const transition=build(transitionScene,spec,false,transitionGenes);
      const tm=transition.meshes[0],ground=(x,z)=>.06*x+.025*z;
      Object.assign(transition,{spec,genes:transitionGenes,mode:"watch",velocity:0,phase:0,hurt:0,impacts:[],dir:1});
      let elapsed=0,transitionLow=Infinity;
      for(const [mode,velocity] of [["walk",.9],["rest",0],["graze",0],["alert",0],["flee",3],["watch",0]]){
        Object.assign(transition,{mode,velocity});
        for(let i=0;i<45;i++){
          elapsed+=1/60;
          transition.fieldPose(transition,1/60,null,elapsed,ground);
          if(i%15!==14)continue;
          transition.root.updateMatrixWorld(true);tm.skeleton.update();
          for(let j=0;j<tm.geometry.attributes.position.count;j+=3){
            tm.getVertexPosition(j,point).applyMatrix4(tm.matrixWorld);
            if(!point.toArray().every(Number.isFinite))throw Error("Nonfinite transition "+mode);
            transitionLow=Math.min(transitionLow,point.y-ground(point.x,point.z));
          }
        }
      }
      if(transitionLow<-.10)throw Error("Pose transition ground penetration "+transitionLow);
      transition.dispose();
      rows.push({label:"Rest-to-run transition",transitionLow});
      // Actual slow grazing must articulate the feet while the head is down,
      // then lift the head on the AI's individual scan interval.
      const grazer=build(new T.Scene(),spec,false,transitionGenes);
      Object.assign(grazer,{spec,genes:transitionGenes,mode:"graze",velocity:.28,phase:0,hurt:0,impacts:[],dir:1});
      const gm=grazer.meshes[0],foot=gm.skeleton.bones.find(b=>b.name==="HindLFoot"),trailPoints=[];
      let min=Infinity,max=-Infinity;
      for(let i=0;i<180;i++){
        grazer.fieldPose(grazer,1/60,{step(){trailPoints.push(i)}},i/60,()=>0);
        min=Math.min(min,foot.rotation.z);max=Math.max(max,foot.rotation.z);
      }
      const down=grazer.head.getWorldPosition(new T.Vector3()).y/transitionGenes.unit;
      if(max-min<.015||!trailPoints.length)throw Error("Moving grazing has frozen feet");
      Object.assign(grazer,{velocity:0,grazeScan:true});
      for(let i=0;i<90;i++)grazer.fieldPose(grazer,1/60,null,3+i/60,()=>0);
      const up=grazer.head.getWorldPosition(new T.Vector3()).y/transitionGenes.unit;
      if(up<down+.15)throw Error("Grazing scan does not raise head");
      grazer.dispose();rows.push({label:"Moving grazing and scan",footRange:max-min,contacts:trailPoints.length,down,up});
      if(name!=="Ostrich"){
        // Measure the deformed hoof and muzzle surfaces, not the root.
        // A low overall minimum alone passes even when standing on the nose.
        for(const [seed,sex,months,slope] of [["5","Male",84,0],["8","Female",60,.055],["1","Male",16,-.04]]){
          const genes=genetics(spec,seed.repeat(32),0,false,{sex,months});
          const actor=build(new T.Scene(),spec,false,genes),mesh=actor.meshes[0];
          const ground=(x,z)=>x*slope+z*slope*.45;
          const pos=mesh.geometry.attributes.position,soles=[],snout=[];
          for(let j=0;j<pos.count;j++){
            if(pos.getY(j)<.125)soles.push(j);
            if(pos.getX(j)>(name==="Buffalo"?1:.9))snout.push(j);
          }
          const height=indices=>{
            let low=Infinity;
            for(const j of indices){
              mesh.getVertexPosition(j,point).applyMatrix4(mesh.matrixWorld);
              low=Math.min(low,(point.y-ground(point.x,point.z))/genes.unit);
            }
            return low;
          };
          Object.assign(actor,{spec,genes,phase:.3,hurt:0,impacts:[],dir:1});
          let clock=0,worstSupport=0,worstReach=0,worstFold=0;
          for(const mode of ["feed","drink","graze","alert"]){
            Object.assign(actor,{mode,velocity:mode==="graze"?.28:0});
            for(let i=0;i<36;i++){
              actor.fieldPose(actor,.05,null,clock+=.05,ground);
              mesh.skeleton.update();
              worstSupport=Math.max(worstSupport,Math.abs(height(soles)));
              if(i>=28&&mode!=="alert")worstReach=Math.max(worstReach,height(snout));
              if(mode==="feed"||mode==="drink")for(const b of mesh.skeleton.bones)
                if(b.name.endsWith("Knee"))worstFold=Math.max(worstFold,Math.abs(b.rotation.z));
            }
          }
          const result={label:"Feeding support",sex,months,slope,worstSupport,worstReach,worstFold};
          if(!(worstSupport<.035&&worstReach<.08&&worstFold<.55))throw Error(JSON.stringify(result));
          rows.push(result);actor.dispose();
        }
      }
      // Multiple animals share immutable geometry, not bone or pigment state.
      const herdScene=new T.Scene(),firstGenes=genetics(spec,"11".repeat(16),0,false,{sex:"Male",months:84}),secondGenes=genetics(spec,"22".repeat(16),0,false,{sex:"Female",months:72});
      firstGenes.coat="Natural";secondGenes.coat="Albino";
      const first=build(herdScene,spec,false,firstGenes),second=build(herdScene,spec,false,secondGenes);
      const fm=first.meshes[0],sm=second.meshes[0];
      if(fm.geometry!==sm.geometry||fm.skeleton===sm.skeleton||fm.material===sm.material)throw Error("Herd resource isolation");
      if(fm.skeleton.bones.some((b,i)=>b===sm.skeleton.bones[i]))throw Error("Shared individual bone");
      Object.assign(first,{spec,genes:firstGenes,mode:"walk",velocity:1.3,phase:0,hurt:0,impacts:[],dir:1});
      Object.assign(second,{spec,genes:secondGenes,mode:"watch",velocity:0,phase:0,hurt:0,impacts:[],dir:1});
      first.root.position.set(2,0,1);second.root.position.set(-2,0,1);
      const terrain=(x,z)=>.09*x-.04*z,tracks=[];
      second.fieldPose(second,0,null,0,terrain);
      const secondPose=sm.skeleton.bones.map(b=>b.quaternion.toArray());
      for(let i=0;i<120;i++)first.fieldPose(first,1/60,{step(actor,p){tracks.push({x:p.x,y:p.y,z:p.z})}},i/60,terrain);
      if(JSON.stringify(secondPose)!==JSON.stringify(sm.skeleton.bones.map(b=>b.quaternion.toArray())))throw Error("Animating one animal changed another");
      if(!tracks.length||tracks.some(p=>!Number.isFinite(p.x+p.y+p.z)||p.y<terrain(p.x,p.z)-.10))throw Error("Invalid terrain track contacts");
      fm.skeleton.update();let slopeLow=Infinity;
      for(let i=0;i<fm.geometry.attributes.position.count;i++){
        fm.getVertexPosition(i,point).applyMatrix4(fm.matrixWorld);
        slopeLow=Math.min(slopeLow,point.y-terrain(point.x,point.z));
      }
      if(slopeLow<-.08)throw Error("Uneven terrain penetration "+slopeLow);
      first.dispose();
      second.fieldPose(second,1/60,null,2.1,terrain);
      second.dispose();
      rows.push({label:"Shared herd / uneven terrain",trackCount:tracks.length,slopeLow});
      // Exercise a small real herd with shared buffers and varied locomotion.
      const stressScene=new T.Scene(),stress=[];
      for(let i=0;i<8;i++){
        const g=genetics(spec,(i+40).toString(16).repeat(16),0,false,{sex:i%2?"Female":"Male",months:i%3?84:20});
        const a=build(stressScene,spec,false,g);
        Object.assign(a,{spec,genes:g,mode:i%4===0?"rest":i%4===1?"graze":"walk",velocity:i%4<2?0:1.2,phase:i*.47,hurt:0,impacts:[],dir:1});
        a.root.position.set(i*2.1,0,(i%2)*3);
        stress.push(a);
      }
      const geometry=stress[0].meshes[0].geometry;
      if(stress.some(a=>a.meshes[0].geometry!==geometry))throw Error("Herd duplicates immutable geometry");
      if(new Set(stress.map(a=>a.meshes[0].skeleton)).size!==8)throw Error("Herd shares individual skeletons");
      const started=performance.now();
      for(let frame=0;frame<30;frame++)for(const a of stress)a.fieldPose(a,1/30,null,frame/30,ground);
      const elapsedMs=performance.now()-started;
      if(stress.some(a=>!a.root.position.toArray().every(Number.isFinite)))throw Error("Invalid stress pose");
      let geometryDisposals=0;
      geometry.addEventListener("dispose",()=>geometryDisposals++);
      for(const a of stress.slice(0,-1))a.dispose();
      if(geometryDisposals!==0)throw Error("Shared geometry disposed while herd still uses it");
      stress.at(-1).fieldPose(stress.at(-1),1/30,null,1.1,ground);
      stress.at(-1).dispose();
      if(geometryDisposals!==1)throw Error("Last herd member did not release shared geometry");
      rows.push({label:"Eight-animal mixed activity stress",actors:8,frames:30,elapsedMs});
      const g=genetics(spec,"cd".repeat(16),0,false,{sex:"Male",months:84}),scene=new T.Scene(),a=build(scene,spec,false,g);
      Object.assign(a,{spec,genes:g,mode:"watch",velocity:0,phase:0,hurt:0,impacts:[],dir:1});
      a.fieldPose(a,0,null,0,()=>0);a.root.updateMatrixWorld(true);
      const ray=new T.Raycaster(a.root.localToWorld(a.torso.position.clone()).add(new T.Vector3(0,0,6)),new T.Vector3(0,0,-1)),hit=ray.intersectObjects(a.meshes,false)[0];
      if(!hit)throw Error("No actual skin hit");
      const result=skinHit(a,hit,ray.ray.direction),path=[];
      for(let n=result.part;n!==a.root;n=n.parent){if(!n.parent)throw Error("Missing anchor");path.unshift(n.parent.children.indexOf(n))}
      const impact={...result.path,path,point:result.point.toArray(),direction:ray.ray.direction.clone().transformDirection(a.root.matrixWorld.clone().invert()).toArray(),contact:a.root.worldToLocal(hit.point.clone()).toArray()};
      if(!validContact(impact))throw Error("Invalid contact");
      const state=fresh(),h=plan(state,regions.findIndex(r=>r.includes(spec)),[],0);
      if(!deploy(state.freeHunt,h))throw Error("Cannot deploy");
      a.zones=[impact.zone];a.impacts=[impact];
      if(!harvest(state.freeHunt,h,a,24))throw Error("Harvest failed");
      const saved=restore(JSON.stringify(state)).freeHunt.harvests.at(-1);
      if(saved.bodyVersion!==version||JSON.stringify(saved.impacts)!==JSON.stringify([impact]))throw Error("Saved contact mismatch");
      const archived=await savedBuilder(spec,version,true),v=studio(host,spec,saved.genes,false,undefined,archived);
      if(path.reduce((n,i)=>n?.children[i],v.model.root)?.name!==result.part.name)throw Error("Archived rig anchor mismatch");
      v.dispose();
      for(let i=0;i<100;i++)a.collapse(a,1/60,()=>0);
      if(!a.settled)throw Error("Collapse not settled");
      a.root.updateMatrixWorld(true);
      const fallen=a.meshes[0];fallen.skeleton.update();
      let settledLow=Infinity;
      for(let i=0;i<fallen.geometry.attributes.position.count;i++){
        fallen.getVertexPosition(i,point).applyMatrix4(fallen.matrixWorld);
        settledLow=Math.min(settledLow,point.y);
      }
      if(settledLow<-.06||settledLow>.10)throw Error("Settled body has no valid ground contact "+settledLow);
      a.dispose();
      if(name==="Ostrich"){
        const legacyBuilder=await savedBuilder(spec,"ostrich-1",true);
        const legacy=studio(host,spec,g,false,undefined,legacyBuilder);
        if(!legacy.model.meshes[0]?.isSkinnedMesh||legacy.model.meshes[0].skeleton.bones.length!==13)throw Error("Legacy ostrich revision was replaced");
        legacy.dispose();
      }
      rows.push({label:"Settled body / legacy archive",settledLow});
      return rows;
    }""",name)
    assert not errors,errors
    page.locator("main").screenshot(path=str(out/(name.lower()+"-authored.jpg")))
    (out/(name.lower()+"-authored.json")).write_text(json.dumps(report,indent=2))
    browser.close()
