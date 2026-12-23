import {expansionSiteForSlot,expansionWater} from "./v4ExpansionTerrain.js";
import {localMonth} from "./v4RegionalCalendar.js";
import {regionId,regionKey,isVisitorSlot} from "./v4RegionSlots.js";
import {planNavigation} from "./v4Navigation.js";
import {randomStream} from "./dna.js";
// Optional plot improvements; all bonuses are bounded game ecology values.
// Time uses the biological month, never the device clock.
export const crops=Object.freeze({
  clover:Object.freeze({label:"Clover",establish:2,forage:[.1,.1,.3,.8,1,1,1,.9,.8,.6,.3,.1]}),
  brassica:Object.freeze({label:"Brassica",establish:3,forage:[.7,.45,.2,.1,.1,.25,.5,.8,1,1,1,.85]}),
});
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export const habitatTick=(w,at=w.seconds)=>Math.floor((w.bioSeconds??at)/30);
export const cropSite=site=>[0,2,4,7].includes(site);
export function validHabitatImprovement(value,tick,site){
  if(value===undefined)return true;
  if(!value||typeof value!=="object"||Array.isArray(value)||!nat(tick))return false;
  if(Object.keys(value).some(k=>!["crop","planted","cover"].includes(k)))return false;
  if(value.cover!==undefined&&(!nat(value.cover)||value.cover>tick))return false;
  if(value.crop===undefined)return value.planted===undefined;
  return cropSite(site)&&Object.hasOwn(crops,value.crop)&&nat(value.planted)&&value.planted<=tick;
}
export function improveHabitat(w,site,kind){
  if(!nat(site)||!w?.farm?.plots?.[site])return false;
  const tick=habitatTick(w),plot=w.farm.plots[site];
  if(!validHabitatImprovement(plot.habitat,tick,site))return false;
  const next={...plot.habitat};
  if(kind==="cover"){
    if(next.cover!==undefined)return false;
    next.cover=tick;
  }else if(kind==="clearCover"){
    if(next.cover===undefined)return false;
    delete next.cover;
  }else if(kind==="clearCrop"){
    if(next.crop===undefined)return false;
    delete next.crop;delete next.planted;
  }else if(cropSite(site)&&Object.hasOwn(crops,kind)){
    if(next.crop===kind)return false;
    next.crop=kind;next.planted=tick;
  }else return false;
  if(Object.keys(next).length)plot.habitat=next;else delete plot.habitat;
  return true;
}
export function habitatEffect(plot,tick){
  const h=plot?.habitat;
  if(!h||!nat(tick))return {forage:0,shelter:0,cropReady:false,coverReady:false};
  const crop=Object.hasOwn(crops,h.crop)?crops[h.crop]:null;
  const cropReady=!!crop&&nat(h.planted)&&tick-h.planted>=crop.establish;
  const coverReady=nat(h.cover)&&tick-h.cover>=3;
  return {forage:cropReady?crop.forage[tick%12]:0,shelter:coverReady?1:0,cropReady,coverReady};
}
// Food attracts hungry animals; cover favors cautious animals at rest.
// Never guarantees a crossing, changes genetics or overrides capacity.
export function habitatAttraction(plot,tick,hunger,temper,daylight){
  const {forage,shelter}=habitatEffect(plot,tick);
  return 1.65*forage*(.25+1.8*hunger)+shelter*(.3+.7*temper)*(daylight?1.2:.45);
}
export function habitatGrazing(plot,tick,base){
  return Math.min(1,base+habitatEffect(plot,tick).forage*.28);
}
export function habitatRest(plot,tick,base){
  return Math.min(.85,base+.22*habitatEffect(plot,tick).shelter);
}
// Applied once on an actual completed grazing visit, not on each frame.
export function habitatNutrition(plot,tick){
  return .018*habitatEffect(plot,tick).forage;
}

// Non-Ohio free-hunt habitats use the same real coordinates for visitors,
// terrain, rendering, and obstruction. Campaign scenes remain unchanged.
const visitorRegions=[
 ["Open savanna",52,105,3.0,.008,[[-32,39,8],[25,56,6],[-38,82,8],[29,94,7]]],
 ["Rocky valley",48,92,6.0,.010,[[-24,37,7],[25,56,7],[-32,76,6],[28,82,6]]],
 ["Floodplain",44,78,1.5,.014,[[-31,37,6],[28,42,6],[-24,62,7],[24,69,7]]],
 ["Dry scrub",55,110,3.8,.007,[[-38,39,5],[31,56,5],[-40,84,6],[33,101,6]]],
 ["Forest edge",43,88,3.0,.017,[[-18,19,6],[30,39,7],[-26,51,7],[11,57,7],[-31,75,7],[24,78,6]]],
 ["Forest interior",36,73,2.7,.021,[[-15,17,5],[19,40,6],[-22,43,6],[-8,54,5],[17,61,6],[-24,64,6]]],
 ["Woodland reserve",49,98,4.5,.011,[[-30,39,7],[31,48,7],[-19,63,8],[24,76,8],[-32,86,7]]]
];
export function visitorHabitat(region,site=0){
 const extra=expansionSiteForSlot(region,site);
 if(extra)return extra;
 const p=visitorRegions[region];
 if(!p)return null;
 const [name,half,far,relief,fog,groves]=p;
 return {name,half,near:12,far,relief,fog,groves:groves.map(([x,depth,r])=>({x,z:-depth,r}))};
}
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export function visitorTerrain(profile,region,x,z){
 if(!profile)return 0;
 const wet=region===2||region>3,depth=-z;
 const pool=(x/(wet?24:10))**2+((depth-(wet?24:26))/7)**2;
 // Blend to the actual flat pool and preserve the observer's ground.
 const bank=clamp((pool-1)/.65,0,1),distance=clamp((depth-8)/16,0,1);
 return bank*distance*profile.relief*(.5+.27*Math.sin(x*.11+depth*.09)+.23*Math.cos(depth*.15-x*.06));
}
// Conservative terrain broad-phase for a sightline. The renderer verifies
// the candidate against the actual ground mesh before reporting blockage.
export function visitorTerrainCandidate(origin,direction,distance,height){
 if(!Number.isFinite(distance)||distance<=0)return false;
 const step=Math.max(1,distance/96),start=Math.min(step*.5,distance*.5);
 for(let t=start;t<distance-.08;t+=step){
  const x=origin.x+direction.x*t,z=origin.z+direction.z*t,y=origin.y+direction.y*t;
  if(y<height(x,z)+.2)return true;
 }
 return false;
}
export function visitorCover(profile){
 if(!profile)return [];
 return profile.groves.flatMap(({x,z,r},i)=>Array.from({length:5},(_,j)=>{
  const angle=(j/5+i*.19)*Math.PI*2,rad=r*(j===0?0:.72);
  return {x:x+Math.cos(angle)*rad,z:z+Math.sin(angle)*rad,h:5+((i*3+j*2)%7)};
 }));
}
// Distribute solid cover through foreground, midground and the deep usable
// habitat. Open terrain keeps wider lanes; wooded regions get brush islands.
// Every footprint corresponds to the geometry generated by world().
export function visitorLandscapeProps(profile,region){
 if(!profile)return [];
 const rng=randomStream("regional-solid-cover/"+(profile.key??region)),wet=region===2||region>3;
 const water=(x,z)=>profile.key?expansionWater(profile,x,z):(x/(wet?24:10))**2+((z+(wet?24:26))/7)**2<=1.16;
 const items=[];
 const counts=profile.key?[profile.shape==="ridge"?60:profile.shape==="dune"?36:43,Math.round(17*profile.brushDensity*(profile.shape==="forest"?1.6:1))]:region===1?[56,12]:region===4||region===5?[40,36]:region===6?[44,27]:region===2?[36,25]:[43,16];
 for(const [kind,count] of [["rock",counts[0]],["brush",counts[1]]]){
  for(let band=0;band<3;band++)for(let i=0;i<count;i++){
   const largeRock=profile.key&&kind==="rock"&&(profile.shape==="ridge"||profile.shape==="dune")&&i%7===0;
   const r=kind==="rock"?(largeRock?1.7+1.6*rng():.42+1.18*rng()):.85+1.05*rng();
   for(let attempt=0;attempt<12;attempt++){
    let x=(rng()*2-1)*(profile.key&&band===0&&i%3===0?Math.min(29,profile.half-r-1):profile.half-r-1);
    const near=profile.near+(profile.far-profile.near)*band/3;
    const far=profile.near+(profile.far-profile.near)*(band+1)/3;
    let z=-(near+r+(far-near-2*r)*rng());
    // Edges of groves collect undergrowth; retain scattered cover and
    // a uniform fallback so every depth band still has open routes.
    if(kind==="brush"&&profile.groves.length&&attempt<6&&rng()<.72){
     const grove=profile.groves[Math.floor(rng()*profile.groves.length)];
     const angle=rng()*Math.PI*2,reach=grove.r*(.7+1.1*rng());
     const gx=grove.x+Math.cos(angle)*reach,gz=grove.z+Math.sin(angle)*reach;
     if(Math.abs(gx)+r<profile.half&&-gz>=near+r&&-gz<=far-r){x=gx;z=gz;}
    }
    if((z>-22&&Math.abs(x)<5)||water(x,z)||items.some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r+.45))continue;
    items.push({kind,x,z,r,h:kind==="rock"?(largeRock?1.5+1.6*rng():.3+1.05*rng()):.9+1.25*rng()});
    break;
   }
  }
 }
 return items;
}
// Additional near/midground shrub islands fill the previously bare
// foreground without placing solid walls across the observer's view.
// Keep separate from the deep structure generator for stable old props.
export function visitorUnderstory(profile,region,existing=visitorLandscapeProps(profile,region)){
 if(!profile)return [];
 const rng=randomStream("regional-understory/"+(profile.key??region)),wet=region===2||region>3;
 const target=profile.key?Math.round(24*profile.brushDensity):[10,16,22,14,33,42,29][region]??0;
 const placed=[];
 const pool=(x,z)=>profile.key?expansionWater(profile,x,z):(x/(wet?24:10))**2+((z+(wet?24:26))/7)**2<=1.22;
 for(let i=0;i<target;i++){
  const side=i%2?1:-1;
  for(let attempt=0;attempt<24;attempt++){
   const r=.65+1.15*rng(),h=.75+1.05*rng();
   const x=side*(5+r+((profile.key?Math.min(34,profile.half):profile.half)-7-2*r)*rng());
   const z=-(9+r+(Math.min(profile.far*.55,48)-9-2*r)*rng());
   if(pool(x,z)||Math.abs(x)<5+r||existing.some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r+.35)||
      placed.some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r+.6))continue;
   placed.push({kind:"brush",x,z,r,h});break;
  }
 }
 return placed;
}
// Expansion-only close cover framing at the perimeter of the observable
// lane. Solid rocks and shrubs are actual collision and occlusion props;
// maintain the five-metre central corridor and preserve all legacy/deep
// structures by authoring a separate deterministic profile layer.
export function visitorForeground(profile,region,existing=[]){
 if(!profile?.key)return [];
 const rng=randomStream("regional-foreground/"+profile.key),placed=[];
 const rockHeavy=["ridge","dune"].includes(profile.shape)||["alpine","scrub","eucalypt"].includes(profile.treeKind);
 const wet=profile.shape==="wetland"||["palm","mangrove","cypress","tropical"].includes(profile.treeKind);
 const atlas=profile.id==="colorado"&&profile.site===0;
 const target=atlas?20:rockHeavy?18:wet?14:16;
 for(let i=0;i<target;i++){
  const side=i%2?1:-1;
  const kind=(atlas?i%3!==1:rockHeavy?i%4!==2:wet?i%5===0:i%3===0)?"rock":"brush";
  for(let attempt=0;attempt<32;attempt++){
   const r=kind==="rock"?.28+.8*rng():.45+.88*rng(),h=kind==="rock"?.18+.75*rng():.45+.85*rng();
   // Broken groups in the two frame edges, never a continuous row.
   // Low, scattered rocks frame the actual lake, but stay outside the
   // sightline opened in the earlier benchmark. Left-hand groups can be
   // taller; the open right-hand view remains clear of tall brush.
   const z=-(7.5+(i%3)*3.8+rng()*4.4);
   const x=side*(5+r+rng()*Math.min(atlas?25:12,profile.half*.22));
   if(atlas&&x>0&&z>-36&&Math.abs(x-profile.water.x*(-z)/(-profile.water.z))<8)continue;
   if(Math.abs(x)+r>=profile.half||expansionWater(profile,x,z)||
      [...existing,...placed].some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r+.25))continue;
   placed.push({kind,x,z,r,h:atlas&&kind==="rock"?h*.8:h});break;
  }
 }
 return placed;
}
// An independent dry shoreline layer. Never changes the strict foreground
// range or the existing shared habitat definitions for the other 71 sites.
export function visitorAtlasShore(profile,existing=[]){
 if(profile?.id!=="colorado"||profile.site!==0||!profile.water)return [];
 const rng=randomStream("atlas-shore/"+profile.key),w=profile.water,placed=[];
 for(let i=0;i<18;i++)for(let attempt=0;attempt<40;attempt++){
  const a=rng()*Math.PI*2,kind=i%4===0?"brush":"rock";
  const r=kind==="rock"?.45+1.05*rng():.65+.55*rng();
  const margin=r+1.1+rng()*2.8;
  const x=w.x+(w.rx+margin)*Math.cos(a),z=w.z+(w.rz+margin)*Math.sin(a);
  if(z>=-22||z< -49||x-r<5||x+r>=profile.half)continue;
  // Do not put a physical prop across the open observer-to-lake corridor.
  if(Math.abs(x-w.x*Math.min(1,-z/-w.z))<8&&z>w.z)continue;
  if([ [x,z],[x-r,z],[x+r,z],[x,z-r],[x,z+r] ].some(([u,v])=>expansionWater(profile,u,v)))continue;
  if([...existing,...placed].some(o=>Math.hypot(x-o.x,z-o.z)<r+o.r+.45))continue;
  placed.push({kind,x,z,r,h:kind==="rock"?.24+.62*rng():.45+.4*rng()});break;
 }
 return placed;
}
// Rebalance the grass budget toward the visible foreground; patch
// distribution and height differ by habitat rather than uniform noise.
export function visitorGrassTufts(profile,region){
 if(!profile)return [];
 const rng=randomStream("regional-grass/"+(profile.key??region)),wet=region===2||region>3,forest=profile.key?profile.shape==="forest":region>=4;
 const n=profile.key?Math.round(3450+Math.min(1250,900*profile.brushDensity)):[3400,3250,3750,2800,4000,4300,3900][region]??2900;
 const patchCount=forest?16:11,patches=[];
 for(let i=0;i<patchCount;i++)patches.push({x:(rng()*2-1)*(profile.key?Math.min(31,profile.half*.86):profile.half*.86),z:-(7+rng()*Math.min(profile.far-7,45)),r:2.5+5*rng()});
 const result=[];
 for(let i=0;i<n;i++){
  let x,z;
  if(profile.key&&i>=n*.82){
   // Reallocate, not increase, the existing vegetation instance budget.
   // Small visible ground-level clumps frame the actual observation view.
   const patch=(i%9),center=-10+patch*2.5,depth=5+(patch%4)*3.1;
   x=clamp(center+(rng()*2-1)*(1.6+rng()*1.6),-profile.half,profile.half);
   z=-clamp(depth+(rng()*2-1)*2.9,3.2,profile.far);
  }else if(i<n*(profile.key?.68:.54)){
   const p=patches[i%patchCount],angle=rng()*2*Math.PI,d=p.r*Math.sqrt(rng());
   x=clamp(p.x+Math.cos(angle)*d,-profile.half,profile.half);
   z=clamp(p.z+Math.sin(angle)*d,-profile.far,-3);
  }else{
   x=(rng()*2-1)*profile.half;
   z=-(3+rng()*(profile.far-3));
  }
  const water=profile.key?expansionWater(profile,x,z):(x/(wet?24:10))**2+((z+(wet?24:26))/7)**2<=1.04;
  const dry=profile.key?profile.treeKind==="alpine"||profile.treeKind==="eucalypt"||profile.treeKind==="scrub":region===3;
  const h=water?.001:(forest?.18:dry?.10:.13)+rng()*(forest?.62:dry?.31:.46);
  result.push([x,z,h]);
 }
 // Colorado's approved basin needs actual meadow cover rather than a flat
 // ground tint. Keep the existing tuft positions and add a bounded,
 // independently seeded field of uneven patches. The center remains short
 // enough to observe wildlife, and the lake and shoreline stay dry.
 if(profile.id==="colorado"&&profile.site===0){
  const meadow=randomStream("atlas-meadow/"+profile.key);
  const centers=[[-9,-7,4],[-14,-16,6],[-23,-24,8],[-30,-39,10],
    [8,-6,3],[14,-9,4],[29,-20,5],[35,-37,8],[-6,-25,5],[-12,-49,8]];
  for(let i=0;i<2200;i++){
   const [cx,cz,r]=centers[i%centers.length],a=meadow()*Math.PI*2,d=r*Math.sqrt(meadow());
   const x=cx+Math.cos(a)*d,z=Math.min(-3.2,cz+Math.sin(a)*d*.75);
   if(expansionWater(profile,x,z)||expansionWater(profile,x+.18,z))continue;
   const short=Math.abs(x)<5||z>-12&&Math.abs(x)<9;
   const h=short?.09+meadow()*.11:.21+meadow()*.44;
   result.push([x,z,h]);
  }
 }
 return result;
}
export function visitorEntry(profile,random=Math.random,clear=()=>true){
 if(!profile)return null;
 // Retain near opportunities, while allowing actual distant individuals.
 // Never substitute a decorative distant silhouette for a real resident.
 const roll=random(),band=roll<.42?0:roll<.78?1:2;
 const ranges=[[profile.near,Math.min(25,profile.far)],[Math.min(25,profile.far),Math.min(39,profile.far)],[Math.min(39,profile.far),profile.far]];
 const [near,far]=ranges[band];
 for(let i=0;i<12;i++){
  const d=near+(far-near)*random(),x=(random()<.5?-1:1)*Math.min(profile.half-2,6+d*.26+random()*4);
  if(clear(x,-d))return {x,z:-d};
 }
 for(const x of [-8,8,-4,4,0])if(clear(x,-profile.near))return {x,z:-profile.near};
 return null;
}

// Ordinary visitor weather follows the shared saved simulation clock, not
// wall time or re-entry. Climate weights are fictional gameplay tuning.
const climates=[
 ["Clear","Clear","Cloudy","Rain"],
 ["Clear","Cloudy","Mist","Rain"],
 ["Clear","Mist","Rain","Rain"],
 ["Clear","Clear","Clear","Cloudy"],
 ["Mist","Cloudy","Rain","Rain"],
 ["Mist","Mist","Rain","Rain"],
 ["Clear","Cloudy","Mist","Rain"]
];
// Regional weather profiles use saved simulation time and stable IDs.
const expansionClimate={
 colorado:[["Clear","Cloudy","Mist","Rain"],"north",3],
 florida:[["Clear","Cloudy","Rain","Rain"],"tropical",0],
 brazil:[["Mist","Rain","Rain","Cloudy"],"tropical",0],
 canada:[["Clear","Cloudy","Mist","Rain"],"north",5],
 texas:[["Clear","Clear","Cloudy","Rain"],"north",2],
 alaska:[["Clear","Cloudy","Mist","Rain"],"north",8],
 "australian-outback":[["Clear","Clear","Clear","Cloudy"],"south",2],
 montana:[["Clear","Cloudy","Mist","Rain"],"north",4],
 siberia:[["Clear","Cloudy","Mist","Rain"],"north",6],
 louisiana:[["Clear","Mist","Rain","Rain"],"north",2],
 "new-zealand":[["Clear","Cloudy","Mist","Rain"],"south",3],
 himalayas:[["Clear","Cloudy","Mist","Rain"],"north",2]
};
export function visitorWeather(region,key,seconds,month=Math.floor(seconds/30)%12){
 const added=expansionClimate[regionId(region)];
 const climate=climates[region]??added?.[0];
 if(!climate||!Number.isFinite(seconds))return null;
 const at=Math.max(0,seconds),slot=Math.floor(at/75);
 const rng=randomStream(String(key)+"/visitor-weather/"+region+"/"+slot);
 const weather=climate[Math.floor(rng()*climate.length)];
 const wind=Math.floor(rng()*8);
 const hour=((at+210)%360)/15;
 const minutes=Math.floor(hour*60),clock=String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");
 const hemisphere=added?.[1]??(region===6?"north":"tropical");
 const shifted=localMonth(month,region);
 const seasonal=hemisphere!=="tropical";
 const season=seasonal?["Winter","Spring","Summer","Autumn"][Math.floor(((shifted+1)%12)/3)]:((regionId(region)==="florida"?[4,5,6,7,8,9]:[0,1,2,3,10,11]).includes(month)?"Wet season":"Dry season");
 const daylightHours=seasonal?12+(added?.[2]??3)*Math.sin((shifted-2)*Math.PI/6):12;
 const sunrise=12-daylightHours/2,sunset=12+daylightHours/2;
 const sun=clamp(Math.sin((hour-sunrise)/daylightHours*Math.PI),0,1);
 const day=hour>=sunrise&&hour<=sunset,twilight=Math.min(Math.abs(hour-sunrise),Math.abs(hour-sunset))<1;
 const phase=twilight?(hour<12?"Dawn":"Dusk"):day?"Day":"Night";
 const light=.19+.81*Math.pow(sun,.6);
 const snow=seasonal&&season==="Winter"&&weather==="Rain"&&(!added||!["texas","australian-outback","louisiana"].includes(regionId(region)));
 const night=phase==="Night";
 return {weather:snow?"Snow":weather,precipitation:weather==="Rain"?(snow?"Snow":"Rain"):null,wind,hour,season,phase,night,
  fog:weather==="Mist"?1.75:weather==="Rain"?1.43:weather==="Cloudy"?1.12:1,
  light:light*(weather==="Rain"?.73:weather==="Cloudy"||weather==="Mist"?.84:1),
  shelter:weather==="Rain"?.9:weather==="Mist"?.35:0,
  thirst:(region===3||regionId(region)==="australian-outback"||regionId(region)==="texas")&&weather==="Clear"?1.4:weather==="Rain"?.8:season==="Dry season"?1.17:1,
  label:clock+" · "+(snow?"Snow":weather)+" · "+season};
}

// Segment checks prevent fast-moving visitor rigs crossing solid props
// between frames. An actor already overlapping a prop may move outward.
export function visitorPathClear(from,to,obstacles=[],padding=.35){
 const dx=to.x-from.x,dz=to.z-from.z,d2=dx*dx+dz*dz;
 return obstacles.every(o=>{
  const r=o.r+padding,ax=from.x-o.x,az=from.z-o.z,bx=to.x-o.x,bz=to.z-o.z;
  const initial=ax*ax+az*az,final=bx*bx+bz*bz;
  if(initial<r*r)return final>initial&&ax*dx+az*dz>=0;
  const u=d2?clamp(-(ax*dx+az*dz)/d2,0,1):0;
  return (ax+dx*u)**2+(az+dz*u)**2>=r*r;
 });
}
// Use one direct segment or a bounded local detour around obstacles;
// do not teleport or change the actor's saved identity.
export function visitorHeading(from,goal,obstacles=[],padding=.35){
 const dx=goal.x-from.x,dz=goal.z-from.z,dist=Math.hypot(dx,dz);
 if(dist<.01)return null;
 const angle=Math.atan2(-dz,dx),reach=Math.min(2.4,dist);
 for(const offset of [0,.42,-.42,.85,-.85,1.3,-1.3,1.57,-1.57]){
  const heading=angle+offset;
  const to={x:from.x+Math.cos(heading)*reach,z:from.z-Math.sin(heading)*reach};
  if(visitorPathClear(from,to,obstacles,padding))return heading;
 }
 return null;
}

// Treat nearby live herd members as moving footprints. The same list
// is used for route selection and the actual movement segment so a
// destination heading cannot silently discard social separation.
// Bounded local detours supplement cheap per-frame steering. Only
// blocked or stalled purposeful travel asks the planner for a new path.
// All resulting steps still pass the field's live collision checks.
export function visitorDetour(state,{from,goal,at,habitat,padding=.35,blocked=false,obstacles=()=>[]}){
 const point=p=>({x:p.x,z:p.z}),gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 if(!goal||!habitat||!Number.isFinite(at)||gap(from,goal)<.55)return {state:null,goal};
 if(!state||gap(state.target,goal)>2)state={target:point(goal),mark:point(from),at,check:at,path:[]};
 while(state.path.length&&gap(from,state.path[0])<.65)state.path.shift();
 if(state.path.length&&!blocked)return {state,goal:state.path[0]};
 if(at<state.check)return {state,goal:state.path[0]??goal};
 const stalled=at-state.at>=1.2&&gap(state.mark,from)<.45;
 if(!blocked&&!stalled){
  if(at-state.at>=1.2){state.mark=point(from);state.at=at;}
  return {state,goal};
 }
 state.check=at+1.4;state.mark=point(from);state.at=at;state.path=[];
 const d=gap(from,goal),fraction=Math.min(1,12/d);
 const target={x:from.x+(goal.x-from.x)*fraction,z:from.z+(goal.z-from.z)*fraction};
 const bounds={minX:Math.max(-habitat.half,from.x-17),maxX:Math.min(habitat.half,from.x+17),
  minZ:Math.max(-habitat.far,from.z-17),maxZ:Math.min(-10,from.z+17)};
 const route=planNavigation(from,target,{bounds,obstacles:obstacles()},{padding,cell:1.5,budget:320});
 if(route?.length>1)state.path=route.slice(1);
 return {state,goal:state.path[0]??goal};
}

export function visitorPeerObstacles(actor,herd,reach=5,ignored=null){
 const p=actor.root.position,result=[];
 for(const other of herd){
  if(other===actor||other===ignored||other.mode==="down"||!other.root?.position)continue;
  const q=other.root.position,r=Math.max(.18,other.root.scale.x*.56);
  if((q.x-p.x)**2+(q.z-p.z)**2<=(reach+r)**2)result.push({x:q.x,z:q.z,r});
 }
 return result;
}
export function visitorPace(current,target,dt,urgent=false){
 current=Number.isFinite(current)?Math.max(0,current):0;
 target=Number.isFinite(target)?Math.max(0,target):0;
 if(!Number.isFinite(dt)||dt<=0)return 0;
 const rate=target>current?(urgent?7:2.2):(urgent?9:4.8);
 return current+clamp(target-current,-rate*dt,rate*dt);
}

export function companionEntry(profile,position,clear,scale=1){
 if(!profile||!position)return null;
 for(const r of [2.6,4,5.5,7.5,10,13])for(const angle of [0,Math.PI,Math.PI/2,-Math.PI/2,.8,-.8,2.4,-2.4]){
  const x=position.x+Math.cos(angle)*r*Math.max(.8,scale),z=position.z+Math.sin(angle)*r*Math.max(.8,scale);
  if(Math.abs(x)<=profile.half&&z<=-10&&z>=-profile.far&&clear(x,z))return {x,z};
 }
 return null;
}

// The first rollout stages live rig counts below the ecological maxima.
// Slow devices stop admitting new visitors rather than deleting live ones.
export function visitorRigBudget(slowFrames=0,limited=false,ceiling=16){
 return limited?8:slowFrames>=10?10:clamp(ceiling,16,40);
}
// A new field session begins with the existing conservative limit. Only
// sustained fast frame times with a nearly full herd permit the next step.
// Admission shrinks without deleting any animal already in the field.
export function visitorCapacityStep(state,{dt,count,pressure=0,limited=false,focused=false}){
 const ceiling=clamp(state.ceiling??16,16,40);
 if(limited||pressure>=10)return {ceiling:16,stable:0};
 if(pressure>0||dt>(ceiling>=24?.025:.03)||dt<=0)return {ceiling,stable:0};
 if(count<ceiling-3||focused)return {ceiling,stable:0};
 const stable=(state.stable??0)+dt;
 const qualification=ceiling>=24?12:8;
 if(stable>=qualification&&ceiling<40)return {ceiling:ceiling+4,stable:0};
 return {ceiling,stable:Math.min(qualification,stable)};
}
export function visitorPoseInterval({distance,scale=1,focused=false,urgent=false,slow=false,peripheral=false}){
 if(focused||urgent||distance<14*Math.max(.7,scale))return 0;
 if(peripheral)return slow?.36:.24;
 if(distance<28)return slow?.12:.065;
 return slow?.24:.125;
}

// Conservative horizontal frustum, including the animal's angular width.
// The camera may pan or zoom, so this is evaluated on actual field state.
export function visitorOutsideView(point,view,radius=1.7){
 const dx=point.x-view.x,dz=point.z-view.z,distance=Math.hypot(dx,dz);
 if(distance<radius)return false;
 const delta=Math.atan2(-dx,-dz)-view.yaw;
 const angle=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)));
 const half=Math.atan(Math.tan(view.fov*Math.PI/360)*view.aspect);
 return angle>half+Math.asin(Math.min(1,radius/distance))+.05;
}
// Prefer a normal encounter location when hidden; otherwise try covered
// boundary approaches. No fallback to a visibly occupied lane.
export function concealedVisitorEntry(profile,random,clear,hidden){
 const allowed=(x,z)=>clear(x,z)&&hidden(x,z);
 const entry=visitorEntry(profile,random,allowed);
 if(entry)return entry;
 for(const d of [profile.near+2,profile.far*.55,profile.far-2])
  for(const side of [-1,1]){
   const x=side*(profile.half-1),z=-d;
   if(allowed(x,z))return {x,z};
  }
 return null;
}
export function visitorExit(profile,position,hidden=()=>false){
 const z=clamp(position.z,-profile.far-3,-10),edge=profile.half+7;
 const choices=[{x:-edge,z},{x:edge,z},{x:-edge,z:-profile.far-3},{x:edge,z:-profile.far-3}];
 const score=p=>Math.hypot(p.x-position.x,p.z-position.z)+(hidden(p.x,p.z)?0:12);
 return choices.sort((a,b)=>score(a)-score(b))[0];
}
export function visitorCanDepart(profile,position,hidden){
 return Math.abs(position.x)>=profile.half+4&&hidden(position.x,position.z);
}

// Static terrain broad-phase: insert every footprint into all intersecting
// cells, preserving original order for identical steering accumulation.
export function visitorObstacleIndex(obstacles,cell=8){
 const cells=new Map(),coord=x=>Math.floor(x/cell);
 for(let i=0;i<obstacles.length;i++){
  const o=obstacles[i],r=Math.max(0,o.r);
  for(let x=coord(o.x-r);x<=coord(o.x+r);x++)for(let z=coord(o.z-r);z<=coord(o.z+r);z++){
   const k=x+","+z;
   if(!cells.has(k))cells.set(k,[]);
   cells.get(k).push(i);
  }
 }
 return {near(x,z,r=4){
  const ids=new Set();
  for(let i=coord(x-r);i<=coord(x+r);i++)for(let j=coord(z-r);j<=coord(z+r);j++)
   for(const id of cells.get(i+","+j)??[])ids.add(id);
  return [...ids].sort((a,b)=>a-b).map(i=>obstacles[i]);
 }};
}
// Track frame pressure even when raster scaling has already bottomed out.
// A transient loading spike must not permanently reduce herd admission.
// Recover only after sustained fast unscoped frames. Keep the existing
// pressure detection and never delete a living animal to recover quality.
export function visitorQualityStep(state,{dt,pressure=0,focused=false}){
 if(pressure>=18)return {limited:true,stable:0};
 if(!state.limited)return {limited:false,stable:0};
 const stable=pressure===0&&!focused&&dt>0&&dt<=.022?(state.stable??0)+dt:0;
 return stable>=15?{limited:false,stable:0}:{limited:true,stable};
}
export function visitorFramePressure(previous,dt){
 return Math.max(0,Math.min(18,previous+(dt>.042?1:-1)));
}

// Simulation-unit senses for visitor habitats. Wind is the direction
// human scent travels, matching the Ohio HUD convention.
export function visitorPerception({x,z,sky,type,temper=.5,cover,camo=0,control=0,moving=false,lineOfSight=false}){
 const distance=Math.hypot(x,z),caution=.85+.35*clamp(temper,0,1);
 const angle=(sky?.wind??0)*Math.PI/4,along=x*Math.sin(angle)-z*Math.cos(angle);
 const mammal=type!=="bird"&&type!=="croc",scentRange=32*caution*(sky?.precipitation ? .8 : 1);
 const scent=mammal&&distance<scentRange&&along>distance*.88?
  (1.1-distance/(scentRange*1.15))*caution*(cover==="blind"?.3:cover==="stand"?.58:1)*(1-.29*clamp(control,0,2)):0;
 const sightRange=26*caution*(sky?.weather==="Mist"?.65:sky?.precipitation ? .82 : 1)*(sky?.night?.57:1);
 const sight=moving&&lineOfSight&&distance<sightRange?
  (1-distance/sightRange)*3.1*caution*(cover==="blind"?.13:cover==="stand"?.6:1)*(1-.24*clamp(camo,0,2)):0;
 return {scent,sight};
}
export function visitorConcern(previous,cue,neighbor=false){
 const value=clamp((previous??0)+(cue.scent>0?cue.scent*.6:-.32)+cue.sight+(neighbor?.6:0),0,8);
 return {value,alert:value>=2.2,flee:value>=6};
}

// Bounded regional disturbance and individual learned memory are saved
// against simulation time. Waiting or travel permits recovery, never
// changing the resident's genetics, age, or harvest record.
export function visitorPressure(w,c){
 const entry=w?.visitorPressure?.[c];
 if(!entry)return 0;
 return clamp(entry.value*Math.exp(-Math.max(0,w.seconds-entry.at)/240),0,100);
}
export function disturbVisitor(w,c,amount,residents=[]){
 if(!isVisitorSlot(c)||!w.regions?.[c]||!Number.isFinite(amount)||amount<=0)return false;
 (w.visitorPressure??={})[c]={value:clamp(visitorPressure(w,c)+amount,0,100),at:w.seconds};
 for(const a of residents)if(a&&typeof a==="object")a.visitorAlarm=w.seconds;
 return true;
}
export function visitorLearned(w,a){
 return Number.isFinite(a?.visitorAlarm)?Math.exp(-Math.max(0,w.seconds-a.visitorAlarm)/600):0;
}
export function visitorPressureValid(w){
 const value=w.visitorPressure;
 return value===undefined||!!value&&typeof value==="object"&&!Array.isArray(value)&&Object.entries(value).every(([c,v])=>isVisitorSlot(regionKey(c))&&Object.hasOwn(w.regions,c)&&v&&Number.isFinite(v.value)&&v.value>=0&&v.value<=100&&Number.isFinite(v.at)&&v.at>=0&&v.at<=w.seconds+1e-6);
}

// A grazing bout is one activity, not a sequence of unrelated AI decisions.
// Stable per-individual timing and tiny terrain-aware steps alternate with
// chewing and a short head-up scan. Session-only state never enters saves.
export function visitorGrazeStep(state,{seed,step=0,at,position,heading=0,habitat,water=()=>false,obstacles=[],padding=.35}){
 if(!habitat||!Number.isFinite(at))return null;
 if(!state){
  const rng=randomStream(seed+"/graze/"+step);
  state={start:at,period:5.8+2.6*rng(),cycle:-1,phase:"chew",goal:null};
 }
 const elapsed=Math.max(0,at-state.start),cycle=Math.floor(elapsed/state.period),u=elapsed/state.period-cycle;
 const phase=u<.28?"chew":u<.78?"step":"scan";
 if(state.cycle===cycle&&state.phase===phase)return state;
 let goal=null;
 if(phase==="step"&&!water(position.x,position.z)){
  const rng=randomStream(seed+"/graze/"+step+"/"+cycle),angle=(rng()-.5)*1.25,reach=.65+.75*rng();
  for(const offset of [angle,angle+.75,angle-.75,angle+1.55,angle-1.55]){
   const h=heading+offset,x=position.x+Math.cos(h)*reach,z=position.z-Math.sin(h)*reach;
   if(Math.abs(x)>habitat.half||z<-habitat.far||z>-10)continue;
   if(!visitorPathClear(position,{x,z},obstacles,padding))continue;
   if([.25,.5,.75,1].some(f=>water(position.x+(x-position.x)*f,position.z+(z-position.z)*f)))continue;
   goal={x,z};break;
  }
 }
 return {...state,cycle,phase,goal};
}
