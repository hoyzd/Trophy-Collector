"""Actual staged source crossing physical Florida/Louisiana shores. No launch.
Run private local server; requires Playwright and software Chromium.
"""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('TRANSITION_OUT','candidate-output/amphibious-transition'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
 p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,service_workers='block');errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(os.getenv('GAME_URL','http://127.0.0.1:3238/style.css'))
 rows=p.evaluate("""async(caseIndex)=>{
 const T=await import('/vendor/three.module.min.js'),{GLTFLoader}=await import('/src/buck/loaders/GLTFLoader.js'),{world}=await import('/src/world.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js'),{visitorWeather}=await import('/src/v4Habitat.js');
 const {expansionWaterBoundary}=await import('/src/v4ExpansionTerrain.js');
 const {alligatorSourceReview}=await import('/src/v4AlligatorSourceRig.js'),{expansionSpeciesReview}=await import('/src/v4ExpansionSpeciesReview.js'),{genetics}=await import('/src/genetics.js'),{planAquaticNavigation,sampleAquaticNavigation,validAquaticNavigation}=await import('/src/v4AquaticNavigation.js'),{makeEdgeProbe}=await import('/test/phase7-rig-review.js');
 const bytes=await(await fetch('/dev/model-intake/alligator-review/alligator-body-rig-v4.glb')).arrayBuffer(),sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
 if(sha!=='01cd7030527c4bebc76dfccf1d269a0afe0dab55f5ff8cf5b9d3b1205c0668bf')throw Error('Wrong source');
 const asset=await new GLTFLoader().parseAsync(bytes,''),scenery=await loadExpansionScenery(),spec=expansionSpeciesReview['American alligator'],out=[];
 const cases=[['florida',240,'Male','ab'.repeat(16)],['louisiana',240,'Female','cd'.repeat(16)]];
 for(const [region,months,sex,id] of cases.filter((_,i)=>caseIndex<0||i===caseIndex)){
  const scene=new T.Scene(),site=0,env=world(scene,regionSlot(region),0,false,scenery,true,{id:region,site});env.setWeather(visitorWeather(regionSlot(region),region+'/'+site,330,6));env(.15);
  const g=genetics(spec,id,0,false,{sex,months,month:6,generatorVersion:2}),a=alligatorSourceReview(asset,scene,g);if(!a.reviewOnly)throw Error('review only');
  Object.assign(a,{velocity:0,mode:'walk',hurt:0,impacts:[]});
  const w=env.habitat.water,pad=1.5*g.unit,space={bounds:{minX:-env.habitat.half,maxX:env.habitat.half,minZ:-env.habitat.far,maxZ:-2},obstacles:env.obstacles,water:env.water};
  const starts=[[w.x,w.z+w.rz+pad+.3],[w.x+w.rx+pad+.3,w.z],[w.x-w.rx-pad-.3,w.z],[w.x,w.z-w.rz-pad-.3]].map(([x,z])=>({x,z}));
  // Irregular marsh/channel shore can lie beyond the nominal cardinal ellipse.
  if(region==="louisiana")for(const [x,z] of expansionWaterBoundary(env.habitat,32)){const dx=x-w.x,dz=z-w.z,len=Math.hypot(dx,dz);for(const mul of [1,1.45])starts.push({x:x+dx/len*(pad+.4)*mul,z:z+dz/len*(pad+.4)*mul});}
  const ends=[[w.x,w.z],[w.x,w.z+w.rz*.42],[w.x+w.rx*.42,w.z],[w.x-w.rx*.42,w.z],[w.x,w.z-w.rz*.42]].map(([x,z])=>({x,z}));
  let best=null;
  for(const from of starts)for(const to of ends){
   if(env.water(from.x,from.z)||env.waterDepthAt(to.x,to.z)<.70*g.unit)continue;
   const r=planAquaticNavigation(from,to,space,env.waterSurfaceAt,env.waterDepthAt,{amphibious:true,padding:pad,minimumDepth:.46*g.unit});
   if(!r||!validAquaticNavigation(r,space,env.waterSurfaceAt,env.waterDepthAt)||r.path.length!==2)continue;
   const first=sampleAquaticNavigation(r,0,space,env.waterSurfaceAt,env.waterDepthAt),last=sampleAquaticNavigation(r,r.length,space,env.waterSurfaceAt,env.waterDepthAt);
   if(first?.medium!=='land'||last?.medium!=='swim')continue;
   if(!best||r.length<best.length)best=r;
  }
  if(!best)throw Error('No straight, body-sized shore path: '+region);
  const mesh=a.meshes[0],pos=mesh.geometry.attributes.position,probe=makeEdgeProbe(mesh,{forwardAxis:'z',forwardSign:-1,diagnostics:true}),v=new T.Vector3(),rr=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rr.setSize(844,390);
  const camera=new T.PerspectiveCamera(45,844/390,.025,180),shots=[],metrics=[],clock={t:0},speed=.65*g.unit;
  function measure(stage,q,dt,index,render){
   const oldY=metrics.at(-1)?.rootY;
   a.root.position.set(q.x,0,q.z);a.root.rotation.y=q.yaw;a.velocity=stage==='turn'?0:speed;a.mode=q.medium==='swim'?'swim':'walk';a.waterHeight=q.waterSurfaceY;a.aquaticFrame=q;
   clock.t+=dt;a.fieldPose(a,dt,{step(){}},clock.t,env.height);env(clock.t);
   mesh.skeleton.update();let minBed=Infinity,above=0,below=0;
   for(let j=0;j<pos.count;j+=4){
    mesh.getVertexPosition(j,v).applyMatrix4(mesh.matrixWorld);minBed=Math.min(minBed,v.y-env.height(v.x,v.z));
    if(q.waterSurfaceY!==null&&env.water(v.x,v.z)){if(v.y>q.waterSurfaceY)above++;else below++;}
   }
   const d=probe();metrics.push({stage,index,clock:clock.t,x:q.x,z:q.z,medium:q.medium,depthM:q.depthM,waterSurfaceY:q.waterSurfaceY,rootY:a.root.position.y,deltaY:oldY===undefined?0:Math.abs(a.root.position.y-oldY),blend:a.aquaticBlend,minBed,above,below,...d});
   if(render){
    const center=new T.Box3().setFromObject(a.root,true).getCenter(new T.Vector3());camera.position.set(q.x+3*g.unit,Math.max(.6,center.y+1.4*g.unit),q.z+3*g.unit);camera.lookAt(center);rr.render(scene,camera);rr.getContext().finish();
    if(rr.getContext().getError())throw Error('actual software render error');
    shots.push({stage,index,medium:q.medium,image:rr.domElement.toDataURL('image/jpeg',.90)});
   }
  }
  const count=Math.ceil(best.length/(.12*g.unit))+1,dt=best.length/(count-1)/speed;
  let prior='';
  for(let i=0;i<count;i++){
   const q=sampleAquaticNavigation(best,best.length*i/(count-1),space,env.waterSurfaceAt,env.waterDepthAt);if(!q)throw Error('invalid route sample');
   const render=(q.medium!==prior||i%12===0||i===count-1);measure('entry',q,dt,i,render);prior=q.medium;
  }
  const end=sampleAquaticNavigation(best,best.length,space,env.waterSurfaceAt,env.waterDepthAt);
  for(let i=1;i<=18;i++)measure('turn',{...end,yaw:end.yaw+Math.PI*i/18},.09,i,i===18);
  const back={...best,path:[...best.path].reverse()};prior='';
  for(let i=0;i<count;i++){
   const q=sampleAquaticNavigation(back,back.length*i/(count-1),space,env.waterSurfaceAt,env.waterDepthAt);if(!q)throw Error('invalid exit route');
   const render=(q.medium!==prior||i%12===0||i===count-1);measure('exit',q,dt,i,render);prior=q.medium;
  }
  const swim=metrics.filter(m=>m.medium==='swim'&&m.blend>.95),phases=stage=>[...new Set(metrics.filter(m=>m.stage===stage).map(m=>m.medium))];
  const violations=metrics.filter(m=>m.requiresRepair||!Number.isFinite(m.blend)||m.minBed<-.04*g.unit||m.deltaY>.25*g.unit).length;
  out.push({region,site,months,sex,id,unit:g.unit,sourceSha:sha,reviewOnly:true,actualWorld:true,actualContinuousRoute:true,route:best,entryPhases:phases('entry'),exitPhases:phases('exit'),minBed:Math.min(...metrics.map(m=>m.minBed)),maxVerticalStep:Math.max(...metrics.map(m=>m.deltaY)),swimSamples:swim.length,swimVisibility:swim.some(m=>m.above>0&&m.below>0),violations,metrics,shots});
  a.dispose();rr.dispose();
 }
 return out;
 }""",int(os.getenv('CASE_INDEX','-1')))
 for r in rows:
  for i,s in enumerate(r['shots']):
   name=f"{r['region']}-{i:02d}-{s['stage']}-{s['medium']}.jpg";(out/name).write_bytes(base64.b64decode(s.pop('image').split(',',1)[1]));s['file']=name
 (out/'report.json').write_text(json.dumps({'rows':rows,'pageErrors':errors},indent=2)+'\n');print([(r['region'],r['route']['length'],len(r['metrics']),r['entryPhases'],r['exitPhases'],r['minBed'],r['maxVerticalStep'],r['violations'],r['swimSamples'],r['swimVisibility'])for r in rows],errors)
 b.close()
