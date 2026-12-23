"""Private source phenotype and actual wetland render in staged Florida/
Louisiana. No player route unlock. Shared new physical basin dependency.
"""
import json,os,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('ALLIGATOR_FIELD_DIR','candidate-output/alligator-field'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
 page=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('WebGL' in m.text or 'Shader' in m.text) else None);page.goto(os.getenv('GAME_URL','http://127.0.0.1:3229/style.css'))
 rows=page.evaluate("""async(caseIndex)=>{
 const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js'),{world}=await import('/src/world.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js'),{visitorWeather}=await import('/src/v4Habitat.js');
 const {alligatorSourceReview}=await import('/src/v4AlligatorSourceRig.js'),{expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js'),{genetics,validGenes}=await import('/src/genetics.js'),{makeEdgeProbe}=await import('/test/phase7-rig-review.js'),{navigationSegmentClear}=await import('/src/v4Navigation.js');
 const url='/dev/model-intake/alligator-review/alligator-body-rig-v4.glb',bytes=await(await fetch(url)).arrayBuffer(),sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(sha!=='01cd7030527c4bebc76dfccf1d269a0afe0dab55f5ff8cf5b9d3b1205c0668bf')throw Error('Wrong exact source');
 const asset=await new GLTFLoader().parseAsync(bytes,''),scenery=await loadExpansionScenery(),spec=expansionSpeciesReview['American alligator'],out=[];
 const defs=[['florida',0,844,390,'Male',240,'ab'.repeat(16)],['florida',0,844,390,'Male',24,'bc'.repeat(16)],['louisiana',0,568,320,'Female',240,'cd'.repeat(16)]];
 for(const [region,site,width,height,sex,months,id] of defs.filter((_,i)=>caseIndex<0||i===caseIndex)){
  const scene=new T.Scene(),env=world(scene,regionSlot(region),0,false,scenery,true,{id:region,site});env.setWeather(visitorWeather(regionSlot(region),region+'/'+site,330,6));env(.15);
  if(!env.habitat?.water||!env.waterDepthAt||!env.waterSurfaceAt)throw Error('actual water basin dependency missing');
  const g=genetics(spec,id,0,false,{sex,months,month:6,generatorVersion:2});if(!validGenes(g))throw Error('invalid exact inherited source');
  const a=alligatorSourceReview(asset,scene,g);if(!a.reviewOnly||a.bodyVersion)throw Error('source review not private');Object.assign(a,{velocity:0,mode:'watch',hurt:0,impacts:[]});
  const rr=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rr.setSize(width,height,false);const camera=new T.PerspectiveCamera(43,width/height,.025,180),eye=new T.Vector3(0,env.height(0,0)+1.46,0),ray=new T.Raycaster(),mesh=a.meshes[0],probe=makeEdgeProbe(mesh,{forwardAxis:'z',forwardSign:-1,diagnostics:true}),pos=mesh.geometry.attributes.position;
  const space={bounds:{minX:-env.habitat.half,maxX:env.habitat.half,minZ:-env.habitat.far,maxZ:-2},obstacles:env.obstacles,water:env.water};
  const clear=(x,z,wet)=>{
   if(![-1.85,0,1.20].every(off=>env.water(x+off*g.unit,z)===wet))return false;
   if(wet&& ![-1.85,0,1.20].every(off=>env.waterDepthAt(x+off*g.unit,z)>.41*g.unit))return false;
   if(env.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+1.45*g.unit))return false;
   const target=new T.Vector3(x,wet?env.waterSurfaceAt(x,z)+.20*g.unit:env.height(x,z)+.25*g.unit,z);const delta=target.clone().sub(eye);ray.set(eye,delta.clone().normalize());return !env.blocked(ray,delta.length()-.12);
  };
  function pick(wet){
   const w=env.habitat.water,options=[];
   if(wet){for(let x=w.x-w.rx;x<=w.x+w.rx;x+=.65)for(let z=w.z-w.rz;z<=w.z+w.rz;z+=.65)if(env.water(x,z)&&env.waterDepthAt(x,z)>.41*g.unit)options.push({x,z});}
   else{for(let x=-12;x<=12;x+=1)for(let z=-15;z>=-42;z-=1)if(!env.water(x,z))options.push({x,z});}
   options.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
   for(const {x,z} of options){if(!clear(x,z,wet)||!clear(x+.75*g.unit,z,wet))continue;
    if(!wet&&!navigationSegmentClear({x,z},{x:x+.75*g.unit,z},space,.6*g.unit))continue;
    return {x,z};}
   throw Error('No actual visible field position '+region+' wet='+wet);
  }
  const dry=pick(false),wet=pick(true),metrics=[],shots=[];
  function render(label,close=false,save=false){
   const focus=new T.Box3().setFromObject(a.root,true).getCenter(new T.Vector3());
   if(close){camera.position.copy(a.root.position.clone().add(new T.Vector3(1.75*g.unit,.85*g.unit,2.8*g.unit)));camera.fov=40;}
   else{camera.position.copy(eye);camera.fov=43/8;}
   camera.lookAt(focus);camera.updateProjectionMatrix();rr.render(scene,camera);rr.getContext().finish();if(rr.getContext().getError()||rr.info.render.triangles<1000)throw Error('actual field render failed');
   if(save)shots.push({label,close,range:eye.distanceTo(focus),image:rr.domElement.toDataURL('image/jpeg',.91)});
  }
  let t=0;
  for(const [stage,start,speed,mode,water] of [['Walk',dry,.65*g.unit,'walk',false],['Swim',wet,.75*g.unit,'swim',true]]){
   for(let i=0;i<18;i++){
    const dt=.035;t+=dt;const x=start.x+speed*i*dt,z=start.z;if(!clear(x,z,water))throw Error('real route left source habitat');
    a.root.position.set(x,0,z);a.root.rotation.y=0;a.velocity=speed;a.mode=mode;a.waterHeight=water?env.waterSurfaceAt(x,z):null;a.fieldPose(a,dt,{step(){}},t,env.height);env(t);
    const d=probe();let minBed=Infinity,minSurface=Infinity,maxSurface=-Infinity,above=0,below=0;const v=new T.Vector3();
    for(let j=0;j<pos.count;j+=4){mesh.getVertexPosition(j,v).applyMatrix4(mesh.matrixWorld);minBed=Math.min(minBed,v.y-env.height(v.x,v.z));if(water){const dep=v.y-a.waterHeight;minSurface=Math.min(minSurface,dep);maxSurface=Math.max(maxSurface,dep);if(dep>0)above++;else below++;}}
    render(stage+' '+i,false,[0,8,17].includes(i));if([0,8,17].includes(i))render(stage+' '+i,true,true);
    metrics.push({stage,i,x,z,rootY:a.root.position.y,waterHeight:a.waterHeight,realDepth:env.waterDepthAt(x,z),minBed,minSurface:water?minSurface:null,maxSurface:water?maxSurface:null,above,below,...d});
   }
  }
  a.dispose();rr.dispose();out.push({region,site,width,height,sex,months,id,kg:g.kg,lengthCm:g.bodyLengthCm,girthCm:g.bodyGirthCm,coat:g.coat,sourceSha:sha,reviewOnly:true,actualWorld:true,actualFieldManualRoute:true,dry,wet,metrics,shots});
 }
 return out;
 }""",int(os.getenv("CASE_INDEX","-1")))
 for r in rows:
  for i,s in enumerate(r['shots']):
   name=f"{r['region']}-{r['months']}-{i:02d}.jpg";(out/name).write_bytes(base64.b64decode(s.pop('image').split(',',1)[1]));s['file']=name
  r['violations']=sum(q['requiresRepair'] for q in r['metrics']);r['worstZone']=max(max(q['zoneStretchP99'].values())for q in r['metrics'])
 (out/'report.json').write_text(json.dumps({'rows':rows,'pageErrors':errors},indent=2)+'\n');print([(r['region'],r['months'],r['violations'],r['worstZone'],min(x['minBed'] for x in r['metrics'])) for r in rows],errors)
 b.close()
