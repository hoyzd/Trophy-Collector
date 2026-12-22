// Staged ordinary non-Ohio Free Hunt viewpoints. This catalog does not grant
// launch access, replace the region's wildlife, create saves or modify world().
import {visitorHabitat} from "./v4Habitat.js";

// Established save slots 0–6 never move. Each row has a stable site ID,
// descriptive label, habitat impression and local-coordinate fractions
// [observerX/half, observerDepth/far, focusX/half, focusDepth/far].
// Each region retains the exact existing origin as the first/default site.
const data=[
 ["serengeti",[
  ["open-savanna","Open savanna","open grassland",0,0,0,.40],
  ["acacia-margin","Acacia margin","scattered canopy",-.62,.05,.08,.49],
  ["grassland-shoulder","Grassland shoulder","open flank",.59,.14,-.12,.52],
  ["western-grove-lane","Western grove lane","broken woodland",-.78,.34,-.19,.75],
  ["eastern-pan-bank","Eastern pan bank","dry waterhole approach",.76,.44,.06,.81],
  ["deep-plain-lookout","Deep plain lookout","distant open grass",.11,.61,-.12,.94]
 ]],
 ["rift-valley",[
  ["rocky-valley","Rocky valley","valley floor",0,0,0,.40],
  ["talus-edge","Talus edge","stony foreground",-.66,.07,.02,.52],
  ["rocky-shoulder","Rocky shoulder","elevated flank",.64,.20,-.09,.55],
  ["western-valley-flank","Western valley flank","rock and sparse grove",-.77,.39,-.24,.80],
  ["eastern-gully-view","Eastern gully view","eroded valley flank",.71,.47,.03,.86],
  ["upper-escarpment-lane","Upper escarpment lane","far valley rise",-.04,.63,.13,.94]
 ]],
 ["okavango",[
  ["floodplain","Floodplain","open floodplain",0,0,0,.40],
  ["outer-reed-edge","Outer reed edge","water margin",-.70,.09,-.09,.53],
  ["floodplain-shoulder","Floodplain shoulder","dry bank",.70,.12,.11,.55],
  ["western-bank-lane","Western bank lane","bank-side cover",-.86,.40,-.28,.82],
  ["eastern-water-approach","Eastern water approach","wetland flank",.79,.49,.17,.88],
  ["back-floodplain","Back floodplain","open inner wetland",.05,.63,-.12,.95]
 ]],
 ["kalahari",[
  ["dry-scrub","Dry scrub","open dry scrub",0,0,0,.40],
  ["dry-pan-edge","Dry pan edge","bare sand and scrub",-.55,.06,.02,.50],
  ["sand-shoulder","Sand shoulder","sparse sunny flank",.65,.18,-.03,.50],
  ["thorn-margin","Thorn margin","broken scrub lane",-.80,.40,-.28,.82],
  ["scrub-saddle","Scrub saddle","raised dry ground",.72,.45,.10,.84],
  ["horizon-rise","Horizon rise","deep open scrub",-.08,.61,.11,.95]
 ]],
 ["west-congo",[
  ["forest-edge","Forest edge","open forest fringe",0,0,0,.40],
  ["hardwood-fringe","Hardwood fringe","near tree cover",-.67,.06,-.04,.48],
  ["pool-fringe","Pool fringe","water-side opening",.73,.12,.16,.55],
  ["western-woodland-lane","Western woodland lane","tree-broken path",-.80,.38,-.24,.80],
  ["mixed-forest-lane","Mixed forest lane","closed flank",.74,.47,.04,.85],
  ["far-forest-opening","Far forest opening","deep glade",-.09,.62,.16,.94]
 ]],
 ["east-congo",[
  ["forest-interior","Forest interior","dense grove entrance",0,0,0,.40],
  ["understory-edge","Understory edge","near understory",-.64,.05,-.08,.48],
  ["eastern-canopy-break","Eastern canopy break","broken canopy",.77,.14,.19,.57],
  ["western-grove-gap","Western grove gap","narrow wooded opening",-.83,.45,-.26,.86],
  ["closed-canopy-lane","Closed canopy lane","dense forest flank",.78,.54,.02,.89],
  ["deep-forest-lane","Deep forest lane","interior clearing",-.10,.69,.10,.97]
 ]],
 ["reserve",[
  ["woodland-reserve","Woodland reserve","original woodland",0,0,0,.40],
  ["timber-edge","Timber edge","near woodland margin",-.59,.06,.03,.48],
  ["meadow-shoulder","Meadow shoulder","open forest margin",.64,.17,-.04,.53],
  ["woodland-crossing","Woodland crossing","western grove corridor",-.80,.39,-.25,.80],
  ["pond-side-lane","Pond-side lane","dry water-side flank",.77,.45,.09,.86],
  ["distant-timber-opening","Distant timber opening","far woodland opening",.02,.61,-.13,.95]
 ]]
];
const catalog=Object.freeze(data.map(([regionId,rows],region)=>Object.freeze(rows.map(
 ([key,label,habitat,x,depth,focusX,focusDepth],index)=>Object.freeze({
  region,regionId,index,id:regionId+"."+key,label,habitat,default:index===0,
  observer:Object.freeze({x,depth}),focus:Object.freeze({x:focusX,depth:focusDepth})
 })))));
const regionOkay=region=>Number.isInteger(region)&&region>=0&&region<catalog.length;
export function legacyViewpoints(region){return regionOkay(region)?catalog[region]:Object.freeze([]);}
export function legacyViewpoint(region,id){
 const sites=legacyViewpoints(region);
 return id===undefined?sites[0]??null:typeof id==="string"?sites.find(s=>s.id===id)??null:null;
}
export function legacyViewpointProfile(region,id){
 const site=legacyViewpoint(region,id),terrain=site&&visitorHabitat(region);
 if(!site||!terrain)return null;
 // Same physical map, regional RNG, terrain, water, cover and visitor identities.
 // Nondefault viewpoints change only the fixed observer origin and sightline.
 return {site,terrain,anchor:{x:site.observer.x*terrain.half,z:-site.observer.depth*terrain.far},
  focus:{x:site.focus.x*terrain.half,z:-site.focus.depth*terrain.far}};
}
const ordinary=h=>h&&h.free===true&&regionOkay(h.c)&&
 !h.ohio&&!h.regional&&!h.ghost&&!h.trial&&!h.hide&&!h.survey&&!h.expansionField;
export function selectedLegacyViewpoint(hunt){
 return ordinary(hunt)?legacyViewpoint(hunt.c,hunt.legacyViewpoint):null;
}
export function selectLegacyViewpoint(hunt,id){
 // Only annotate a hunt already created by the existing guarded Free Hunt
 // planner; never infer access or write a population/save/progression field.
 if(!ordinary(hunt)||hunt.started)return null;
 const site=legacyViewpoint(hunt.c,id);
 if(!site)return null;
 if(site.default){
  if(!Object.hasOwn(hunt,"legacyViewpoint"))return hunt;
  const {legacyViewpoint:ignored,...rest}=hunt;return rest;
 }
 return {...hunt,legacyViewpoint:site.id};
}

const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);
const validTerrain=(world,profile)=>world&&world.habitat?.name===profile.terrain.name&&
 world.habitat.half===profile.terrain.half&&world.habitat.far===profile.terrain.far&&
 typeof world.height==="function"&&typeof world.water==="function"&&Array.isArray(world.obstacles);
const offsets=[[0,0],...Array.from({length:6},(_,i)=>i+1).flatMap(r=>
 [[-r,0],[r,0],[0,-r],[0,r],[-r,-r],[-r,r],[r,-r],[r,r]])];
function clearFootprint(p,world,terrain,pad=1.05){
 if(!point(p)||Math.abs(p.x)>terrain.half-2||p.z>0||p.z<-(terrain.far-2))return false;
 if(world.water(p.x,p.z)||Array.from({length:8},(_,i)=>i*Math.PI/4).some(a=>world.water(p.x+pad*Math.cos(a),p.z+pad*Math.sin(a))))return false;
 return world.obstacles.every(o=>point(o)&&Number.isFinite(o.r)&&o.r>=0&&
   Math.hypot(p.x-o.x,p.z-o.z)>=o.r+pad);
}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export function resolveLegacyViewpoint(world,region,id,cover,{clearSightline,clearance=1.05,preferredFocus}={}){
 const profile=legacyViewpointProfile(region,id);
 if(!profile||!validTerrain(world,profile)||!Number.isFinite(clearance)||clearance<1.05||clearance>3)return null;
 const eye=cover==="stand"?3.3:1.46;
 // Existing route deliberately keeps identical camera height, origin and aim.
 if(profile.site.default)return {id:profile.site.id,x:0,y:eye,z:0,yaw:0,pitch:cover==="stand"?-.15:-.039,default:true,checkedSightline:false};
 for(const [dx,dz] of offsets){
  const p={x:profile.anchor.x+dx,z:profile.anchor.z+dz};
  if(!clearFootprint(p,world,profile.terrain,clearance))continue;
  const height=world.height(p.x,p.z);
  if(!Number.isFinite(height))continue;
  const origin={...p,y:height+eye};
  // Try the authored distant focal point first, then genuine nearer lanes
  // in a small fan around that planned direction. Dense wooded terrain can
  // obscure every distant centre-line while still offering meaningful local
  // sightings. Keep an actual ray check and minimum 12m lane; no unsafe pose.
  const primary=[[0,0],[-5,0],[5,0],[0,-6],[-8,-4],[8,-4],[0,5]].map(([tx,tz])=>({
   x:profile.focus.x+tx,z:profile.focus.z+tz}));
  const center=Math.atan2(p.x-profile.focus.x,p.z-profile.focus.z);
  const fan=[15,21,30].flatMap(d=>[0,-.18,.18,-.36,.36,-.54,.54].map(offset=>{
   const yaw=clamp(center+offset,-1.09,1.09);
   return {x:p.x-Math.sin(yaw)*d,z:p.z-Math.cos(yaw)*d};
  }));
  // An authored physical landmark layer may prefer the actual scene's
  // feature positions, without bypassing the real visibility checks. The
  // original default, generic site focus and ray-fan fallbacks are retained.
  const featureTargets=Array.isArray(preferredFocus)?preferredFocus.filter(point).slice(0,8).flatMap(q=>
   [[0,0],[-3,0],[3,0],[0,-4]].map(([x,z])=>({x:q.x+x,z:q.z+z}))):[];
  for(const targetPoint of [...featureTargets,...primary,...fan]){
   const focus={x:clamp(targetPoint.x,-profile.terrain.half+2,profile.terrain.half-2),
    z:clamp(targetPoint.z,-profile.terrain.far+2,p.z-8)};
   if(Math.hypot(focus.x-p.x,focus.z-p.z)<12)continue;
   const yaw=Math.atan2(p.x-focus.x,p.z-focus.z);
   if(Math.abs(yaw)>1.1)continue;
   const targetHeight=world.height(focus.x,focus.z);
   if(!Number.isFinite(targetHeight))continue;
   const target={...focus,y:targetHeight+1.2};
   if(clearSightline!==undefined&&(typeof clearSightline!=="function"||clearSightline(origin,target)!==true))continue;
   const pitch=clamp(Math.atan2(target.y-origin.y,Math.hypot(target.x-origin.x,target.z-origin.z)),-.24,.18);
   return {id:profile.site.id,...origin,yaw,pitch,default:false,checkedSightline:typeof clearSightline==="function"};
  }
 }
 return null; // No random fallback, no unverified unsafe location.
}

// Optional authored-only observer solver. The generic legacy/default
// observer is not changed. Prefer a demonstrably visible landmark and an
// independent open actor lane, over an arbitrary free-hunt anchor.
export function resolveAuthoredLandmarkViewpoint(baseWorld,world,region,id,cover,features,clearSightline){
 const profile=legacyViewpointProfile(region,id);
 if(!profile||profile.site.default||!validTerrain(world,profile)||!Array.isArray(features))return null;
 const eye=cover==="stand"?3.3:1.46;
 const visible=(w,o,t)=>typeof clearSightline!=="function"||clearSightline(w,o,t)===true;
 const targets=features.filter(point).slice(0,6),candidates=[];
 for(const [i,f] of targets.entries()){
  for(const d of (region===4||region===5?[6.5,8,10,13,16,20,24]:[10,13,16,20,24]))for(const yaw of [0,-.25,.25,-.5,.5,-.75,.75,-1.0,1.0]){
   const p={x:f.x+Math.sin(yaw)*d,z:f.z+Math.cos(yaw)*d};
   if(!clearFootprint(p,world,profile.terrain,2.2))continue;
   const anchorD=Math.hypot(p.x-profile.anchor.x,p.z-profile.anchor.z);
   if(anchorD>70)continue;
   const stumpFocus=targets[0]?.kind==="logging-stump";
   const focusPriority=["waterhole","mineral-rock","fallen-timber","logging-stump","trail-marker"].includes(targets[0]?.kind)?32:5;
   const score=anchorD*(stumpFocus ? .27 : .8)+i*focusPriority+Math.abs(d-(region===4||region===5?9:14))*(stumpFocus?3:.6)+Math.abs(yaw)*.4;
   candidates.push({f,p,d,yaw,score});
  }
 }
 candidates.sort((a,b)=>a.score-b.score);
 for(const {f,p,d,yaw} of candidates){
  const h=world.height(p.x,p.z),targetHeight=world.height(f.x,f.z);
  if(!Number.isFinite(h)||!Number.isFinite(targetHeight))continue;
  const origin={...p,y:h+eye};
  // Real base-world ray to the landmark's visible silhouette; a landmark
  // must not be considered seen merely because a generic lane is clear.
  const isGround=/trail|track|lick|lane/.test(f.kind??"");
  const isSolid=/mound|rock|marker|timber|stump|boardwalk|bridge/.test(f.kind??"");
  const featureOffset=f.kind==="logging-stump" ? .57 : f.kind?.includes("tree") ? 2.1 : isSolid ? 1.2 : isGround ? .16 : .48;
  const featureY=targetHeight+featureOffset;
  if(!visible(baseWorld,origin,{x:f.x,z:f.z,y:featureY}))continue;
  const lane=(f.kind==="logging-stump"?[12,16,23,30]:[16,23,30]).some(range=>[-.30,.30,-.52,.52,-.78,.78,0].some(delta=>{
   const tYaw=yaw+delta,x=p.x-Math.sin(tYaw)*range,z=p.z-Math.cos(tYaw)*range;
   if(Math.abs(x)>profile.terrain.half-1||z< -profile.terrain.far+1||z>0||world.water(x,z))return false;
   return visible(world,origin,{x,z,y:world.height(x,z)+1.1});
  }));
  if(!lane)continue;
  const pitch=clamp(Math.atan2(featureY-origin.y,d),-.24,.18);
  return {id:profile.site.id,...origin,yaw,pitch,default:false,checkedSightline:typeof clearSightline==="function",framedLandmark:f.kind};
 }
 return null;
}
