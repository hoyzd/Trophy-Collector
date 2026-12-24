// Staged seasonal decoration adapter. Existing authoritative region calendar,
// weather, physical terrain height, collision and water remain unchanged.
// No launch, save, climate clock, physics/material classification inference.
import * as T from "../vendor/three.module.min.js";
import {randomStream} from "./dna.js";

// Exact immutable region IDs; family selects original artistic responses to
// the already-normalized local season (including southern hemispheres).
const family=Object.freeze({
 serengeti:"savanna","rift-valley":"savanna",okavango:"wetland",kalahari:"dry",
 "west-congo":"rainforest","east-congo":"rainforest",reserve:"deciduous",ohio:"native-ohio",
 colorado:"alpine",florida:"wetland",brazil:"rainforest",canada:"boreal",texas:"warm",
 alaska:"boreal","australian-outback":"dry-south",montana:"alpine",siberia:"boreal",
 louisiana:"warm-wet","new-zealand":"maritime-highland",himalayas:"high-alpine"
});
// Existing renderer already owns broad ground tint; these are additive
// actual small surface forms and optional explicit vegetation-color roles.
// [surface type, count, radius, color, color variation]
const forms=Object.freeze({
 snow:["snow",22,2.45,0xe8eef3,0xc6d3dc],
 melt:["snow",10,1.45,0xe3e9ed,0xc0c6c8],
 litter:["litter",20,1.45,0xa77440,0x79603e],
 tropicalLitter:["litter",18,1.35,0x8f7545,0x654934],
 dormant:["straw",16,1.25,0xba9b59,0x8c7546],
 newGrowth:["shoot",18,1.28,0x82a650,0x506f35],
 wetGrowth:["shoot",22,1.28,0x76a257,0x4d7138],
 summer:["seedhead",14,1.20,0xa7b46c,0x7a8551],
 dry:["straw",19,1.20,0xc09d62,0x8c7447],
 scrub:["seedhead",17,1.15,0x9ca369,0x758354]
});
const foliage=Object.freeze({
 snow:{deciduous:0xc4bcae,evergreen:0xe8e9de,understory:0xc6c2ac,grass:0xd1c6ae,coastal:0xf0f1e6},
 melt:{deciduous:0xd9e1ba,evergreen:0xe7eed8,understory:0xd8e6bd,grass:0xd9e7ae,coastal:0xe2e9d7},
 litter:{deciduous:0xffba68,evergreen:0xe7e7d7,understory:0xd0b07b,grass:0xd7bb82,coastal:0xe1e2ca},
 tropicalLitter:{deciduous:0xe9cc9a,evergreen:0xd8d5b8,understory:0xd1bb8a,grass:0xd4b875,coastal:0xdce1c2},
 dormant:{deciduous:0xd9ba8d,evergreen:0xe4e3d0,understory:0xc7ad7a,grass:0xd2b373,coastal:0xdde0c5},
 newGrowth:{deciduous:0xe1f4c3,evergreen:0xe4eed5,understory:0xd5edb4,grass:0xe3f0ab,coastal:0xe5eed2},
 wetGrowth:{deciduous:0xdceec3,evergreen:0xd9eacb,understory:0xcbe7b5,grass:0xdbeab3,coastal:0xe0f0d2},
 summer:{deciduous:0xf5f2d6,evergreen:0xf2f1d9,understory:0xe6ebc3,grass:0xe8e3b3,coastal:0xedf1da},
 dry:{deciduous:0xe5c28f,evergreen:0xe2dbc1,understory:0xd1b887,grass:0xe3c58a,coastal:0xe3e0c9},
 scrub:{deciduous:0xe5e9c3,evergreen:0xe1e6cf,understory:0xd5dcb1,grass:0xe0dfa6,coastal:0xe2e8d1}
});
const seasonNames=["Winter","Spring","Summer","Autumn","Wet season","Dry season"];
const finite=n=>Number.isFinite(n);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const point=p=>finite(p?.x)&&finite(p?.z);
const observer=p=>point(p)&&finite(p.yaw);
function formFor(type,season,snow){
 if(type==="native-ohio")return null;
 if(type==="rainforest")return season==="Wet season"?"wetGrowth":season==="Dry season"?"tropicalLitter":null;
 if(type==="wetland")return season==="Wet season"?"wetGrowth":season==="Dry season"?"tropicalLitter":null;
 if(type==="savanna")return season==="Wet season"?"wetGrowth":season==="Dry season"?"dry":null;
 if(type==="dry")return season==="Wet season"?"scrub":season==="Dry season"?"dry":null;
 if(!seasonNames.slice(0,4).includes(season))return null;
 if(type==="dry-south")return ({Winter:"scrub",Spring:"newGrowth",Summer:"dry",Autumn:"dormant"})[season];
 if(type==="warm")return ({Winter:"dormant",Spring:"newGrowth",Summer:"summer",Autumn:"litter"})[season];
 if(type==="warm-wet")return ({Winter:"litter",Spring:"wetGrowth",Summer:"summer",Autumn:"tropicalLitter"})[season];
 if(type==="boreal"||type==="high-alpine")return ({Winter:"snow",Spring:"melt",Summer:"summer",Autumn:"litter"})[season];
 if(type==="alpine"||type==="deciduous"||type==="maritime-highland")
  return ({Winter:"snow",Spring:snow?"melt":"newGrowth",Summer:"summer",Autumn:"litter"})[season];
 return null;
}
export function regionalSeasonPresentation(id,sky){
 if(typeof id!=="string"||!Object.hasOwn(family,id)||!sky)return null;
 if(family[id]==="native-ohio")return {id,native:true,authority:"existing Ohio seasonalSurface"};
 if(!seasonNames.includes(sky.season))return null;
 const snow=sky.precipitation==="Snow",form=formFor(family[id],sky.season,snow);
 if(!form)return null;
 const [kind,count,radius,color,variation]=forms[form];
 // Snowfall only augments a cold-climate seasonal snow style; it never
 // invents snow on a tropical/arid field because of a bad caller's flag.
 const snowBoost=kind==="snow"&&snow;
 const scale=family[id]==="high-alpine"?1.22:family[id]==="boreal"?1.06:family[id]==="maritime-highland"?.84:1;
 return {id,native:false,season:sky.season,key:sky.season+":"+form+":"+(snowBoost?"snowfall":"base"),kind,
  count:Math.min(26,count+(snowBoost?4:0)),radius:radius*scale,color,variation,foliage:{...foliage[form]}};
}
// Renderer supplies an explicit known semantic role and its existing
// weather-derived base color. No cumulative tint, no mutation of material
// opacity/density or collision visibility, and no automatic tree guessing.
export function seasonalVegetationColor(base,style,role){
 if(!base?.isColor||!style||style.native||!Object.hasOwn(style.foliage??{},role))return null;
 const tint=new T.Color(style.foliage[role]);
 return base.clone().multiply(tint);
}
export function applySeasonalVegetationColor(material,base,style,role){
 const color=seasonalVegetationColor(base,style,role);
 if(!material?.color?.isColor||!color)return false;
 material.color.copy(color);return true;
}
const local=(anchor,s,d)=>({x:anchor.x+Math.cos(anchor.yaw)*s-Math.sin(anchor.yaw)*d,
 z:anchor.z-Math.sin(anchor.yaw)*s-Math.cos(anchor.yaw)*d});
function validWorld(world){
 const h=world?.habitat;return finite(h?.half)&&finite(h?.far)&&h.half>5&&h.far>8&&typeof world.water==="function"&&
 typeof world.height==="function"&&Array.isArray(world.obstacles);
}
function dryDisk(world,p,r){
 if(!point(p)||Math.abs(p.x)+r+.3>world.habitat.half||p.z+r>0||p.z-r< -world.habitat.far||!finite(world.height(p.x,p.z)))return false;
 if(world.water(p.x,p.z))return false;
 for(const radius of [r*.45,r])for(let i=0;i<8;i++){
  const a=i*Math.PI/4,x=p.x+radius*Math.cos(a),z=p.z+radius*Math.sin(a);
  if(world.water(x,z)||!finite(world.height(x,z)))return false;
 }
 return world.obstacles.every(o=>point(o)&&finite(o.r)&&o.r>=0&&Math.hypot(p.x-o.x,p.z-o.z)>o.r+r+.05);
}
// Pure authored surface candidate plan. Deterministic same scene site
// seed independent of resident DNA, frame rate, positional movement and
// weather ticks. New overlays are never terrain height or collision data.
export function planSeasonalSurface(world,id,siteId,anchor,style){
 if(!validWorld(world)||!observer(anchor)||typeof siteId!=="string"||!siteId||!style||
  style.id!==id||style.native||!["snow","litter","straw","shoot","seedhead"].includes(style.kind)||
  !Number.isInteger(style.count)||style.count<0||style.count>26||!finite(style.radius)||style.radius<=0||style.radius>4)return [];
 const rng=randomStream("regional-season-surface-v1/"+id+"/"+siteId);
 const planned=[],maxDepth=Math.min(54,world.habitat.far*.67);
 for(let i=0;i<180&&planned.length<style.count;i++){
  const depth=6+rng()*Math.max(8,maxDepth-6),side=(rng()*2-1)*Math.min(depth*.67,world.habitat.half*.57);
  const p=local(anchor,side,depth),r=style.radius*(.55+rng()*.55);
  if(!dryDisk(world,p,r)||planned.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<r+q.radius+.15))continue;
  planned.push({x:p.x,z:p.z,radius:r,rotation:rng()*Math.PI*2,seed:Math.floor(rng()*0x7fffffff),kind:style.kind});
 }
 return planned;
}

function seasonalMesh(world,style,patches){
 const positions=[],colors=[],c0=new T.Color(style.color),c1=new T.Color(style.variation);
 const color=(rng,alpha)=>{const c=c0.clone().lerp(c1,rng()*.75);return [c.r,c.g,c.b,alpha];};
 const vertex=(p,c)=>{positions.push(p.x,p.y,p.z);colors.push(...c);};
 const triangle=(a,b,c,ca,cb,cc)=>{vertex(a,ca);vertex(b,cb);vertex(c,cc);};
 const at=(x,z,offset=.062)=>({x,z,y:world.height(x,z)+offset});
 for(const patch of patches){
  const rng=randomStream("season-surface-patch/"+patch.seed);
  if(style.kind==="snow"){
   // Irregular radial surface with translucent feathered edges follows
   // actual terrain samples; geometry remains ground-height only.
   const n=32,rings=6,vertices=[],tints=[];
   const stretch=.46+rng()*.47,phase=rng()*Math.PI*2;
   const wobble=Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n;
    return .76+.15*Math.sin(a*3+phase)+.10*Math.cos(a*5+patch.rotation)+.04*rng();
   });
   const center=at(patch.x,patch.z,.075),centerColor=color(rng,.85);
   for(let ring=1;ring<=rings;ring++)for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,r=patch.radius*.93*wobble[i]*ring/rings;
    const u=Math.cos(a)*r,v=Math.sin(a)*r*stretch,rot=patch.rotation;
    const p=at(patch.x+u*Math.cos(rot)-v*Math.sin(rot),patch.z+u*Math.sin(rot)+v*Math.cos(rot),.075);
    const edge=ring===rings?.015:ring===rings-1?.24+rng()*.24:ring===rings-2?.58+rng()*.15:.78+rng()*.09;
    vertices.push(p);tints.push(color(rng,edge));
   }
   for(let ring=1;ring<=rings;ring++)for(let i=0;i<n;i++){
    const a=(ring-1)*n+i,b=(ring-1)*n+(i+1)%n;
    if(ring===1)triangle(center,vertices[b],vertices[a],centerColor,tints[b],tints[a]);
    else{
     const c=a-n,d=b-n;triangle(vertices[c],vertices[b],vertices[a],tints[c],tints[b],tints[a]);
     triangle(vertices[c],vertices[d],vertices[b],tints[c],tints[d],tints[b]);
    }
   }
   continue;
  }
  const isLitter=style.kind==="litter",isStraw=style.kind==="straw",isSeed=style.kind==="seedhead",count=isLitter?22:isStraw?16:18;
  for(let i=0;i<count;i++){
   const a=rng()*Math.PI*2,rr=patch.radius*.84*Math.sqrt(rng());
   const x=patch.x+Math.cos(a)*rr,z=patch.z+Math.sin(a)*rr;
   if(world.water(x,z))continue;
   const turn=rng()*Math.PI*2,dx=Math.cos(turn),dz=Math.sin(turn),rx=-dz,rz=dx;
   const size=isLitter?.095+rng()*.15:isStraw?.09+rng()*.12:.11+rng()*.10;
   const width=isLitter?size*.36:isStraw?size*.06:size*.11;
   const c=color(rng,isLitter?.9:.98),dark=color(rng,.88);
   if(isLitter||isStraw){
    const p=at(x,z,.068),a0=at(x-dx*size,z-dz*size,.067),b=at(x+rx*width,z+rz*width,.072),d=at(x+dx*size,z+dz*size,.082),e=at(x-rx*width,z-rz*width,.070);
    p.y+=isLitter?.026:.008;
    triangle(a0,b,p,c,c,dark);triangle(b,d,p,c,c,dark);triangle(d,e,p,c,c,dark);triangle(e,a0,p,c,c,dark);
   }else{
    // Very short actual blades remain below meaningful concealment height.
    for(const direction of [0,Math.PI/2]){
     const t=turn+direction,dx2=Math.cos(t),dz2=Math.sin(t),p=at(x,z,.025);
     const left={x:x-dx2*width,z:z-dz2*width,y:p.y},right={x:x+dx2*width,z:z+dz2*width,y:p.y};
     const tip={x:x+rx*size*.16,z:z+rz*size*.16,y:p.y+size*(isSeed?.74:1)};
     triangle(left,right,tip,dark,dark,c);
     if(isSeed){const bud=.022,budColor=color(rng,1);
      triangle({x:tip.x-dx2*bud,z:tip.z-dz2*bud,y:tip.y-bud},{x:tip.x+dx2*bud,z:tip.z+dz2*bud,y:tip.y-bud},{...tip,y:tip.y+bud*2},budColor,budColor,budColor);}
    }
   }
  }
 }
 if(!positions.length)return null;
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 g.setAttribute("color",new T.Float32BufferAttribute(colors,4));g.computeVertexNormals();g.computeBoundingSphere();
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,roughness:.98,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(g,m);mesh.name="nonblocking seasonal "+style.kind;
 mesh.userData.seasonalDecoration=true;mesh.userData.collision=false;mesh.renderOrder=1;
 return mesh;
}
// One scene-local decoration group, explicit lifecycle. Repeated actual
// season/weather state reuses the object and geometry rather than allocating
// per frame. Switching style or ending the hunt disposes owned assets only.
export function regionalSeasonPresenter(scene,world,{id,siteId,anchor}={}){
 if(!scene?.isScene||typeof id!=="string"||!Object.hasOwn(family,id)||typeof siteId!=="string"||!siteId)return null;
 if(family[id]==="native-ohio"){
  return {apply:()=>({style:{id,native:true},patches:[],group:null,vertices:0}),dispose(){}};
 }
 if(!validWorld(world)||!observer(anchor))return null;
 anchor={...anchor};let group=null,current=null,currentKey=null;
 const dispose=()=>{
  if(group){group.removeFromParent();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
  group=null;current=null;currentKey=null;
 };
 function apply(sky){
  const style=regionalSeasonPresentation(id,sky);if(!style)return null;
  if(currentKey===style.key&&current)return current;
  dispose();const patches=planSeasonalSurface(world,id,siteId,anchor,style),mesh=seasonalMesh(world,style,patches);
  group=new T.Group();group.name=id+"/"+siteId+" seasonal presentation";group.userData.collision=false;
  if(mesh)group.add(mesh);
  scene.add(group);currentKey=style.key;
  current={style,patches,group,vertices:mesh?.geometry.attributes.position.count??0};return current;
 }
 return {apply,dispose};
}
