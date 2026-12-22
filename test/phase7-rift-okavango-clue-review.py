"""Staged Rift/Okavango physical clue render test; no campaign launch or production review.
Run with GAME_URL against the integrated candidate. Artifacts show actual world render,
unobstructed or blocked proof attempts, and separate close-up asset views.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get("PHASE7_CLUE_REVIEW_DIR","phase7-rift-okavango-clue-review"))
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv("PHASE7_CHROMIUM",pw.chromium.executable_path),args=["--enable-unsafe-swiftshader","--no-sandbox"])
 page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
 errors=[]
 page.on("pageerror",lambda error:errors.append(str(error)))
 page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
 rows=page.evaluate("""async()=>{
  const T=await import('/vendor/three.module.min.js'),{world}=await import('/src/world.js'),{riftLandmarkScene}=await import('/src/v4RiftLandmarks.js'),{okavangoLandmarkScene}=await import('/src/v4OkavangoLandmarks.js');
  const {legacyClueDescriptors,cluePlacementCandidate,legacyClueField,createLegacyClueValidator,consumeLegacyClueWitness}=await import('/planning/v4LegacyClueField.js');
  const {legacyCampaignCatalog,legacyChapterCards}=await import('/planning/v4LegacyCampaignData.js');
  const catalogs=legacyCampaignCatalog(),allCards=legacyChapterCards();
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(844,390,false);
  const camera=new T.PerspectiveCamera(43,844/390,.025,900),rows=[];
  for(const d of legacyClueDescriptors().filter(d=>[1,2].includes(d.region))){
   const regionId=d.jobId.split(".")[0],catalog=catalogs.find(r=>r.id===regionId),cards=allCards[regionId].flatMap(c=>c.jobs);
   const scene=new T.Scene(),base=world(scene,d.region,0,false,undefined,true);
   scene.updateMatrixWorld(true);
   const clearSightline=(terrain,a,b)=>{const origin=new T.Vector3(a.x,a.y,a.z),delta=new T.Vector3(b.x,b.y,b.z).sub(origin),distance=delta.length();return !terrain.blocked(new T.Raycaster(origin,delta.normalize()),distance);};
   const layer=(d.region===1?riftLandmarkScene:okavangoLandmarkScene)(scene,base,d.site,catalog.sites[d.site],{clearSightline});
   if(!layer){rows.push({id:d.id,blocked:"authored-site"});continue;}
   const terrain=layer.world,pose={...layer.pose,checkedSightline:layer.sightlineChecked===true};
   const view={region:d.region,site:d.site,half:base.habitat.half,far:base.habitat.far,revision:"fixture-view-only",poseRevision:"fixture-landmark-pose",pose,reviewed:true};
   const candidate=cluePlacementCandidate(d,view,terrain);
   if(!candidate){rows.push({id:d.id,blocked:"placement"});continue;}
   const reviewed={...view,cluePlacements:{[d.id]:{...candidate,reviewed:true,placementRevision:"fixture-only"}}};
   const row=cards.find(r=>regionId+"."+r[0]===d.jobId);
   if(!row||row[2]!=="evidence"||row[3]!==d.species||row[4]!==d.site)throw Error("Wrong exact authored clue");
   const job={id:d.jobId,region:d.region,site:d.site,survey:true,readiness:"reviewed",objective:{protect:catalog.species,requirements:[{kind:"evidence",count:1,distinctBy:"evidenceId",where:{species:d.species,site:d.site,evidenceId:d.id}}]}};
   const field=legacyClueField({job,view:reviewed,scene,terrain,readView:()=>reviewed});
   if(!field){rows.push({id:d.id,blocked:"spawn"});continue;}
   const root=scene.children.at(-1),box=new T.Box3().setFromObject(root),center=box.getCenter(new T.Vector3());
   camera.position.set(pose.x,pose.y,pose.z);
   camera.fov=43;camera.lookAt(center);camera.updateProjectionMatrix();
   renderer.render(scene,camera);renderer.getContext().finish();
   const wide=renderer.domElement.toDataURL("image/jpeg",.87);
   camera.fov=44/8;camera.updateProjectionMatrix();
   // Multiple actual mesh points, no artificial hit collider.
   const targets=[center,...root.children.map(c=>new T.Box3().setFromObject(c).getCenter(new T.Vector3()))];
   let proof=null,visibleTargets=0,blockedTargets=0,stamp=0,aimed=null;
   for(const target of targets){
    camera.lookAt(target);camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(0,0),camera);
    const hit=ray.intersectObject(root,true).find(h=>h.object.isMesh&&h.object.visible&&h.distance>0);
    if(!hit)continue;
    if(terrain.blocked(ray,Math.max(0,hit.distance-.01))){blockedTargets++;continue;}
    visibleTargets++;field.reset();
    field.scan(camera,stamp,{glass:true});field.scan(camera,stamp+.35,{glass:true});
    proof=field.scan(camera,stamp+.7,{glass:true});stamp+=1;
    if(proof){aimed=target;break;}
   }
   if(aimed)camera.lookAt(aimed);else camera.lookAt(center);
   renderer.render(scene,camera);renderer.getContext().finish();
   const glass=renderer.domElement.toDataURL("image/jpeg",.9);
   const verified=!!proof&&createLegacyClueValidator(()=>reviewed)({},job,proof)&&consumeLegacyClueWitness(proof,job);
   // A clearly separate close view is art-review evidence, not an in-game sightline.
   camera.fov=38;camera.updateProjectionMatrix();camera.position.copy(center).add(new T.Vector3(1.5,1.0,2.6));camera.lookAt(center);
   renderer.render(scene,camera);renderer.getContext().finish();
   const close=renderer.domElement.toDataURL("image/jpeg",.9);
   rows.push({id:d.id,site:d.site,dry:!terrain.water(candidate.x,candidate.z),worldPoint:[candidate.x,candidate.z],pose,verified,visibleTargets,blockedTargets,triangles:renderer.info.render.triangles,wide,glass,close});
   field.dispose();layer.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});
  }
  renderer.dispose();return rows;
 }""")
 assert len(rows)==10 and not errors,errors
 for row in rows:
  for kind in ["wide","glass","close"]:
   data=row.pop(kind,None)
   if data:(out/f"{row['id']}-{kind}.jpg").write_bytes(base64.b64decode(data.split(",",1)[1]))
 (out/"review.json").write_text(json.dumps(rows,indent=2))
 print(json.dumps(rows,indent=2))
 browser.close()
 assert all(row.get("verified") and row.get("dry") for row in rows),"One or more real clue sightlines remain blocked; screenshots retained."
