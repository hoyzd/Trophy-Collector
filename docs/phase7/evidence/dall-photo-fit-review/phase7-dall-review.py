"""Exact review-only permanent caprid sources, actual terrain, actual inherited
physical horn paths, two mobile viewports and continuous age/sex motion.
No public route, harvest, campaign readiness or production registration claim.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('DALL_REVIEW_DIR','candidate-output/dall-review/browser'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers='block')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 page.goto(os.getenv('GAME_URL','http://127.0.0.1:3095/'))
 rows=page.evaluate('''async({modelPath,viewports,reviewSite,selected,species,regionId,diagnostics})=>{
  const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
  const {expansionCandidateModel}=await import('/src/v4ExpansionCandidateRig.js'),{crown}=await import('/src/anatomy.js');
  const {measure,formation}=await import('/src/trophy.js'),{genetics,validGenes}=await import('/src/genetics.js');
  const {expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js'),{wildlifeRevision}=await import('/src/v4WildlifeFoundation.js');
  const {dallReviewAxes}=await import('/src/v4DallReviewHorn.js'),{chamoisReviewAxes}=await import('/src/v4ChamoisReviewHorn.js'),{argaliReviewAxes}=await import('/src/v4ArgaliReviewHorn.js'),{markhorReviewAxes}=await import('/src/v4MarkhorReviewHorn.js'),axesFor=species==='Markhor'?markhorReviewAxes:species==='Argali'?argaliReviewAxes:species==='Chamois'?chamoisReviewAxes:dallReviewAxes,{renderedCrown}=await import('/src/v4RenderedCrown.js');
  const {capturePhenotype}=await import('/src/v4Phenotype.js'),{makeEdgeProbe}=await import('/test/phase7-rig-review.js');
  const {world}=await import('/src/world.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js');
  const {visitorWeather}=await import('/src/v4Habitat.js'),{navigationSegmentClear,planNavigation,navigationPosition}=await import('/src/v4Navigation.js');
  const meta=await (await fetch(modelPath+'.json')).json(),bytes=await (await fetch(modelPath+'.glb')).arrayBuffer();
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(v=>v.toString(16).padStart(2,'0')).join('');
  if(sha!==meta.sha256||meta.liveRegistration!==false||meta.visualAcceptance!==false)throw Error('Exact review-only Dall body required');
  const asset=await new GLTFLoader().parseAsync(bytes,'/dev/model-intake/dall-sheep-review/'),scenery=await loadExpansionScenery(),spec=expansionSpeciesReview[species],region=regionSlot(regionId),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),out=[];
  for(const [width,height] of viewports){
   renderer.setSize(width,height,false);
   const scene=new T.Scene(),terrain=world(scene,region,0,false,scenery,true,{id:regionId,site:reviewSite});
   terrain.setWeather(visitorWeather(region,regionId+'/'+reviewSite,330,6));terrain(.2);
   const space={bounds:{minX:-terrain.habitat.half,maxX:terrain.habitat.half,minZ:-terrain.habitat.far,maxZ:-2},obstacles:terrain.obstacles,water:terrain.water};
   const eye=new T.Vector3(0,terrain.height(0,0)+1.46,0),ray=new T.Raycaster();
   let q,route;
   for(let z=-20;z>=-54&&!q;z-=2)for(const x of [0,-2,2,-4,4,-6,6,-10,10]){
    const here={x,z},there={x:x+10,z},focus=new T.Vector3(x,terrain.height(x,z)+.7,z),v=focus.clone().sub(eye);ray.set(eye,v.clone().normalize());
    if(navigationSegmentClear(here,there,space,.7)&&!terrain.blocked(ray,v.length()-.2)){
     const path=planNavigation(here,there,space,{padding:.7,cell:2,budget:4000});if(path&&path.length>=2){q=here;route=path;break;}
    }
   }
   if(!q)throw Error('No genuine dry visible Dall sheep position and travel lane on actual region terrain');
   const camera=new T.PerspectiveCamera(43,width/height,.025,180);camera.position.copy(eye);
   for(const [label,sex,months,seed] of [['Adult male','Male',96,'0123456789abcdef0123456789abcdef'],['Adult female','Female',72,'dc'.repeat(16)],['Juvenile','Male',12,'0123456789abcdef0123456789abcdef']]){
    if(selected&&label!==selected)continue;
    const g=genetics(spec,seed,0,false,{months,sex,month:7,year:3,generatorVersion:wildlifeRevision});
    if(!validGenes(g))throw Error('Invalid inherited Dall genes');
    const a=expansionCandidateModel(asset,scene,spec.name,g);
    if(!a.reviewOnly||a.bodyVersion!==undefined)throw Error('Dall review body registered unexpectedly');
    const parts=formation(spec,g),horns=crown(a.head,spec,g),axes=axesFor(g);horns.scale.set(...axes.map(v=>.01/v));
    const proof=renderedCrown(horns,spec,g),captured=proof&&capturePhenotype(spec,g,{bodyVersion:meta.revision,parts:proof.parts});
    if(!captured||JSON.stringify(captured.metrics)!==JSON.stringify(g.metrics))throw Error('Actual rendered Dall crown measurement mismatch');
    a.root.position.set(q.x,0,q.z);a.root.rotation.y=0;Object.assign(a,{velocity:0,mode:'idle',phase:0,hurt:0,impacts:[]});
    let contacts=0,t=0,travel=0;a.fieldPose(a,.12,{step(){contacts++;}},0,terrain.height);
    const body=a.meshes[0],rigidStart=body.geometry.attributes.position.count-(meta.ears??[]).reduce((n,e)=>n+e.vertices,0),probe=makeEdgeProbe(body,{...(meta.ears?.length?{rigidDetailStart:rigidStart,rigidRestPose:true}:{}),diagnostics});
    scene.updateMatrixWorld(true);
    const exactLengths=parts.map(p=>{const path=p.path.map(v=>horns.localToWorld(new T.Vector3(...v)));return 100*path.slice(1).reduce((n,v,i)=>n+v.distanceTo(path[i]),0);});
    if(Math.abs(Math.max(...exactLengths)-g.length)>Math.max(.5,g.length*.02))throw Error('Rendered Dall horn physical length mismatch');
    const roots=parts.map((p,i)=>horns.localToWorld(new T.Vector3(...p.path[0])).distanceTo(a.head.localToWorld(new T.Vector3(...meta.reviewRootsHeadCm[i].map(v=>v*.01)))));
    if(Math.max(...roots)>.003)throw Error('Dall measured source socket not seated');
    const frames=[],metrics=[],feet=['HindLFoot','HindRFoot','ForeLFoot','ForeRFoot'].map(x=>a.bone(x));let prev=null;
    function render(stage,fov,angle){
     a.root.rotation.y=angle;a.root.updateMatrixWorld(true);
     const target=new T.Box3().setFromObject(a.root,true).getCenter(new T.Vector3());camera.position.copy(eye);camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(target);
     renderer.render(scene,camera);renderer.getContext().finish();if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Actual region render unavailable');
     return {stage,fov,angle,image:renderer.domElement.toDataURL('image/jpeg',.92),triangles:renderer.info.render.triangles};
    }
    for(const fov of [43,5.5,3.66])for(const angle of [0,.85])frames.push(render('Field',fov,angle));
    a.root.rotation.y=0;
    for(const [stage,speed,mode] of [['Walk',1.1,'walk'],['Run',3.1,'flee'],['Alert',0,'alert']]){
     for(let i=0;i<30;i++){
      travel+=speed*.05;t+=.05;const p=navigationPosition(route,travel);if(!p||!navigationSegmentClear({x:p.x,z:p.z},{x:p.x,z:p.z},space,.65))throw Error('Dall motion leaves genuine dry route');
      a.root.position.x=p.x;a.root.position.z=p.z;Object.assign(a,{velocity:speed,mode});a.fieldPose(a,.05,{step(){contacts++;}},t,terrain.height);
      const foot=feet.map(b=>b.getWorldPosition(new T.Vector3())),clear=foot.map(v=>v.y-terrain.height(v.x,v.z));
      const lowFootSlip=prev?foot.map((v,k)=>clear[k]<.035&&prev[k].clear<.035?Math.hypot(v.x-prev[k].x,v.z-prev[k].z):null):[null,null,null,null];
      prev=foot.map((v,k)=>({x:v.x,z:v.z,clear:clear[k]}));
      let meshClearance=null;
      if(i%3===0){const v=new T.Vector3(),attr=body.geometry.attributes.position;let min=Infinity;for(let k=0;k<attr.count;k+=8){body.getVertexPosition(k,v).applyMatrix4(body.matrixWorld);min=Math.min(min,v.y-terrain.height(v.x,v.z));}meshClearance=min;}
      metrics.push({stage,frame:i,travel,foot:clear,lowFootSlip,meshClearance,...probe()});
      if([0,12,24,29].includes(i))frames.push({...render(stage,3.66,0),frame:i});
     }
    }
    const focus=a.head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.04,0));
    for(const angle of [.3,1.4,2.6]){
     camera.position.copy(focus).add(new T.Vector3(Math.cos(angle)*1.2,.15,Math.sin(angle)*1.2));camera.fov=29;camera.updateProjectionMatrix();camera.lookAt(focus);
     renderer.render(scene,camera);renderer.getContext().finish();frames.push({stage:'Close',angle,image:renderer.domElement.toDataURL('image/jpeg',.94)});
    }
    out.push({label,width,height,sha,reviewOnly:true,registered:false,actualTerrain:true,site:reviewSite,position:q,route,identity:g.seed,age:g.age,sex:g.sex,pathMetrics:measure(parts),renderedLengths:exactLengths,rootSeatErrorM:roots,annuli:parts[0].annuli,turns:parts[0].turns??null,contacts,metrics,frames});
    for(const mesh of horns.children)mesh.geometry.dispose();horns.removeFromParent();a.dispose();
   }
  }
  renderer.dispose();return out;
 }''',{'modelPath':os.getenv('DALL_CANDIDATE_PATH','/dev/model-intake/dall-sheep-review/dall-sheep-review-6'),'viewports':json.loads(os.getenv('REVIEW_VIEWPORTS','[[844,390],[568,320]]')),'reviewSite':int(os.getenv('REVIEW_SITE','3')),'selected':os.getenv('REVIEW_ONLY_FIXTURE',''),'species':os.getenv('REVIEW_CAPRID','Dall sheep'),'regionId':os.getenv('REVIEW_REGION','alaska'),'diagnostics':os.getenv('REVIEW_DIAGNOSTICS','')=='1'})
 version=browser.version;browser.close()
assert not errors,errors
assert os.getenv("REVIEW_ONLY_FIXTURE","") in ("","Adult male","Adult female","Juvenile")
assert len(rows)==len(json.loads(os.getenv("REVIEW_VIEWPORTS","[[844,390],[568,320]]")))*(1 if os.getenv("REVIEW_ONLY_FIXTURE") else 3)
for row in rows:
 slug=row['label'].lower().replace(' ','-')+'-'+str(row['width']);row['browserVersion']=version
 for i,frame in enumerate(row['frames']):
  file=f'{slug}-{i:02d}.jpg';(out/file).write_bytes(base64.b64decode(frame.pop('image').split(',',1)[1]));frame['file']=file
 assert len(row['metrics'])==90 and row['contacts']>0;row['violations']=sum(f['requiresRepair'] for f in row['metrics']);row['worstZone']=max(max(f['deformableZoneStretchP99'].values()) for f in row['metrics']);row['maxRigid']=max(f['rigidDetailMax'] for f in row['metrics'])
(out/'report.json').write_text(json.dumps(rows,indent=2)+'\n')
print(json.dumps([{k:r[k] for k in ['label','width','violations','worstZone','maxRigid','turns','rootSeatErrorM']} for r in rows],indent=2))
