"""Real staged field alpha-card visual-cover regression, not production release."""
import atexit,base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv('COVER_REVIEW_DIR','candidate-output/visual-cover'));out.mkdir(parents=True,exist_ok=True)
# Reconstruct the pre-fix branch of this exact world implementation in a
# temporary module, not a duplicated production source or divergent scene.
baseline=Path('src/world-base-review.js')
if baseline.exists():raise FileExistsError('Remove stale isolated baseline before running')
current=Path('src/world.js').read_text()
gate='||cutoutOccludes(ray,cutoutCards)'
if current.count(gate)!=1:raise RuntimeError('Exact alpha cover gate changed')
baseline.write_text(current.replace(gate,'',1))
atexit.register(lambda:baseline.unlink(missing_ok=True))
original=json.loads(Path('dev/model-intake/visual-cover-review/original-rays.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--enable-unsafe-swiftshader','--no-sandbox'])
 p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers='block');errors=[];p.on('pageerror',lambda m:errors.append(str(m)))
 p.goto(os.getenv('GAME_URL','http://127.0.0.1:3211/'))
 results=p.evaluate("""async({only,original})=>{
 const T=await import('/vendor/three.module.min.js'),{world}=await import('/src/world.js'),{world:oldWorld}=await import('/src/world-base-review.js'),{regionSlot}=await import('/src/v4RegionSlots.js'),{loadExpansionScenery}=await import('/src/assets.js'),{cutoutIntersectionOpaque}=await import('/src/v4CutoutVisibility.js');
 const scenery=await loadExpansionScenery(),renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true}),rows=[];renderer.setSize(844,390,false);
 const fixtures=[['louisiana',4],['florida',4],['brazil',3],['colorado',3]].filter(([id])=>!only||id===only);
 for(const [id,site] of fixtures){
  const scene=new T.Scene(),before=new T.Scene(),region=regionSlot(id),terrain=world(scene,region,0,false,scenery,true,{id,site}),old=oldWorld(before,region,0,false,scenery,true,{id,site});
  terrain(.2);old(.2);scene.updateMatrixWorld(true);before.updateMatrixWorld(true);
  const camera=new T.PerspectiveCamera(43,844/390,.025,180);camera.position.set(0,terrain.height(0,0)+1.46,0);camera.lookAt(0,terrain.height(0,0)+1.46,-35);if(id==='louisiana'){camera.fov=original.fov;camera.position.fromArray(original.eye);camera.lookAt(...original.look);camera.updateProjectionMatrix();}
  renderer.render(scene,camera);const actual=renderer.domElement.toDataURL('image/jpeg',.92);
  const cards=scene.children.filter(o=>o.isInstancedMesh&&o.geometry.type==='PlaneGeometry'&&o.material?.alphaTest>0&&/card/.test(o.material.map?.image?.src??''));
  if(!cards.length)throw Error('No actual staged cutout tree cards '+id);
  const oldVisible=scene.children.map(o=>o.visible);scene.children.forEach(o=>o.visible=cards.includes(o));scene.background=new T.Color(0x040404);scene.fog=null;
  renderer.render(scene,camera);renderer.getContext().finish();const rgba=new Uint8Array(844*390*4),gl=renderer.getContext();gl.readPixels(0,0,844,390,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
  const cutouts=renderer.domElement.toDataURL('image/jpeg',.92),ray=new T.Raycaster();let opaque=0,gap=0,checked=0,oldFalse=0;const actualNew=[],gaps=[],discrepancy=[];
  if(id==='louisiana')for(const v of original.rays){ray.set(new T.Vector3(...v.origin),new T.Vector3(...v.direction));ray.far=v.distance;const oldHit=old.blocked(ray,v.distance),newHit=terrain.blocked(ray,v.distance),visual=ray.intersectObjects(cards,false).some(cutoutIntersectionOpaque);discrepancy.push({origin:v.origin,target:v.target,oldHit,newHit,visual});}
  if(id==='louisiana'&&!discrepancy.some(v=>!v.oldHit&&v.newHit&&v.visual))throw Error('Exact Louisiana reported visual mismatch not resolved '+JSON.stringify(discrepancy));
  for(let y=50;y<350;y+=16)for(let x=60;x<790;x+=16){
   if(opaque>=5&&gap>=5)break;
   ray.setFromCamera(new T.Vector2((x+.5)/844*2-1,1-(y+.5)/390*2),camera);ray.far=80;
   const hits=ray.intersectObjects(cards,false);if(!hits.length)continue;
   const rgb=Array.from(rgba.slice(((389-y)*844+x)*4,((389-y)*844+x)*4+3)),pixelOpaque=Math.max(...rgb)>22;
   const mapped=hits.some(cutoutIntersectionOpaque);if(mapped!==pixelOpaque)continue; // filter mip/edge ambiguous samples
   const distance=Math.min(79,hits[0].distance+9);if(old.blocked(ray,distance))continue;
   const now=terrain.blocked(ray,distance);checked++;
   if(pixelOpaque&&hits.some(h=>cutoutIntersectionOpaque(h)&&h.distance<distance)){
     if(!now)throw Error('Actual opaque card visible but new cover missed '+id+' '+x+','+y);
     opaque++;oldFalse++;if(actualNew.length<8)actualNew.push({pixel:[x,y],rgb,distance,origin:ray.ray.origin.toArray(),direction:ray.ray.direction.toArray()});
   }else if(!pixelOpaque&&!mapped){
     if(now)throw Error('Transparent card gap blocked with no old solid '+id);gap++;if(gaps.length<8)gaps.push({pixel:[x,y],rgb,distance});
   }
  }
  if(opaque<1||gap<1)throw Error('Insufficient real opaque/translucent comparisons '+id+' '+opaque+' '+gap);
  rows.push({id,site,cards:cards.reduce((n,c)=>n+c.count,0),checked,newOpaque:opaque,stillClearGaps:gap,oldFalse,discrepancy,actualNew,gaps,actual,cutouts});
 }
 renderer.dispose();return rows;
 }""",{"only":os.getenv("COVER_ONLY"),"original":original})
 b.close()
 assert not errors,errors
 for r in results:
  for k in ['actual','cutouts']:
   f=out/(r['id']+'-'+k+'.jpg');f.write_bytes(base64.b64decode(r.pop(k).split(',',1)[1]));r[k]=f.name
 (out/'report.json').write_text(json.dumps(results,indent=2)+'\n')
 print(json.dumps([{k:r[k] for k in ['id','site','cards','checked','newOpaque','stillClearGaps','oldFalse']} for r in results],indent=2))
