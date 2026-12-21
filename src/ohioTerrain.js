import * as T from "../vendor/three.module.min.js";
import {isField,isCreek,habitats, elevation, trailCenter, creekCenter, creekWidth} from "./landscape.js";
import {randomStream} from "./dna.js";

// One photographic hemisphere shared by all stationary views.
export function atmosphere(scene,map) {
  if(!map)return;
  const dome=new T.Mesh(new T.SphereGeometry(780,48,18,0,2*Math.PI,0,Math.PI*.516),
    new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,depthWrite:false}));
  // Let opaque terrain and trees reject covered sky pixels first.
  dome.renderOrder=2;
  scene.add(dome);
  return dome;
}

// Near samples resolve the track edges. A progressively coarser grid beyond
// the valley carries the horizon without tessellating the whole farm.
function samples(stop,extra) {
  const points=new Set([0,...extra]);
  for(let n=1;n<stop;n+=n<20?1:n<80?5:n<200?11:19) points.add(n);
  return [...points].sort((a,b)=>a-b);
}
function tile(field,assets) {
  const img=field?assets.straw:assets.litter;
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#aeac9f";
  ctx.fillRect(0,0,512,512);
  if(img)ctx.drawImage(img.image,0,0,512,512);
  if(field){
    for(let n=0;n<512;n+=64){
      ctx.fillStyle="#42231450";
      ctx.fillRect(n,0,16,512);
      ctx.fillStyle="#ffeea341";
      ctx.fillRect(n+17,0,8,512);
    }
  }else{
    ctx.fillStyle="#ccc7b355";
    ctx.fillRect(0,0,512,512);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return map;
}
// A seeded forage strip runs out from the stand into the actual feeding
// lanes. Keep the open margins and wooded islands in their original soil.
export function cropStrip(site,x,d){
  const edge=site===2 ? Math.hypot(x/11,(d-25)/17) :
    Math.max(Math.abs(x-3*Math.sin(d*.06))/19,Math.abs(d-44)/40);
  return 1-T.MathUtils.smoothstep(edge,.82,1.1);
}

export function terrain(parent,i,assets,tiles,managed=false) {
  const {far,half,cover,groves}=habitats[i];
  const field=isField(i);
  const xs=samples(530,[half]), ds=samples(638,[21,30,far,far+6]);
  xs.unshift(...xs.slice(1).reverse().map(n=>-n));
  ds.unshift(...samples(410,[]).slice(1).reverse().map(n=>-n));
  const geom=new T.PlaneGeometry(1,1,xs.length-1,ds.length-1);
  const {position,uv}=geom.attributes;
  const colors=new T.BufferAttribute(new Float32Array(position.count*3),3);
  const strip=managed?[]:null;
  const color=new T.Color(), random=randomStream("soil/"+i);
  let k=0;
  for(const d of ds)for(const x of xs){
    const z=-d, y=elevation(i,x,z);
    position.setXYZ(k,x,y,z);
    uv.setXY(k,x/8+Math.sin(d*.018)*.14,d/8);
    const path=Math.abs(x-trailCenter(d));
    const edge=Math.max(Math.abs(x)-cover-8*Math.sin(d*.06),d-far-8,-d-13);
    const glade=Math.hypot(x*.8,d-32)<22;
    const row=field&&edge<0;
    color.setHex(row?0xffdc89:edge>1?0x65824c:0xb3bd61);
    if(!field){
      if(i===3 && path<2.2 || i===2 && (glade || path<1.5))color.setHex(0xe2b87a);
      const shade=groves.some(([gx,gd])=>Math.hypot(x-gx,d-gd)<7);
      if(shade || Math.abs(x)>half-3+4*Math.sin(d*.11))color.setHex(0x586637);
      if(isCreek(i) && Math.abs(d-creekCenter(x))<creekWidth(x)+1.5)color.setHex(0xc0aa7d);
    }
    const patch=Math.sin(x*.33+d*.12)*Math.cos(d*.38)+.6*Math.cos(x*.16-d*.24);
    color.multiplyScalar((field?1.12:1.48)*(.93+.17*patch+random()*.21));
    if(strip){
      const weight=cropStrip(i,x,d);
      if(weight>0 && !groves.some(([gx,gd])=>Math.hypot(x-gx,d-gd)<4))
        strip.push([k,weight,color.clone()]);
    }
    colors.setXYZ(k++,color.r,color.g,color.b);
  }
  // Increasing distance runs toward negative Z. Face the surface upward.
  for(let j=0;j<geom.index.count;j+=3){
    const first=geom.index.getX(j);
    geom.index.setX(j,geom.index.getX(j+2));
    geom.index.setX(j+2,first);
  }
  geom.setAttribute("color",colors);
  geom.computeVertexNormals();
  const map=tiles[+field]??=tile(field,assets);
  parent.add(new T.Mesh(geom,new T.MeshLambertMaterial({map,vertexColors:true})));
  const originalColors=colors.array.slice(),snowColor=new T.Color(0xe2e9e7);
  const paint=(tint,strength=0,snow=0)=>{
    colors.array.set(originalColors);
    if(strip&&tint)for(const [index,weight,original] of strip){
      color.copy(original).lerp(tint,weight*strength);
      colors.setXYZ(index,color.r,color.g,color.b);
    }
    if(snow>0)for(let i=0;i<position.count;i++){
      const x=position.getX(i),z=position.getZ(i);
      const patch=.65+.35*Math.sin(x*.063+z*.091)**2;
      color.fromBufferAttribute(colors,i).lerp(snowColor,snow*patch);
      colors.setXYZ(i,color.r,color.g,color.b);
    }
    colors.needsUpdate=true;
  };
  return paint;
}

export function stream(parent,level=0) {
  const geom=new T.PlaneGeometry(1,1,192,1), pos=geom.attributes.position;
  for(let j=0;j<pos.count;j++){
    const x=(j%193-96)*.5;
    pos.setXYZ(j,x,.012,-creekCenter(x)+(j<193?-1:1)*creekWidth(x));
  }
  const canvas=document.createElement("canvas");
  canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext("2d"), rand=randomStream("willow");
  const gradient=ctx.createLinearGradient(0,0,0,256);
  for(const [at,c] of [[0,"#49533a"],[.18,"#58756a"],[.47,"#98b4b7"],[.7,"#63898a"],[1,"#3d543f"]])gradient.addColorStop(at,c);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,512,256);
  for(let j=0;j<1900;j++){
    ctx.fillStyle=j%2?"#fff6d835":"#15383d30";
    ctx.fillRect(rand()*512,rand()*256,2+rand()*42,.4+rand()*1.8);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace; map.wrapS=T.RepeatWrapping; map.repeat.x=10;
  const surface=new T.Mesh(geom,new T.MeshBasicMaterial({map}));
  surface.position.y=level;
  parent.add(surface);
  return map;
}
