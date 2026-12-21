import * as T from "../vendor/three.module.min.js";
import {lodgeWalls,trophyId,individuals} from "./v4Legacy.js";
import {restoreArchivedPhenotype} from "./v4PhenotypeArchive.js";
import {formation} from "./trophy.js";
import {trophyTier,trophyRarity} from "./genetics.js";
import {rarityLight} from "./v4RewardPresentation.js";
export function lodgeScene(state,entries,onInspect){
 const dialog=document.createElement("dialog");dialog.className="walkLodge";dialog.setAttribute("aria-label","Walkable trophy lodge");
 dialog.innerHTML='<header><b>Legacy Lodge</b><button data-close>Leave lodge</button></header><div class="lodgeViewport"></div><div class="lodgeNav"><button data-move="left">Turn left</button><button data-move="forward">Walk forward</button><button data-move="back">Walk back</button><button data-move="right">Turn right</button><button data-inspect disabled>Inspect display</button></div><p class="lodgeFocus" role="status">Walk around the gallery. Tap a display or use the arrow keys.</p>';
 document.body.append(dialog);dialog.showModal();
 const host=dialog.querySelector(".lodgeViewport"),focus=dialog.querySelector(".lodgeFocus"),inspect=dialog.querySelector("[data-inspect]");
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true})}catch(e){dialog.close();dialog.remove();throw e}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));host.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.05,65);
 scene.background=new T.Color(0x30291f);scene.add(new T.HemisphereLight(0xffe6bd,0x514135,2.1));
 const sunlight=new T.DirectionalLight(0xffe3b9,2);sunlight.position.set(1,5,2);scene.add(sunlight);
 const walls=lodgeWalls(state),length=walls.length===16?18:10,by=new Map(individuals(entries).map(e=>[trophyId(e),e]));
 const mesh=(g,c,x,y,z)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.8}));m.position.set(x,y,z);scene.add(m);return m};
 mesh(new T.BoxGeometry(8,.15,length),0x76533a,0,-.1,0);
 mesh(new T.BoxGeometry(8,.12,length),0x4d3e2d,0,3.6,0);
 for(const sign of [-1,1])mesh(new T.BoxGeometry(.16,3.6,length),0x9a7858,sign*4,1.8,0);
 for(const sign of [-1,1])mesh(new T.BoxGeometry(8,3.6,.16),0x8b6b4b,0,1.8,sign*length/2);
 for(let z=-length/2+1;z<length/2;z+=2)mesh(new T.BoxGeometry(7.8,.035,.045),0x503725,0,.01,z);
 const targets=[];
 const textTexture=(lines)=>{const c=document.createElement("canvas");c.width=512;c.height=256;const p=c.getContext("2d");p.fillStyle="#30251e";p.fillRect(0,0,512,256);p.strokeStyle="#c7a36c";p.lineWidth=6;p.strokeRect(8,8,496,240);p.textAlign="center";for(let i=0;i<lines.length;i++){p.font=(i===0?"bold 32px":"24px")+" sans-serif";p.fillStyle=i===0?"#f2d6a5":"#d4c4a5";p.fillText(lines[i].slice(0,38),256,66+i*49,475)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 function crownDisplay(entry,group){
  // Captured paths take priority. Legacy procedural geometry is labeled
  // reconstruction; never substitute it for a failed archived record.
  const g=entry.g,archive=entry.r.phenotype,restored=archive?restoreArchivedPhenotype(entry.r,entry.spec):null;
  const parts=archive?restored?.phenotype.parts:g.dna&&g.development?formation(entry.spec,g):null;
  if(!parts?.length)return archive?"Archive unavailable":"Plaque only";
  const tier=trophyTier(entry),root=new T.Group(),mat=new T.MeshStandardMaterial({color:0xd1b892,roughness:.8,emissive:rarityLight(tier),emissiveIntensity:.06+Math.max(0,tier)*.025});
  for(const part of parts){
   const p=part.path.map(v=>new T.Vector3(v[2],v[1],v[0]));
   if(p.length<2)continue;
   const curve=new T.CatmullRomCurve3(p),radius=Math.max(.4,part.radius*.53);
   const geo=new T.TubeGeometry(curve,Math.min(48,Math.max(4,p.length*2)),radius,5,false);
   root.add(new T.Mesh(geo,mat));
  }
  if(!root.children.length){mat.dispose();return "Plaque only"}
  const b=new T.Box3().setFromObject(root),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
  root.position.copy(center).negate();const mount=new T.Group();mount.add(root);mount.scale.setScalar(1.13/Math.max(size.x,size.y,size.z,1));mount.position.set(0,.65,.23);group.add(mount);
  return archive?"Captured crown display":"Legacy reconstructed crown";
 }
 for(let i=0;i<walls.length;i++){
  const side=i%2?1:-1,row=Math.floor(i/2),z=-length/2+1.35+row*(length-2.7)/(walls.length/2-1);
  const group=new T.Group();group.position.set(side*3.84,1.4,z);group.rotation.y=side===1?-Math.PI/2:Math.PI/2;scene.add(group);
  const entry=by.get(walls[i]),label=entry?.r.nickname||entry?.spec.name||"Empty display",source=entry?crownDisplay(entry,group):"Assign in gallery planner";
  const texture=textTexture([label,entry?trophyRarity(entry)+" · "+entry.g.score+(entry.g.farmRack?" in":" pts"):"Display "+(i+1),source]);
  if(entry){
   const tier=trophyTier(entry),glow=new T.Mesh(new T.PlaneGeometry(1.42,.78),new T.MeshBasicMaterial({color:rarityLight(tier),transparent:true,opacity:.25+Math.max(0,tier)*.065}));
   glow.position.z=-.009;group.add(glow);
   const bar=new T.Mesh(new T.BoxGeometry(1.18,.035,.035),new T.MeshBasicMaterial({color:rarityLight(tier)}));bar.position.set(0,.42,.03);group.add(bar);
  }
  const plaque=new T.Mesh(new T.PlaneGeometry(1.28,.64),new T.MeshBasicMaterial({map:texture}));group.add(plaque);
  plaque.userData.entry=entry;targets.push(plaque);
 }
 let yaw=0,selected=null,drag=null,closed=false;camera.position.set(0,1.62,length/2-1.1);
 const canvas=renderer.domElement,ray=new T.Raycaster();
 function draw(){
  if(closed||!host.clientWidth||!host.clientHeight)return;
  renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();
  camera.rotation.set(0,yaw,0);renderer.render(scene,camera);
  ray.setFromCamera(new T.Vector2(0,0),camera);select(ray.intersectObjects(targets)[0]?.object?.userData.entry);
 }
 function select(e){selected=e??null;inspect.disabled=!selected;focus.textContent=selected?(selected.r.nickname||selected.spec.name)+" · "+selected.g.seed.slice(0,8):"Walk around the lodge or tap a plaque."}
 function move(key){
  if(key==="left")yaw+=.3;else if(key==="right")yaw-=.3;else{const d=key==="forward"?1:-1;camera.position.x=T.MathUtils.clamp(camera.position.x-d*Math.sin(yaw)*.65,-3.2,3.2);camera.position.z=T.MathUtils.clamp(camera.position.z-d*Math.cos(yaw)*.65,-length/2+.65,length/2-.65)}
  draw();
 }
 dialog.querySelectorAll("[data-move]").forEach(b=>b.onclick=()=>move(b.dataset.move));
 dialog.querySelector("[data-close]").onclick=()=>dialog.close();
 inspect.onclick=()=>{if(selected){const e=selected;dialog.close();onInspect(e)}};
 canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,start:e.clientX};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag.x)*.008;drag.x=e.clientX;draw()};
 canvas.onpointerup=e=>{if(drag&&Math.abs(e.clientX-drag.start)<5){const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera);select(ray.intersectObjects(targets)[0]?.object?.userData.entry)}drag=null};
 canvas.onpointercancel=()=>drag=null;
 dialog.onkeydown=e=>{const key={ArrowUp:"forward",ArrowDown:"back",ArrowLeft:"left",ArrowRight:"right",w:"forward",s:"back",a:"left",d:"right"}[e.key];if(key){e.preventDefault();move(key)}};
 const observer=new ResizeObserver(draw);observer.observe(host);
 dialog.onclose=()=>{closed=true;observer.disconnect();const materials=new Set(),geos=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)materials.add(o.material)});for(const g of geos)g.dispose();for(const m of materials){m.map?.dispose();m.dispose()}renderer.dispose();renderer.forceContextLoss();dialog.remove()};
 draw();return dialog;
}
