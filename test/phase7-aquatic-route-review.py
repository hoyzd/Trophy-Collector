"""Private QA of shared amphibian path on actual rendered wetland terrain.
Markers identify validated physical route; no animal poses or player launch.
"""
import json,base64,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('candidate-output/aquatic-route-review');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
 p=b.new_page(viewport={'width':844,'height':390},service_workers='block');errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(os.getenv('GAME_URL','http://127.0.0.1:3231/style.css'))
 rows=p.evaluate("""async()=>{
 const T=await import('/vendor/three.module.min.js'),{world}=await import('/src/world.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js'),{planAquaticNavigation,sampleAquaticNavigation,validAquaticNavigation}=await import('/src/v4AquaticNavigation.js'),{visitorWeather}=await import('/src/v4Habitat.js');
 const scenery=await loadExpansionScenery(),rr=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rr.setSize(844,390);const camera=new T.PerspectiveCamera(48,844/390,.02,200),rows=[];
 for(const name of ['florida','louisiana']){
  const site=0,scene=new T.Scene(),slot=regionSlot(name),env=world(scene,slot,0,false,scenery,true,{id:name,site});env.setWeather(visitorWeather(slot,name+'/'+site,330,6));env(.2);scene.updateMatrixWorld(true);
  const w=env.habitat.water,space={bounds:{minX:-env.habitat.half,maxX:env.habitat.half,minZ:-env.habitat.far,maxZ:-2},obstacles:env.obstacles,water:env.water};
  const starts=[[w.x,w.z+w.rz+2],[w.x+w.rx+2,w.z],[w.x-w.rx-2,w.z],[w.x,w.z-w.rz-2]].map(([x,z])=>({x,z})).filter(q=>!env.water(q.x,q.z));
  const goals=[[w.x,w.z],[w.x+w.rx*.25,w.z],[w.x-w.rx*.25,w.z]].map(([x,z])=>({x,z})).filter(q=>env.waterDepthAt(q.x,q.z)>.6);
  let route;
  for(const from of starts)for(const to of goals){if(route)break;const q=planAquaticNavigation(from,to,space,env.waterSurfaceAt,env.waterDepthAt,{amphibious:true,padding:.6,minimumDepth:.34});if(q&&validAquaticNavigation(q,space,env.waterSurfaceAt,env.waterDepthAt))route=q;}
  if(!route)throw Error('No physically valid real bank route '+name);
  const samples=Array.from({length:40},(_,i)=>sampleAquaticNavigation(route,route.length*i/39,space,env.waterSurfaceAt,env.waterDepthAt));if(samples.some(q=>!q))throw Error('Invalid sampled actual route');
  let ground=null;scene.traverse(o=>{if(o.isMesh&&o.geometry?.type==='PlaneGeometry'&&o.geometry.attributes.position.count>=58000)ground=o;});if(!ground)throw Error('Missing physical ground');
  const ray=new T.Raycaster(),radius=.10;
  for(const q of samples){ray.set(new T.Vector3(q.x,20,q.z),new T.Vector3(0,-1,0));const hit=ray.intersectObject(ground,false)[0];if(!hit||Math.abs(hit.point.y-env.height(q.x,q.z))>.004)throw Error('actual physical sampled route height mismatch');
   q.actualBedY=hit.point.y;
   if(q.medium==='swim'&&(!Number.isFinite(q.waterSurfaceY)||q.depthM<.34||Math.abs(q.waterSurfaceY-hit.point.y-q.depthM)>.004))throw Error('swim depth mismatch');
   const m=new T.Mesh(new T.SphereGeometry(radius,8,8),new T.MeshBasicMaterial({color:q.medium==='land'?0xffbd52:q.medium==='shore'?0xfff3a0:0x3df4fc}));m.position.set(q.x,Math.max(hit.point.y,q.waterSurfaceY??-10)+.14,q.z);scene.add(m);
  }
  const phases=[...new Set(samples.map(q=>q.medium))];if(!phases.includes('land')||!phases.includes('shore')||!phases.includes('swim'))throw Error('Missing route phase');
  camera.position.set(w.x+w.rx*.5,Math.max(4,w.rx*.48),w.z+w.rz+4);camera.lookAt(w.x,-.05,w.z);rr.render(scene,camera);rr.getContext().finish();if(rr.getContext().getError())throw Error('actual render error');
  rows.push({name,site,route,samples,phases,image:rr.domElement.toDataURL('image/jpeg',.91),qaMarkersOnly:true,reviewOnly:true});
 }
 rr.dispose();return rows;
 }""")
 for r in rows:
  f=r['name']+'.jpg';(out/f).write_bytes(base64.b64decode(r.pop('image').split(',',1)[1]));r['file']=f
 (out/'report.json').write_text(json.dumps({'rows':rows,'pageErrors':errors},indent=2)+'\n');print([(r['name'],r['route']['length'],r['phases'],len(r['samples']))for r in rows],errors)
 b.close()
