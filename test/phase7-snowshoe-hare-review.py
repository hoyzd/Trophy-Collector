"""Staged original Snowshoe hare, real Colorado terrain and shared inherited
identity/seasonal molt, actual continuous field pose. No released model claim.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('HARE_REVIEW_DIR','candidate-output/hare-browser'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--enable-unsafe-swiftshader','--no-sandbox'])
 page=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers='block');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('Shader' in m.text or 'WebGL' in m.text) else None)
 page.goto(os.getenv('GAME_URL','http://127.0.0.1:3202/'))
 rows=page.evaluate('''async({only,viewports,physicalRoute})=>{
  const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js');
  const {authoredWildlife}=await import('/src/authoredWildlife.js'),{genetics,validGenes}=await import('/src/genetics.js'),{expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js');
  const {makeEdgeProbe}=await import('/test/phase7-rig-review.js'),{world}=await import('/src/world.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js'),{visitorWeather}=await import('/src/v4Habitat.js'),{navigationSegmentClear,planNavigation,navigationPosition,navigationLength}=await import('/src/v4Navigation.js');
  const base='/dev/model-intake/snowshoe-hare-review/snowshoe-hare-original';const manifest=await(await fetch(base+'.json')).json(),bytes=await(await fetch(base+'.glb')).arrayBuffer();
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');if(sha!==manifest.sha256)throw Error('Wrong exact review model');
  const asset=await new GLTFLoader().parseAsync(bytes,'/dev/model-intake/snowshoe-hare-review/'),spec=expansionSpeciesReview['Snowshoe hare'],scenery=await loadExpansionScenery(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),results=[];
  const fur=await new T.TextureLoader().loadAsync('/dev/model-intake/authored-textures/marmot-fur.webp');fur.wrapS=fur.wrapT=T.RepeatWrapping;
  const seed='ab'.repeat(16),variants=[['Male summer',seed,'Male',30,6],['Same male winter',seed,'Male',30,1],['Female summer','bc'.repeat(16),'Female',30,6],['Juvenile summer','cd'.repeat(16),'Female',3,6]];
  for(const [width,height] of viewports){
   renderer.setSize(width,height,false);const scene=new T.Scene(),region=regionSlot('colorado'),terrain=world(scene,region,0,false,scenery,true,{id:'colorado',site:3});terrain.setWeather(visitorWeather(region,'colorado/3',330,6));terrain(.2);
   const space={bounds:{minX:-terrain.habitat.half,maxX:terrain.habitat.half,minZ:-terrain.habitat.far,maxZ:-2},obstacles:terrain.obstacles,water:terrain.water};const eye=new T.Vector3(0,terrain.height(0,0)+1.46,0),ray=new T.Raycaster();let q;
   for(let z=-10;z>=-30&&!q;z-=2)for(const x of [0,-2,2,-4,4,-6,6,-8,8]){const p={x,z},look=new T.Vector3(x,terrain.height(x,z)+.16,z),dir=look.clone().sub(eye);ray.set(eye,dir.clone().normalize());if(navigationSegmentClear(p,p,space,.35)&&!terrain.blocked(ray,dir.length()-.05)){q=p;break;}}
   if(!q)throw Error('No actual dry visible Colorado hare point');
   let route=null;
   if(physicalRoute){for(const delta of [6,-6,8,-8,5,-5]){const goal={x:q.x+delta,z:q.z};const test=planNavigation(q,goal,space,{padding:.35,cell:1,budget:6000});if(test&&navigationLength(test)>4.3){route=test;break;}}if(!route)throw Error('No actual dry continuous small wildlife route');}
   const camera=new T.PerspectiveCamera(43,width/height,.022,150);camera.position.copy(eye);
   for(const [label,id,sex,months,month] of variants){
    if(only&&label!==only)continue;
    const genes=genetics(spec,id,0,false,{sex,months,month,generatorVersion:2});if(!validGenes(genes))throw Error('Invalid genes');
    let blocked=false;try{authoredWildlife(asset,scene,spec,false,genes)}catch{blocked=true}if(!blocked)throw Error('Unknown model admitted without review flag');
    genes.reviewOnly=true;genes.reviewFurTexture=fur;const a=authoredWildlife(asset,scene,spec,false,genes);if(!a.reviewOnly||a.crownRoot)throw Error('Invalid staged hare');
    a.root.position.set(q.x,0,q.z);a.root.rotation.y=0;Object.assign(a,{velocity:0,mode:'idle',phase:0,hurt:0,impacts:[]});let t=0,steps=0,travel=0,previous={...q};
    a.fieldPose(a,.12,{step(){steps++;}},t,terrain.height);const probe=makeEdgeProbe(a.meshes[0],{diagnostics:true}),frames=[],metrics=[];
    const render=(stage,angle,fov,close=false)=>{if(!route||close)a.root.rotation.y=angle;a.root.updateMatrixWorld(true);const focus=new T.Box3().setFromObject(a.root,true).getCenter(new T.Vector3());camera.position.copy(close?focus.clone().add(new T.Vector3(.34,.10,.74)):eye);camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(focus);renderer.render(scene,camera);renderer.getContext().finish();if(renderer.getContext().isContextLost()||renderer.info.render.triangles<1000)throw Error('Actual WebGL failed');frames.push({stage,angle,fov,image:renderer.domElement.toDataURL('image/jpeg',.93)});};
    render('Field ordinary',0,43);render('Field binocular',0,3.66);render('Close',0,30,true);render('Close oblique',.73,30,true);
    for(const [stage,velocity,mode] of [['Hop',.8,'walk'],['Fast hop',2.6,'flee'],['Alert',0,'alert']])for(let i=0;i<24;i++){
      Object.assign(a,{velocity,mode});t+=.05;
      if(route){travel+=velocity*.05;const v=navigationPosition(route,travel);if(!navigationSegmentClear(previous,v,space,.35))throw Error('Actual hare left dry route');a.root.position.x=v.x;a.root.position.z=v.z;if(Math.hypot(v.x-previous.x,v.z-previous.z)>.0001)a.root.rotation.y=Math.atan2(-(v.z-previous.z),v.x-previous.x);previous={x:v.x,z:v.z};}
      a.fieldPose(a,.05,{step(){steps++;}},t,terrain.height);const deformation=probe();
      const mesh=a.meshes[0],pos=mesh.geometry.attributes.position,v=new T.Vector3();let min=Infinity;for(let k=0;k<pos.count;k+=5){mesh.getVertexPosition(k,v).applyMatrix4(mesh.matrixWorld);min=Math.min(min,v.y-terrain.height(v.x,v.z));}
      metrics.push({stage,frame:i,clearance:min,rootHeight:a.root.position.y-terrain.height(a.root.position.x,a.root.position.z),travel,worldXZ:[a.root.position.x,a.root.position.z],...deformation});if([0,6,12,18,23].includes(i))render(stage+' '+i,0,3.66);
    }
    results.push({label,width,height,sha,identity:genes.seed,age:genes.age,sex:genes.sex,month:genes.month,coat:genes.coat,weightKg:genes.kg,score:genes.score,actualTerrain:true,position:q,reviewOnly:true,steps,physicalRoute:!!route,route,travel,metrics,frames});a.dispose();
   }
  }
  renderer.dispose();return results;
 }''',{'only':os.getenv('HARE_ONLY'),'viewports':json.loads(os.getenv('HARE_VIEWPORTS','[[844,390],[568,320]]')),'physicalRoute':os.getenv('HARE_ROUTE')=='1'})
 browser.close()
assert len(rows)==len(json.loads(os.getenv('HARE_VIEWPORTS','[[844,390],[568,320]]')))*(1 if os.getenv('HARE_ONLY') else 4) and not errors,errors
for r in rows:
 slug=r['label'].lower().replace(' ','-')+'-'+str(r['width']);assert r['steps']>0 and len(r['metrics'])==72
 for i,frame in enumerate(r['frames']):
  file=f'{slug}-{i:02d}.jpg';(out/file).write_bytes(base64.b64decode(frame.pop('image').split(',',1)[1]));frame['file']=file
 r['violations']=sum(m['requiresRepair'] for m in r['metrics']);r['worstZone']=max(max(m['zoneStretchP99'].values()) for m in r['metrics']);r['minimumClearance']=min(m['clearance'] for m in r['metrics']);r['maximumClearance']=max(m['clearance'] for m in r['metrics'])
(out/'report.json').write_text(json.dumps(rows,indent=2)+'\n')
print(json.dumps([{k:r[k] for k in ['label','width','violations','worstZone','minimumClearance','maximumClearance','weightKg']} for r in rows],indent=2))
