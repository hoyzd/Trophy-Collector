"""Actual staged terrain mesh depth validation with rendered wetland scenes.
Second QA-only image hides water surface to expose physical bed geometry.
No region launch or physical-device performance claim.
"""
import json,base64,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('candidate-output/physical-water-bed');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/phase7-browser-local/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--enable-unsafe-swiftshader','--no-sandbox'])
 p=b.new_page(viewport={'width':844,'height':390},service_workers='block');errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(os.getenv('GAME_URL','http://127.0.0.1:3230/style.css'))
 rows=p.evaluate("""async()=>{
 const T=await import('/vendor/three.module.min.js'),{world}=await import('/src/world.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js'),{expansionSite,expansionWaterSurfaceY}=await import('/src/v4ExpansionTerrain.js'),{visitorWeather}=await import('/src/v4Habitat.js');
 const scenery=await loadExpansionScenery(),rr=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rr.setSize(844,390);const camera=new T.PerspectiveCamera(43,844/390,.02,250),rows=[];
 for(const name of ['florida','louisiana','brazil','canada','alaska','siberia']){
  const site=Array.from({length:6},(_,i)=>i).find(i=>expansionSite(name,i)?.water);if(site===undefined)continue;
  const scene=new T.Scene(),slot=regionSlot(name),env=world(scene,slot,0,false,scenery,true,{id:name,site});env.setWeather(visitorWeather(slot,name+'/'+site,330,6));env(.2);scene.updateMatrixWorld(true);
  let ground=null,pool=null;scene.traverse(o=>{if(o.isMesh&&o.geometry?.type==='PlaneGeometry'&&o.geometry.attributes.position.count>=58000)ground=o;if(o.isMesh&&o.geometry?.type==='ShapeGeometry'&&Math.abs(o.position.y-expansionWaterSurfaceY)<1e-7)pool=o;});
  if(!ground||!pool)throw Error('actual water and ground meshes missing '+name);
  const w=env.habitat.water,ray=new T.Raycaster(),checks=[];
  const samples=[[w.x,w.z],[w.x+w.rx*.30,w.z],[w.x-w.rx*.30,w.z],[w.x,w.z+w.rz*.30],[0,-4]];
  for(const [x,z] of samples){ray.set(new T.Vector3(x,12,z),new T.Vector3(0,-1,0));const gh=ray.intersectObject(ground,false)[0],wh=ray.intersectObject(pool,false)[0];if(!gh||Math.abs(gh.point.y-env.height(x,z))>.004)throw Error('actual height mismatch '+name);
   const wet=env.water(x,z),depth=env.waterDepthAt(x,z);if(wet&&(!wh||Math.abs(wh.point.y-env.waterSurfaceAt(x,z))>.0001||Math.abs(depth-(wh.point.y-gh.point.y))>.004||depth<=.1))throw Error('actual pool depth mismatch '+name);
   checks.push({x,z,wet,bedY:gh.point.y,height:env.height(x,z),surfaceY:wh?.point.y??null,depth});
  }
  camera.position.set(w.x+w.rx*.62,Math.max(2.5,env.height(w.x+w.rx*.62,w.z+w.rz+3)+1.5),w.z+w.rz+3);camera.lookAt(w.x,-.1,w.z);camera.updateProjectionMatrix();
  rr.render(scene,camera);rr.getContext().finish();if(rr.getContext().getError())throw Error('actual water renderer '+name);const normal=rr.domElement.toDataURL('image/jpeg',.91);
  pool.visible=false;camera.position.set(w.x+w.rx*.4,Math.max(5,w.rx*.62),w.z+w.rz*.75);camera.lookAt(w.x,-.3,w.z);rr.render(scene,camera);rr.getContext().finish();const exposed=rr.domElement.toDataURL('image/jpeg',.91);pool.visible=true;
  rows.push({name,site,kind:w.kind,checks,normal,exposed,privateReview:true,actualWaterMesh:true});
 }
 rr.dispose();return rows;
 }""")
 for r in rows:
  for k in ['normal','exposed']:
   f=r['name']+'-'+k+'.jpg';(out/f).write_bytes(base64.b64decode(r.pop(k).split(',',1)[1]));r[k+'File']=f
 (out/'report.json').write_text(json.dumps({'rows':rows,'pageErrors':errors},indent=2)+'\n');print([(r['name'],r['site'],r['kind'],r['checks'][0]['depth'])for r in rows],errors)
 b.close()
