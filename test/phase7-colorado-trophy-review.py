"""Actual reused-model review for two staged Colorado trophy phenotypes.
Does not approve a complete campaign, new species registration or launch."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("PHASE7_COLORADO_TROPHY_REVIEW_DIR","phase7-colorado-trophy-review"));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv("PHASE7_CHROMIUM",pw.chromium.executable_path),args=["--enable-unsafe-swiftshader","--no-sandbox"])
 page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
 errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
 page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/test/phase7-clue-fixture.html"))
 rows=page.evaluate("""async()=>{
  const T=await import('/vendor/three.module.min.js'),{species}=await import('/src/game.js'),{fieldBuilder}=await import('/src/wildlife.js');
  const {coloradoRequiredTrophyDrafts}=await import('/planning/v4ColoradoTrophyData.js');
  const {renderedCrown}=await import('/src/v4RenderedCrown.js'),{measureCrownV1}=await import('/src/v4CrownMeasure.js'),{sameArchivedData}=await import('/src/v4ExpansionTrophyIdentity.js');
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(844,390,false);
  const camera=new T.PerspectiveCamera(39,844/390,.025,120),rows=[];
  for(const {profile} of coloradoRequiredTrophyDrafts(species).filter(r=>r.profile)){
   const spec=species.find(s=>s.name===profile.species),scene=new T.Scene();scene.background=new T.Color(0x74816e);
   scene.add(new T.HemisphereLight(0xfff5df,0x978771,1.8));const sun=new T.DirectionalLight(0xffebc8,2.4);sun.position.set(3,5,5);scene.add(sun);
   const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:0x6e7159}));floor.rotation.x=-Math.PI/2;floor.position.y=-.007;scene.add(floor);
   const build=await fieldBuilder([spec],{strict:true}),actor=Object.assign(build(scene,spec,false,profile.genes),{spec,genes:profile.genes,phase:0,velocity:0,mode:"idle"});
   const proof=renderedCrown(actor.crownRoot,spec,profile.genes);
   if(!proof||!sameArchivedData(measureCrownV1(proof.parts),profile.genes.metrics))throw Error("Rendered crown mismatch "+profile.id);
   const box=new T.Box3().setFromObject(actor.root),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
   const span=Math.max(2,size.x,size.y),images=[];
   function draw(label,dir,target=center){
    camera.position.copy(target).addScaledVector(dir.normalize(),span*2.1);camera.lookAt(target);
    renderer.render(scene,camera);renderer.getContext().finish();
    if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error("Model missing");
    images.push({label,img:renderer.domElement.toDataURL("image/jpeg",.92)});
   }
   draw("side",new T.Vector3(.3,.1,1));draw("front",new T.Vector3(1,.12,.4));
   const crownCenter=new T.Box3().setFromObject(actor.crownRoot).getCenter(new T.Vector3());
   draw("crown",new T.Vector3(.8,.25,1),crownCenter);
   actor.velocity=1.4;actor.mode="walk";
   for(let f=0;f<6;f++){
    if(actor.pose)actor.pose(f*.8,.9,0,0);
    else for(let j=0;j<10;j++)actor.fieldPose(actor,.05,{step(){}},f*.5+j*.05,()=>0);
    draw("walk-"+f,new T.Vector3(.2,.08,1));
   }
   const uniqueWalk=new Set(images.filter(x=>x.label.startsWith("walk")).map(x=>x.img)).size;
   rows.push({id:profile.id,bodyVersion:profile.bodyVersion,identity:profile.genes.seed,parts:proof.parts.length,split:proof.parts.some(p=>p.kind==="Split"),uniqueWalk,reviewed:false,images});
   actor.dispose();floor.geometry.dispose();floor.material.dispose();
  }
  renderer.dispose();return rows;
 }""")
 assert len(rows)==2 and not errors,errors
 for row in rows:
  for image in row.pop("images"):
   (out/f"{row['id']}-{image['label']}.jpg").write_bytes(base64.b64decode(image["img"].split(",",1)[1]))
 (out/"review.json").write_text(json.dumps(rows,indent=2))
 print(json.dumps(rows,indent=2),flush=True)
 browser.close()
 assert all(r["uniqueWalk"]>=4 for r in rows), "One or more model motions failed visual diversity."
