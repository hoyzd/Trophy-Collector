import {baseSites,ownedSites,validPropertyExtension,refugePreference} from "./v4PropertyManagement.js";
import {validFieldNames} from "./v4ImmersionKit.js";
import {clearing,isField,isCreek,rangeAt,habitats,creekCenter,creekWidth,parcel} from "./landscape.js";
import {recoverySeconds} from "./impact.js";
import { decode, randomStream } from "./dna.js";
import {personality,wildlifeRevision,weatherHabitat} from "./v4WildlifeFoundation.js";
import {recordCameraVisit,validCameraHistory} from "./v4CameraHistory.js";
import {habitatTick,validHabitatImprovement,habitatAttraction,habitatGrazing,habitatRest,habitatNutrition} from "./v4Habitat.js";
import {ohioNavigationSpace,planNavigation,navigationSegmentClear,navigationAtX,roundNavigation,navigationLength,navigationPosition,sweptNavigation} from "./v4Navigation.js";
export const ohio = 7;
export const locations = [
  "Crop field",
  "Creek bottom",
  "Feeding area",
  "Travel corridor",
  "High ridge",
  "Willow ford",
  "Northwoods hollow",
  "Annex meadow",
];
export const equipment = ["blind", "stand", "corn", "feeder", "camera"];
const site = (n) => Number.isInteger(n) && n >= 0 && n < locations.length;
const time = (n) => Number.isFinite(n) && Math.abs(n) < 2e10;
const hex = (s) => typeof s === "string" && /^[0-9a-f]{32}$/.test(s);

// Cache only derived temperament; save files and existing routes are unchanged.
const personalCache=new WeakMap();
export function farmPersonality(a){
 if(!a||a.generatorVersion!==wildlifeRevision)return null;
 const cached=personalCache.get(a);
 if(cached?.seed===a.seed&&cached?.dna===a.dna)return cached.value;
 const p=personality(a.seed,a.dna),value=p?Object.freeze(p):null;
 personalCache.set(a,{seed:a.seed,dna:a.dna,value});return value;
}
const cautionOf=a=>farmPersonality(a)?.caution??decode(a.dna).temper;
// Extend the simulation clock through midnight without resetting routes,
// biological age or player saves. At zero the existing noon start is kept.
const daylightHour=at=>((at+180)%360+360)%360/15;
export function ohioDaylight(hour,month){
 const duration=12+3*Math.sin((month-2)*Math.PI/6);
 const sunrise=12-duration/2,sunset=12+duration/2;
 const solar=hour>=sunrise&&hour<=sunset?Math.max(0,Math.sin((hour-sunrise)/duration*Math.PI)):0;
 const distance=Math.min(Math.abs(hour-sunrise),Math.abs(hour-sunset));
 const phase=distance<1?(hour<12?"Dawn":"Dusk"):hour>=sunrise&&hour<=sunset?"Day":"Night";
 return {sunrise,sunset,solar,phase,night:phase==="Night"};
}
export function farmTime(at){
  const minutes=Math.floor(daylightHour(at)*60);
  return String(Math.floor(minutes/60)).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0");
}
const lifeAt=(w,at)=>w.bioSeconds??at;
export function conditions(w, at = w.seconds) {
  const hour=daylightHour(at);
  const month=Math.floor(lifeAt(w,at)/30)%12;
  const season=Math.floor(((month+1)%12)/3);
  const daylight=ohioDaylight(hour,month);
  const weather = [["Cloudy","Mist","Cloudy"],["Clear","Mist","Cloudy"],
    ["Clear","Mist","Clear"],["Clear","Mist","Cloudy"]][season][
    Math.floor(randomStream(w.key + "/sky/" + Math.floor(at / 60))() * 3)
  ];
  const wind=Math.floor(randomStream(w.key+"/wind/"+Math.floor(at/60))()*8);
  const wet=randomStream(w.key+"/precipitation/"+Math.floor(at/60))();
  const precipitation=weather!=="Clear"&&wet<.46?(season===0?"Snow":"Rain"):null;
  return {
    wind,season,life:lifeAt(w,at),
    hour,...daylight,
    weather,precipitation,
    label:farmTime(at)+" · "+(precipitation??weather),
  };
}
// The wind arrow points downwind relative to the observation point.
// Obstructions block visual detection, while scent builds over time.
export function perception(a,plot,sky,x,z,at,seen){
  const distance=Math.hypot(x,z);
  const learned=a.memory?.site===a.trip.site && at-a.memory.at<240;
  const caution=.8+.28*cautionOf(a)+((sky.life??at)/30-a.born>=48 ? .12:0)+(learned ? .12:0);
  const angle=sky.wind*Math.PI/4;
  const along=x*Math.sin(angle)-z*Math.cos(angle);
  const scentRange=42*caution*(sky.precipitation==="Rain"?.8:sky.precipitation==="Snow"?.9:1);
  const scent=along>0 && along>distance*.9 && distance<scentRange;
  const sight=(plot.stand?25:37)*caution*(sky.weather==="Mist" ? .72:1)*(sky.precipitation? .84:1)*(sky.night?.55:1);
  return {
    spotted:seen && !plot.blind && distance<sight,
    scent:scent ? caution*(plot.blind ? .26:plot.stand ? .46:1)*(1.4-distance/60)*(sky.precipitation==="Rain"?.78:sky.precipitation==="Snow"?.9:1) : 0
  };
}

// Return the strongest compatible travel bond. Mature bucks tend to
// travel alone. Younger bucks associate outside the autumn rut.
export function bond(a,b,at){
  if(a===b)return 0;
  const age=r=>Math.floor(at/30)-r.born;
  const follows=(child,dam)=>age(child)<9 && child.parents[0]===dam.seed;
  if(follows(a,b)||follows(b,a))return 3;
  if(a.herd!==b.herd || a.sex!==b.sex || Math.min(age(a),age(b))<9)return 0;
  if(a.sex==="Female")return 2;
  const month=Math.floor(at/30)%12;
  return month<9 && Math.max(age(a),age(b))<48 ? 1:0;
}
export function configure(w, index, key) {
  if (!site(index) || index>=ownedSites(w.farm) || !w.farm.plots[index] || !equipment.includes(key)) return;
  const p = w.farm.plots[index];
  p[key] = !p[key];
  if (key === "blind" && p.blind) p.stand = false;
  if (key === "stand" && p.stand) p.blind = false;
}
// Dispensers and hand-spread grain share the front travel lane. Ready times
// are simulation timestamps and survive packing up, travel and reload.
export function resources(site) {
  const {near,bedding,groves}=habitats[site];
  return {corn:[-1.5,-near],feeder:[1.6,-near],bedding,cover:groves,
    water:isCreek(site)?[0,-creekCenter(0)]:null};
}
export function portions(plot,source,at){
  if(!plot[source])return 0;
  return source==="corn" ? plot.servings??3 : Number((plot.dispenseAt??0)<=at);
}
export function provision(w,kit) {
  const plot=w.farm.plots[w.farm.site];
  for(const item of kit){
    if(item.base==="corn"){
      plot.corn=true;
      plot.servings=item.tier===2?6:3;
      plot.grainUntil=w.seconds+item.tier*120;
    }
    if(item.base==="lure")plot.scentUntil=w.seconds+item.tier*120;
  }
}
function attraction(plot,at) {
  return (portions(plot,"corn",at)?(plot.grainUntil>at?3:1.65):0)
    +(portions(plot,"feeder",at)?1.2:0)+(plot.scentUntil>at?2:0);
}
// Last successful meals and visits to water are enough to reconstruct
// motivation. Only evaluate needs when choosing a destination or activity.
const unit=n=>Math.max(0,Math.min(1,n));
export function needs(a,at){
  const offset=parseInt(a.seed.slice(-4),16)/65535;
  return {
    hunger:a.fed===undefined ? .35+.55*offset:unit((at-a.fed)/190),
    thirst:a.drank===undefined ? .95-.55*offset:unit((at-a.drank)/145)
  };
}
export const pressure=(plot,at)=>unit(((plot.quietAt??at)-at)/90);
// Game-only spatial disturbance. Strong disturbances spill into nearby
// parcels with distance falloff; routine small disturbances stay local.
// Store existing quietAt timestamps, so old saves need no migration.
export function disturb(w,seconds){
  if(!Number.isFinite(seconds)||seconds<=0)return;
  const at=w.seconds,site=w.farm.site,plots=w.farm.plots;
  const origin=habitats[site]?.map;
  if(!origin||!plots[site])return;
  const add=(plot,amount)=>{
    if(amount<=0)return;
    const remaining=Math.max(0,(plot.quietAt??at)-at);
    plot.quietAt=at+Math.min(120,remaining+amount);
  };
  add(plots[site],seconds);
  if(seconds<35)return;
  for(let i=0;i<Math.min(ownedSites(w.farm),plots.length);i++){
    if(i===site)continue;
    const point=habitats[i].map;
    const distance=Math.hypot((point[0]-origin[0])*parcel.width/100,(point[1]-origin[1])*parcel.depth/100);
    const spread=seconds*.7*Math.max(0,1-distance/720);
    add(plots[i],spread);
  }
}
// Read only; pressure reports use the same simulation clock and data as AI.
export function pressureReport(w,at=w.seconds){
  return w.farm.plots.slice(0,ownedSites(w.farm)).map((plot,site)=>{
    const risk=pressure(plot,at),remaining=Math.max(0,Math.ceil((plot.quietAt??at)-at));
    return {site,risk,remaining,label:risk>.5?"High pressure":risk>0?"Settling":"Quiet"};
  });
}
export function remember(a,now){
  a.memory={site:a.trip.site,at:now};
}
export const bank=x=>-creekCenter(x)-creekWidth(x)-.36;
function feed(w,a,now){
  const r=a.trip;
  if(r.alertUntil>now || !r.wait || r.ate || (!r.food && !r.water && !isField(r.site) && r.decision!=="graze"))return;
  const arrival=arrived(r);
  const p=w.farm.plots[r.site];
  if(now<arrival || now>=arrival+r.wait)return;
  if(!r.food){
    if(r.water && now>=arrival+2)a.drank=arrival+2;
    if((isField(r.site)||r.decision==="graze") && now>=arrival+4){
      const meal=arrival+4;
      if(a.fed===undefined||a.fed<meal){
        a.nutrition=Math.min(1,a.nutrition+habitatNutrition(p,habitatTick(w,now)));
        a.fed=meal;
      }
    }
    return;
  }
  if(!portions(p,r.food,now))return;
  a.fed=now;
  r.ate=true;
  if(r.food==="corn")p.servings=portions(p,"corn",now)-1;
  else p.dispenseAt=now+28;
  a.nutrition=Math.min(1,a.nutrition+.035);
}
// Reserve a small number of approaching or visible crossings per site.
// All other residents have a persistent site and a time to leave cover.
const capacity=[11,6,9,7,10,5,7,9];
export const crossings=Math.max(...capacity);
// Older saves encode flight as speed above 1 m/s. New purposeful travel
// can exceed that threshold without alarming companions or losing senses.
export const fleeing=r=>r?.speed>1 && !r.travel;
export function bed(a,at,initial=false,destination=a.trip?.site??(a.home+4)%baseSites){
  const rng=randomStream(a.seed+"/bed/"+at);
  // Long crossings and escapes cost more rest than a short stroll.
  const fatigue=fleeing(a.trip) ? 1 : Math.min(1.1,(a.trip?.span??15)/74);
  const rest=initial?9+90*rng():32+82*rng()+40*fatigue;
  const p=farmPersonality(a);
  a.trip={site:destination,until:at+(initial||!p?rest:Math.min(159,rest*(.9+.2*p.persistence)))};
}
export const crossing = (r,site,now) => r.site===site && r.start<=now;
export function preference(w,a,at,counts) {
  const sky=conditions(w,at),{hour,weather,season}=sky;
  const personality=farmPersonality(a),temper=cautionOf(a);
  const edge = sky.phase==="Dawn"||sky.phase==="Dusk"||(!sky.night&&(hour<9||hour>15));
  const {hunger,thirst}=needs(a,at);
  return w.farm.plots.map((plot, i) => {
    if(counts && counts[i]>=capacity[i])return 0;
    const habitat = [
      edge ? 3 : 0.8,
      weather === "Clear" && !edge ? 3 : 1.2,
      edge ? 2 : 1,
      1.7 + temper,
      edge ? 2.5 : 1.2,
      edge ? 1.5 : 2.1,
      1.5+temper*1.3,
      edge ? 2.6 : 1.1,
    ][i];
    const affinity = i === (a.home + 4) % baseSites ? 2.6*(personality?1.2-.4*personality.curiosity:1) : 1;
    const forage = (attraction(plot,at)+(isField(i)?1.2:0))*(.25+1.8*hunger);
    const water = isCreek(i) ? thirst*thirst*5 : 0;
    const familiar = a.trip?.site === i ? .34*(personality?.persistence===undefined?1:.8+.4*personality.persistence) : 1;
    const wary = a.memory?.site===i ? unit(1-(at-a.memory.at)/240) : 0;
    const caution = .68+.12*temper+(lifeAt(w,at)/30-a.born>=48 ? .13:0);
    const improved=habitatAttraction(plot,habitatTick(w,at),hunger,temper,!edge);
    const nightPreference=sky.night?(isField(i)?1.35:1.08):1;
    return (habitat+forage*(season===0?1.55:1)+water*(season===2?1.6:1)+improved)*affinity*familiar*nightPreference*
      (1-caution*pressure(plot,at))*(1-.9*wary)*refugePreference(plot,temper,edge)*weatherHabitat(sky,{wooded:[1,3,5,6].includes(i),field:isField(i),temper});
  });
}
function destination(w,a,at,rng,counts) {
  const weights=preference(w,a,at,counts),social=farmPersonality(a)?.sociability;
  for(const b of w.regions[ohio].Whitetail){
    const site=b.trip?.site;
    if(weights[site] && b.trip.start!==undefined && !fleeing(b.trip)){
      const kin=bond(a,b,lifeAt(w,at));
      weights[site]*=1+.36*kin*(kin===3||social===undefined?1:.65+.7*social);
    }
  }
  let draw = rng() * weights.reduce((x, y) => x + y);
  const site=weights.findIndex(v=>(draw-=v)<0);
  const mother=w.regions[ohio].Whitetail.find(b=>b.seed===a.parents[0]);
  if(mother?.trip && weights[mother.trip.site]>0 && lifeAt(w,at)/30-a.born<8 && rng()<.8)
    return mother.trip.site;
  return site;
}
// Reserve a strip of open ground for each crossing. Bends are measured
// in metres from the stop, so neither a season change nor a new neighbor
// can move a deer already on its way to food.
function strip(r){
  if(r.nav)return [Math.min(...r.nav.map(p=>-p.z)),Math.max(...r.nav.map(p=>-p.z))];
  const d=rangeAt(r.site,r.lane);
  return [d+Math.min(0,r.entry??0,r.exit??0),d+Math.max(0,r.entry??0,r.exit??0)];
}
function clearance(site,occupied){
  const taken=occupied.filter(b=>!b.trip.water).map(b=>strip(b.trip));
  const {near,far,groves}=habitats[site];
  for(const [,d] of groves)taken.push([d-2.2,d+2.2]);
  return lane=>{
    const d=rangeAt(site,lane);
    let low=near,high=far;
    for(const [from,to] of taken){
      if(d>=to+1.8)low=Math.max(low,to+1.8);
      else if(d<=from-1.8)high=Math.min(high,from-1.8);
      else return null;
    }
    return [low-d,high-d];
  };
}
// Ordinary new trips select a real lateral destination within their
// reserved strip. Food stations, water and existing saved routes keep
// their exact established geometry. This is not yet unrestricted 2D AI.
const destinationLimit=span=>Math.min(46,span*.58);
export function farmDestinationStop(site,span,dir,hunger,caution,risk,rng){
 const limit=destinationLimit(span);
 const refuge=unit(.18+.48*caution+.52*risk-.24*hunger);
 // A cautious deer favors the side of its known bedding pocket; hungry
 // animals sample the full available strip rather than a center stop.
 const beddingSide=Math.sign(habitats[site].bedding[0]);
 const x=rng()<refuge?beddingSide*limit*(.48+.52*rng()):(rng()*2-1)*limit;
 return dir*x;
}
// Choose an intended physical depth, then reserve the nearest safe strip.
// Separate the individual destination decision from route geometry so a
// later 2D path solver can consume the same goal without changing identity.
export function farmDestinationLane(site,{hunger=0,caution=.5,risk=0,rest=false}={},clear=()=>true,rng=Math.random){
 const {near,far,bedding}=habitats[site],depth=far-near;
 const shelter=rest||risk>.35||rng()<unit(.1+.6*caution-.35*hunger);
 const target=shelter
  ? Math.max(near,Math.min(far,Math.abs(bedding[1])+(rng()-.5)*depth*.22))
  : near+depth*(isField(site)&&hunger>.55?.16+.38*rng():.12+.85*rng());
 let lane=null,best=Infinity;
 for(let i=0;i<=100;i++){
  const candidate=i/100;
  if(!clear(candidate))continue;
  const error=Math.abs(rangeAt(site,candidate)-target);
  if(error<best){best=error;lane=candidate;}
 }
 return lane;
}
// Pilot: use a validated 2D path for newly dispatched independent deer.
// Keep existing entry/arrival/exit clocks, resource stops and reserved
// neighbor separation intact. Unsupported or obstructed cases retain the
// established crossing, rather than teleporting or losing an animal.
const navPadding=.45;
function farmNavSpace(r,limits){
 const area=ohioNavigationSpace(r.site),depth=rangeAt(r.site,r.lane);
 area.bounds={...area.bounds,minX:-r.span-navPadding,maxX:r.span+navPadding,
  minZ:Math.max(area.bounds.minZ,-depth-limits[1])-navPadding,
  maxZ:Math.min(area.bounds.maxZ,-depth-limits[0])+navPadding};
 return area;
}
function navEndpoints(r){
 const depth=rangeAt(r.site,r.lane);
 return [{x:-r.span*r.dir,z:-depth-r.entry},{x:r.stop*r.dir,z:-depth},{x:r.span*r.dir,z:-depth-r.exit}].sort((a,b)=>a.x-b.x);
}
// Versioned opt-in: new routes travel actual metres. Existing saved
// paths retain their original X-based clock until the next dispatch.
export function farmPathLengths(r){
 if(!r.arc||!r.nav)return {inbound:(r.span??12)+r.stop,outbound:(r.span??12)-r.stop};
 const stop=r.nav.findIndex(p=>Math.abs(p.x-r.stop*r.dir)<1e-7&&Math.abs(p.z+rangeAt(r.site,r.lane))<1e-7);
 if(stop<=0||stop>=r.nav.length-1)return {inbound:r.span+r.stop,outbound:r.span-r.stop};
 const left=navigationLength(r.nav.slice(0,stop+1)),right=navigationLength(r.nav.slice(stop));
 return r.dir===1?{inbound:left,outbound:right}:{inbound:right,outbound:left};
}
export function farmRoutePath(r,limits){
 if(!r.wideStop||!r.travel||r.food||r.water||r.peer||!limits||!Number.isFinite(r.entry)||!Number.isFinite(r.exit))return null;
 const area=farmNavSpace(r,limits),[a,stop,b]=navEndpoints(r);
 const one=planNavigation(a,stop,area,{padding:navPadding,budget:900}),two=planNavigation(stop,b,area,{padding:navPadding,budget:900});
 if(!one||!two)return null;
 // Preserve the exact feeding/bedding stop while rounding both travel
 // legs. Their shared stop is never moved by curve smoothing.
 const first=roundNavigation(one,area,{padding:navPadding,maxPoints:10}),last=roundNavigation(two,area,{padding:navPadding,maxPoints:10});
 const path=[...first,...last.slice(1)];
 if(path.length>20||path.some((p,i)=>i&&Math.hypot(p.x-path[i-1].x,p.z-path[i-1].z)<.01)||navigationLength(path)>r.span*3)return null;
 return path;
}
// New solo routes can cross grove depths and the space between existing
// polylines. Only old, changeable legacy curves retain a safety band.
// Protect the entire saved peer path, not its current position: alarm
// reversals and off-camera movement cannot invalidate another route.
function farmOpenSpace(r,occupied){
 const h=habitats[r.site],depth=rangeAt(r.site,r.lane);
 const area=farmNavSpace(r,[h.near-depth,h.far-depth]);
 const peers=occupied.map(a=>a.trip??a).filter(p=>p.site===r.site&&p.until===undefined);
 const bands=[];
 for(const p of peers){
  if(p.nav)area.obstacles.push(...sweptNavigation(p.nav,1.35,3));
  else if(p.water)continue; // bank is outside the ordinary active bounds
  else bands.push(strip(p));
 }
 const dry=area.water;
 area.water=(x,z)=>dry(x,z)||bands.some(([lo,hi])=>-z>=lo-1.8&&-z<=hi+1.8);
 return area;
}
export function farmOpenRoute(r,occupied){
 const area=farmOpenSpace(r,occupied);
 const [a,stop,b]=navEndpoints(r);
 // Prefer a dry, off-axis destination with actual cover clearance.
 const first=planNavigation(a,stop,area,{padding:navPadding,cell:2.5,budget:750});
 if(!first)return null;
 const last=planNavigation(stop,b,area,{padding:navPadding,cell:2.5,budget:750});
 if(!last)return null;
 const path=[...roundNavigation(first,area,{padding:navPadding,maxPoints:10}),...roundNavigation(last,area,{padding:navPadding,maxPoints:10}).slice(1)];
 if(path.length>20||navigationLength(path)>r.span*3||path.some((p,i)=>i&&Math.hypot(p.x-path[i-1].x,p.z-path[i-1].z)<.01))return null;
 return path;
}
// At a genuine stop, re-evaluate the next leg using currently occupied
// terrain. Never rewrite the already travelled inbound geometry or clock.
// If a new goal cannot be reached safely, retain the admitted route.
export function farmReplanExit(r,occupied,seek){
 if(!r.openNav||!r.arc||r.turn||r.graze||r.peer||r.bolt!==undefined||!Number.isFinite(seek))return false;
 const depth=rangeAt(r.site,r.lane),h=habitats[r.site],reach=.145*r.span;
 const offset=Math.max(-reach,Math.min(reach,Math.max(h.near,Math.min(h.far,seek))-depth));
 if(Math.abs(offset-r.exit)<.5)return false;
 const stop=r.nav.findIndex(p=>Math.abs(p.x-r.stop*r.dir)<1e-7&&Math.abs(p.z+depth)<1e-7);
 if(stop<=0||stop>=r.nav.length-1)return false;
 const candidate={...r,exit:offset},area=farmOpenSpace(candidate,occupied),goal={x:r.span*r.dir,z:-depth-offset};
 const tail=planNavigation(r.nav[stop],goal,area,{padding:navPadding,cell:2.5,budget:750});
 if(!tail)return false;
 const prefix=r.dir===1?r.nav.slice(0,stop+1):r.nav.slice(stop).reverse();
 const rounded=roundNavigation(tail,area,{padding:navPadding,maxPoints:Math.max(2,21-prefix.length)});
 const path=[...prefix,...rounded.slice(1)];
 if(r.dir<0)path.reverse();
 candidate.nav=path;
 if(!validFarmNav(candidate))return false;
 r.nav=path;r.exit=offset;
 return true;
}
// One mid-stride revision per independent outbound trip. Preserve the
// exact prefix and physical speed, then brake to the newly selected exit.
// The saved clock is independent of camera and renderer frame rate.
function redirectClock(r,now){
 const c=r.redirect,length=farmPathLengths(r).outbound-c.distance;
 const brake=Math.min(.9,length/c.speed),duration=length/c.speed+brake/2;
 const elapsed=unit((now-c.at)/duration)*duration;
 const slowing=Math.max(0,elapsed-(duration-brake));
 return {progress:c.distance+Math.min(length,c.speed*(elapsed-slowing*slowing/(2*brake))),
  speed:c.speed*(1-slowing/brake),end:c.at+duration};
}
export function farmRedirectExit(r,now,occupied,seek){
 if(!r.openNav||!r.arc||!r.travel||r.redirect||r.turn||r.graze||r.peer||r.rest||r.pause||r.bolt!==undefined||
   !Number.isFinite(seek)||!Number.isFinite(now)||now<departure(r)+1.5)return false;
 const legs=farmPathLengths(r),q=position(r,now);
 if(q.resting||q.speed<.3||!Number.isFinite(q.arcDistance))return false;
 const depth=rangeAt(r.site,r.lane),h=habitats[r.site],reach=.145*r.span;
 const offset=Math.max(-reach,Math.min(reach,Math.max(h.near,Math.min(h.far,seek))-depth));
 if(Math.abs(offset-r.exit)<1.5)return false;
 const along=r.dir===1?q.arcDistance:legs.inbound+legs.outbound-q.arcDistance;
 const distance=along-legs.inbound;
 if(distance<1||distance>legs.outbound-4)return false;
 // Keep the current direction for at least a short stride before steering.
 const cutoff=along+1.5,path=r.dir===1?r.nav:r.nav.slice().reverse();
 const prefix=[path[0]];
 let walked=0;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],length=Math.hypot(b.x-a.x,b.z-a.z);
  if(walked+length>=cutoff){
   const u=(cutoff-walked)/length,p={x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u};
   if(Math.hypot(p.x-a.x,p.z-a.z)>.01)prefix.push(p);
   break;
  }
  prefix.push(b);walked+=length;
 }
 const candidate={...r,exit:offset},area=farmOpenSpace(candidate,occupied);
 const start=prefix.at(-1),goal={x:r.span*r.dir,z:-depth-offset};
 const tail=planNavigation(start,goal,area,{padding:navPadding,cell:2.5,budget:750});
 if(!tail||prefix.length>=19)return false;
 const rounded=roundNavigation(tail,area,{padding:navPadding,maxPoints:21-prefix.length});
 const revised=[...prefix,...rounded.slice(1)];
 candidate.nav=r.dir===1?revised:revised.reverse();
 if(!validFarmNav(candidate))return false;
 candidate.redirect={at:now,distance,speed:q.speed,priorLength:legs.outbound};
 if(!validRedirect(candidate,now))return false;
 const after=position(candidate,now);
 if(Math.hypot(after.x-q.x,after.z-q.z)>1e-6||Math.abs(after.speed-q.speed)>1e-6)return false;
 r.nav=candidate.nav;r.exit=offset;r.redirect=candidate.redirect;
 return true;
}
function validRedirect(r,now){
 const c=r.redirect;
 if(c===undefined)return true;
 if(!c||Object.keys(c).sort().join(",")!=="at,distance,priorLength,speed"||
   !r.openNav||!r.arc||!r.travel||r.turn||r.graze||r.peer||r.rest||r.pause||r.bolt!==undefined)return false;
 const length=farmPathLengths(r).outbound;
 return Number.isFinite(c.at)&&c.at>=departure(r)+1.5&&c.at<=now&&
   Number.isFinite(c.distance)&&c.distance>=1&&c.distance<length&&
   Number.isFinite(c.priorLength)&&c.priorLength>=c.distance+4&&c.priorLength<=r.span*3&&
   Number.isFinite(c.speed)&&c.speed>=.3&&c.speed<=4;
}
function reconsiderExit(w,a,now){
 const r=a.trip;
 if(!r.openNav||!r.arc||!r.travel||r.redirect||r.turn||r.graze||r.peer||r.rest||r.pause||a.injury||
    now<departure(r)+1.5||now>=finish(r)-2)return;
 const slot=Math.floor(now/5)*5;
 if(r.redirectCheck===slot)return;
 r.redirectCheck=slot;
 const q=position(r,now),next=position(r,now+2);
 const others=w.regions[ohio].Whitetail.filter(b=>b!==a&&b.trip?.site===r.site&&b.trip.until===undefined);
 const near=others.map(b=>position(b.trip,now+2)).find(p=>p.here&&Math.hypot(p.x-next.x,p.z-next.z)<4);
 const risk=pressure(w.farm.plots[r.site],now),sky=conditions(w,now);
 if(!near&&risk<.3&&!sky.precipitation)return;
 const depth=rangeAt(r.site,r.lane),reach=.145*r.span;
 const seek=near?depth+(q.z<=near.z?1:-1)*reach:risk>=.3?depth+reach:-habitats[r.site].bedding[1];
 farmRedirectExit(r,now,others,seek);
}
function validFarmNav(r){
 if(r.nav===undefined)return r.arc===undefined&&r.openNav===undefined;
 if(r.openNav!==undefined&&(r.openNav!==true||r.arc!==true))return false;
 if(r.arc!==undefined&&r.arc!==true)return false;
 if(!r.wideStop||r.food||r.water||r.peer||!Array.isArray(r.nav)||r.nav.length<3||r.nav.length>20||!Number.isFinite(r.entry)||!Number.isFinite(r.exit))return false;
 const path=r.nav,expected=navEndpoints(r),depth=rangeAt(r.site,r.lane),h=habitats[r.site];
 const same=(a,b)=>Math.abs(a.x-b.x)<1e-7&&Math.abs(a.z-b.z)<1e-7;
 if(!path.every((p,i)=>p&&Object.keys(p).length===2&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&(!i||(r.arc?Math.hypot(p.x-path[i-1].x,p.z-path[i-1].z)>.009:p.x>path[i-1].x+.01))))return false;
 if(!same(path[0],expected[0])||!same(path.at(-1),expected[2])||!path.some(p=>same(p,expected[1]))||r.arc&&navigationLength(path)>r.span*3)return false;
 const area=farmNavSpace(r,[h.near-depth,h.far-depth]);
 return path.every((p,i)=>p.z>=-h.far&&p.z<=-h.near&&(!i||navigationSegmentClear(path[i-1],p,area,navPadding)));
}
function route(w,a,at,first,counts,leader){
  const rng=randomStream(a.seed+"/route/"+at);
  const personality=farmPersonality(a),temper=cautionOf(a);
  const site=leader ? leader.site : first!==undefined ? first%baseSites :
    counts[a.trip.site]<capacity[a.trip.site] && rng()>=pressure(w.farm.plots[a.trip.site],at) ? a.trip.site : destination(w,a,at,rng,counts);
  if(site<0)return;
  if(first===undefined && rng()<pressure(w.farm.plots[site],at)*.88){
    // Bounded retries. A disturbed plot can genuinely remain empty.
    a.trip.until=at+8+12*rng();
    return;
  }
  const wait = site === 3 ? 6 : 14 + rng() * 14;
  const dir = leader?.dir ?? (rng() < 0.5 ? 1 : -1);
  const span=clearing[site];
  const plot = w.farm.plots[site];
  let lane =
    first === undefined
      ? rng()
      : first < baseSites
        ? site===4 ? .49+.33*rng() : .12 + .21 * rng()
        : .29 + .68 * rng();
  const occupied = w.regions[ohio].Whitetail.filter(
    (b) => b !== a && b.trip?.site === site && b.trip.until===undefined,
  );
  const space=clearance(site,occupied);
  if(leader || !space(lane)){
    const range=rangeAt(site,leader?.lane??lane);
    let best=Infinity;
    const steps=leader?1024:100;
    for(let i=0;i<=steps;i++){
      const gap=Math.abs(rangeAt(site,i/steps)-range);
      if(gap<best && space(i/steps)){lane=i/steps;best=gap}
    }
  }
  const reserved=space(lane);
  // Independent dispatch can still find an actual spatial route when
  // conservative depth reservations leave no free lane. Legacy, injured
  // and coordinated group trips still require their safe reserved strip.
  if(!reserved&&(first!==undefined||leader||a.injury))return;
  const previousTrip=a.trip;
  const choices=["corn","feeder"].filter(k=>portions(plot,k,at)>0);
  const {hunger,thirst}=needs(a,at);
  const food=!leader && choices.length && space(0) &&
    (first!==undefined||rng()<.12+.85*hunger) ? choices[Math.floor(rng()*choices.length)] : null;
  const water=!leader && isCreek(site) && !food && !occupied.some(b=>b.trip.water) &&
    (first===1 || first===5 || rng()<thirst*.94);
  if(!reserved&&(food||water))return;
  if(food)lane=0;
  const wideStop=!!leader?.wideStop||(!leader&&first===undefined&&!food&&!water);
  const stop = leader ? leader.stop : food ? dir*resources(site)[food][0]-.69 :
    wideStop?farmDestinationStop(site,span,dir,hunger,temper,pressure(plot,at),randomStream(a.seed+"/destination/"+at)):dir*(rng()-.5)*5.8;
  // Cross open ground briskly. Stalk the bank at a walk and slow on
  // approach to a meal. Pair members share a pace and an offset in time.
  const travel=first===undefined;
  const urgency=Math.max(hunger,thirst);
  const pace=water ? .73 : food ? .89 : isField(site) ? 1.36 : site===3 ? 1.25 : 1.04;
  const speed=leader?.speed ?? (travel ?
    (pace+.24*urgency+.32*(temper-.5))*(a.injury ? .72 : 1) : .61+.37*temper);
  const start = leader ? leader.start+1.2 :
    first === undefined
      ? at + 1.8 + rng() * 3.4
      : at - (span + stop) / speed + (first < baseSites ? 0 : 6);
  const hour=conditions(w,at).hour;
  const rest=!food && !water && !leader && !a.injury && site>=2 &&
    pressure(plot,at)<.18 && rng()<habitatRest(plot,habitatTick(w,at),hour>9 && hour<15 ? .47 : .14);
  if(wideStop&&!leader){
    const chosen=farmDestinationLane(site,{hunger,caution:temper,risk:pressure(plot,at),rest},space,randomStream(a.seed+"/depth-goal/"+at));
    if(chosen!==null)lane=chosen;
  }
  const [low,high]=space(lane)??[0,0];
  const offset=()=>{
    const limit=span*.145;
    const min=Math.max(low,-limit),max=Math.min(high,limit);
    return min+(max-min)*rng();
  };
  a.trip = {
    ...(travel?{travel:true}:{}),
    ...(wideStop?{wideStop:true}:{}),
    ...(rest?{rest:true}:{}),
    ...(water?{}:{entry:offset(),exit:offset()}),
    site,
    start,
    dir,
    speed,
    lane,
    wait:Math.min(54.9,(rest ? 34+20*rng() : food ? 22+13*rng() : wait)*(personality?.persistence===undefined?1:.9+.2*personality.persistence)),
    ...(food?{food}:water?{water}:{}),
    stop,
    span,
  };
  if(wideStop&&!leader&&!a.injury){
    // Keep social opportunities intact. Only genuinely independent
    // dispatches try the broad route; family routes retain coordination.
    const life=lifeAt(w,at),season=Math.floor(life/30)%12;
    const rut=season>=8&&season<=10&&a.sex==="Male"&&life/30-a.born>=22;
    const partner=w.regions[ohio].Whitetail.some(b=>b!==a&&b.trip?.until!==undefined&&b.trip.until<=at+12&&
      ((b.trip.site===site&&(bond(a,b,life)>0||rut&&b.sex==="Male"&&life/30-b.born>=22&&!b.injury))||bond(a,b,life)===3));
    if(!partner){
      const goalRng=randomStream(a.seed+"/open-goal/"+at),h=habitats[site],original=a.trip;
      const target=farmDestinationLane(site,{hunger,caution:temper,risk:pressure(plot,at),rest},()=>true,goalRng);
      for(const laneGoal of [target,Math.max(0,Math.min(1,target+(goalRng()-.5)*.12)),lane]){
        const depth=rangeAt(site,laneGoal),reach=Math.min(span*.145,(h.far-h.near)*.25);
        const shift=()=>Math.max(h.near-depth,Math.min(h.far-depth,(goalRng()*2-1)*reach));
        const candidate={...original,lane:laneGoal,entry:shift(),exit:shift()};
        const path=farmOpenRoute(candidate,occupied);
        if(path){a.trip={...candidate,nav:path,arc:true,openNav:true};break;}
      }
    }
    if(!a.trip.nav&&reserved){
      const path=farmRoutePath(a.trip,[low,high]);
      if(path){a.trip.nav=path;a.trip.arc=true;}
    }
  }
  // Failed open navigation must leave the waiting resident untouched.
  // Never send a legacy straight-line trip through occupied cover.
  if(!reserved&&!a.trip.openNav){a.trip=previousTrip;return;}
  // Younger animals are more likely to walk straight in. A wary buck
  // checks the clearing before leaving cover, especially after a disturbance.
  if(first===undefined && !water && !leader && !a.injury){
    const experience=a.sex==="Male" && lifeAt(w,at)/30-a.born>=48?.23:0;
    const caution=.1+.39*temper+experience+.42*pressure(plot,at);
    if(rng()<caution)a.trip.listen={distance:4.8+1.55*rng(),duration:1.8+4*caution+2*rng()};
  }
  if(leader?.listen)a.trip.listen={...leader.listen};
}
// A newly populated property is already in motion at dawn. No work on
// reload, census migration or travel. Start the wider pastures mid-crossing.
export function morning(w,a,index){
  // Keep young residents with their actual dam on the first visit.
  // In cover they leave on her clock. In view they use a separate strip.
  if(a.parents.length){
    const group=w.regions[ohio].Whitetail;
    const dam=group.find(b=>b.seed===a.parents[0])?.trip;
    if(!dam)return;
    if(dam.until!==undefined){
      a.trip={site:dam.site,until:dam.until+1.2};
      return;
    }
    if(dam.water || group.filter(b=>b.trip.site===dam.site && b.trip.start!==undefined).length>=capacity[dam.site])return;
    const cover=a.trip;
    route(w,a,w.seconds,baseSites+dam.site,null,dam);
    const r=a.trip;
    if(r===cover)return;
    // Don't use an opening far across the pasture just because it is empty.
    if(Math.abs(rangeAt(dam.site,dam.lane)-rangeAt(r.site,r.lane))>9){
      a.trip=cover;
      return;
    }
    r.wait=dam.wait;
    if(dam.rest)r.rest=true;
    return;
  }
  // Resident sex alternates. Rotate cohorts so fields and creek banks
  // each receive mixed groups instead of inheriting the parcel parity.
  const site=(index+Math.floor(index/baseSites))%baseSites;
  const rng=randomStream(a.seed+"/dawn");
  if(index>=36 || rng()>(isField(site)?.88:site===2?.7:.35))return;
  route(w,a,w.seconds,baseSites+site);
  const r=a.trip;
  if(r.until!==undefined)return;
  r.start=w.seconds-(.19+.74*rng())*r.span/r.speed;
}
// Absolute times keep bedding consistent while viewing a different plot.
// Interrupting a partial kneel starts from its actual degree of flexion.
function folded(r,now){
  if(r.rise)return r.rise.from*unit(1-(now-r.rise.at)/.82);
  if(!r.rest)return 0;
  const elapsed=now-arrived(r);
  const t=unit(Math.min((elapsed-.7)/1.7,(r.wait-elapsed)/1.35));
  return t*t*(3-2*t);
}
function wake(r,now){
  if(!r.rest)return;
  const from=folded(r,now);
  if(from>0)r.rise={at:now,from};
  delete r.rest;
}
export function alertDeer(r,now,duration){
  wake(r,now);
  if(r.graze&&r.graze.stopped===undefined&&now>=r.graze.at&&now<r.graze.at+r.graze.duration)r.graze.stopped=now;
  r.alertUntil=now+duration;
}
export const arrived=r=>r.start+farmPathLengths(r).inbound/r.speed+(r.listen?.duration??0);
const departure=r=>arrived(r)+r.wait;

// A saved, bounded feeding bout advances along the already reserved dry
// strip. Time, not renderer frames, determines movement and scanning.
// Do not create an excursion for legacy, drinking, feeding-station or
// scripted routes; a later autonomous planner can replace the strip.
function grazingPlan(r,now,rng){
 const duration=Math.min(22,departure(r)-now-1.25);
 if(duration<10||r.turn||r.peer||r.food||r.water||r.rest||!r.travel||r.rise||r.bolt!==undefined)return;
 const cycles=duration>=17?3:2;
 const distance=(.55+.35*rng())*cycles;
 if(distance<(r.span-r.stop)*.25)return {at:now,duration,distance,cycles};
}
export function farmGrazing(r,now){
 const g=r.graze;
 if(!g||now<g.at)return {distance:0,speed:0,active:false,scan:false};
 const elapsed=Math.min(g.duration,Math.max(0,Math.min(now,g.stopped??Infinity)-g.at));
 const period=g.duration/g.cycles,cycle=Math.min(g.cycles,Math.floor(elapsed/period));
 const u=cycle===g.cycles?0:elapsed/period-cycle;
 const step=unit((u-.27)/.52),ease=step*step*(3-2*step);
 const active=now<g.at+g.duration&&g.stopped===undefined;
 const speed=active&&step>0&&step<1?g.distance/g.cycles*6*step*(1-step)/(period*.52):0;
 return {distance:g.distance/g.cycles*(cycle+ease),speed,active,scan:active&&u>=.79};
}
function validGrazing(r,now){
 const g=r.graze;
 if(g===undefined)return true;
 if(!g||typeof g!=="object"||Array.isArray(g)||Object.keys(g).some(k=>!["at","duration","distance","cycles","stopped"].includes(k)))return false;
 return r.travel===true&&r.decision==="graze"&&!r.turn&&!r.peer&&!r.food&&!r.water&&!r.rest&&!r.rise&&r.bolt===undefined&&
  time(g.at)&&g.at>=0&&g.at<=now&&g.at>=arrived(r)-1e-8&&
  Number.isFinite(g.duration)&&g.duration>=10&&g.duration<=22&&g.at+g.duration<=departure(r)+1e-8&&
  [2,3].includes(g.cycles)&&Number.isFinite(g.distance)&&g.distance>=1.1&&g.distance<=2.7&&g.distance<(r.span-r.stop)*.25&&
  (g.stopped===undefined||time(g.stopped)&&g.stopped>=g.at&&g.stopped<=now&&g.stopped<g.at+g.duration);
}
// Preserve the original site while a resumed rig is queued. The injury
// resolver retires the animal once. Outside Ohio, keep the normal timeout.
const finish=r=>r.fade!==undefined ? r.bolt+recoverySeconds : r.redirect ? redirectClock(r,r.redirect.at).end : departure(r)+(r.bolt===undefined?0:.275)+(r.turn?farmPathLengths(r).inbound:farmPathLengths(r).outbound)/r.speed+(r.pause?.duration??0);

// Reassess at the clearing, using conditions on arrival, not on departure
// from cover. Retain the decision so switching cameras cannot change it.
function decide(w,a,now){
  const r=a.trip;
  if(r.decision || fleeing(r) || !r.span || now<arrived(r)+.3 || now>=departure(r)-1.6)return;
  const rng=randomStream(a.seed+"/clearing/"+r.start);
  const cautious=decode(a.dna).temper*.68+(lifeAt(w,now)/30-a.born>=48?.25:0);
  const risk=pressure(w.farm.plots[r.site],now);
  const alarm=r.alertUntil>now || risk>.45;
  const forage=!alarm && !r.rest && !r.water && !r.food &&
    rng()<needs(a,now).hunger*habitatGrazing(w.farm.plots[r.site],habitatTick(w,now),isField(r.site)?1:.55);
  r.decision=alarm?"cover":forage?"graze":"explore";
  if(r.rest || r.water || r.peer)return;
  if(forage)r.wait=Math.min(42,r.wait+8+9*rng());
  if(alarm)r.wait=now-arrived(r)+1.5;
  if(r.entry!==undefined && rng()<.14+.24*cautious+.45*risk)r.turn=true;
  if(r.openNav&&!r.turn){
    const others=w.regions[ohio].Whitetail.filter(b=>b!==a&&b.trip?.site===r.site&&b.trip.until===undefined);
    const depth=rangeAt(r.site,r.lane),reach=.145*r.span;
    const shelter=-habitats[r.site].bedding[1],sky=conditions(w,now);
    const target=alarm?depth+reach:sky.precipitation||cautious>.49?shelter:forage?habitats[r.site].near:depth+r.exit;
    farmReplanExit(r,others,target);
  }
  if(!r.nav&&!r.turn && r.exit!==undefined){
    // Replan the outbound curve from rest. Neighboring lanes may have
    // cleared or filled while this animal was approaching the opening.
    const others=w.regions[ohio].Whitetail.filter(b=>b!==a && b.trip?.site===r.site && b.trip.until===undefined);
    const bounds=clearance(r.site,others)(r.lane);
    if(bounds){
      const [low,high]=bounds;
      const depth=rangeAt(r.site,r.lane),reach=.145*r.span;
      const water=needs(a,now).thirst;
      const bedding=-habitats[r.site].bedding[1];
      const scent=attraction(w.farm.plots[r.site],now);
      const seek=alarm ? depth+reach : (isCreek(r.site)&&water>.5 || scent && forage) ?
        habitats[r.site].near : cautious>.49 ? bedding : depth+r.exit;
      const shift=Math.max(-reach,Math.min(reach,seek-depth));
      r.exit=Math.max(low,Math.min(high,.26*r.exit+.74*shift));
    }
  }
  if(forage&&!a.injury){
    const plan=grazingPlan(r,now,randomStream(a.seed+"/grazing/"+r.start));
    if(plan)r.graze=plan;
  }
  if(!alarm && rng()<.44+.34*cautious){
    // A destination close to either edge has a shorter departure leg.
    const length=Math.min(r.span,r.span+(r.turn?r.stop:-r.stop));
    r.pause={distance:3+rng()*Math.max(0,length-7)*.75,duration:2+5*rng()};
  }
}
function linkPair(a,b,now,rival){
  const r=a.trip,s=b.trip;
  if(r.rest||r.food||a.injury||b.injury||Math.abs(rangeAt(r.site,r.lane)-rangeAt(s.site,s.lane))>2.55)return;
  r.wait=s.wait=8+randomStream(b.seed+"/visit/"+now)()*6;
  r.peer=b.seed;
  s.peer=a.seed;
  if(rival)r.spar=s.spar=true;
}
export function position(trip, now) {
  if(trip.until!==undefined){
    const [x,z]=habitats[trip.site].bedding;
    return {x,z,here:false,resting:true,speed:0};
  }
  const { site, start, dir, speed, lane, wait, stop, span = 12 } = trip;
  const fading=trip.fade!==undefined;
  if(fading)now=Math.min(now,trip.bolt+trip.fade);
  const check=trip.listen;
  const since=check ? now-start-check.distance/speed : -1;
  const listening=since>=0 && since<check.duration;
  // Integrate the initial push-off analytically so returning to the site
  // reconstructs the same position even when the animal was off camera.
  const launch=trip.bolt===undefined ? 0 : Math.max(0,now-trip.bolt-wait);
  const ramp=Math.min(launch,.55);
  // Blend into shorter steps as a terminal injury overcomes the burst.
  // Integrate the slowing pace so no frame can reverse or jump the animal.
  const spanTime=fading ? Math.max(0,trip.fade-wait-.55) : 0;
  const braking=Math.min(1.9,.7*spanTime);
  const fatigue=braking ? unit((launch-.55-spanTime+braking)/braking) : 0;
  const delay=ramp*(1-ramp/1.1)+.42*braking*fatigue*fatigue;
  const elapsed=now-start-delay-(since>0?Math.min(since,check.duration):0);
  const legs=farmPathLengths(trip),approach=legs.inbound/speed;
  const priorOutbound=trip.redirect&&now<trip.redirect.at?trip.redirect.priorLength:legs.outbound;
  const away=elapsed-approach-wait;
  const stopTime=trip.pause ? away-trip.pause.distance/speed : -1;
  const scanning=listening || (stopTime>=0 && stopTime<trip.pause.duration);
  const resting=(elapsed>=approach && away<0)||scanning;
  const walked=away-(stopTime>0 ? Math.min(stopTime,trip.pause.duration):0);
  const inbound=elapsed<approach;
  const distance=speed*(inbound?elapsed:Math.max(0,walked));
  let progress=distance,velocity=trip.bolt===undefined?speed:speed*ramp/.55*(1-.84*fatigue);
  if(fading && (now>=trip.bolt+trip.fade || !inbound && progress>legs.outbound)){
    if(!inbound)progress=Math.min(progress,legs.outbound);
    velocity=0;
  }
  if(trip.travel && !resting){
    // Analytic acceleration and braking for each leg. Integrating the
    // trapezoidal speed profile gives exactly the scheduled stop distance,
    // even when the player reloads or switches viewpoints mid-stride.
    const pause=inbound?check:trip.pause;
    const end=inbound||trip.turn?legs.inbound:priorOutbound;
    const from=pause && distance>=pause.distance?pause.distance:0;
    const to=pause && !from?pause.distance:end;
    const length=to-from, ramp=Math.min(.92*speed,.22*length);
    const edge=Math.min(distance-from,to-distance);
    if(edge>=0){
      const factor=length/(length-ramp);
      const eased=factor*(edge<ramp ? edge*edge/(2*ramp) : edge-ramp*.5);
      progress=distance-from<length*.5?from+eased:to-eased;
      velocity=speed*factor*Math.min(1,edge/ramp);
    }
  }
  const grazing=farmGrazing(trip,now);
  if(!inbound&&trip.graze){
    // Start departure at the last feeding position; scale the remaining
    // travel continuously to the original endpoint and finish clock.
    const length=legs.outbound;
    if(away<0){progress=grazing.distance;velocity=grazing.speed;}
    else{progress=grazing.distance+progress*(1-grazing.distance/length);velocity*=1-grazing.distance/length;}
  }
  if(trip.redirect&&now>=trip.redirect.at){const revised=redirectClock(trip,now);progress=revised.progress;velocity=revised.speed;}
  const x=dir*(inbound ? -span+progress : stop+(trip.turn?-1:1)*progress);
  const turn=trip.turn?unit(1+away/1.3):0;
  // The half-cosine arcs meet at the exact stop with zero sideways
  // velocity. Flush changes time along this curve, never its shape.
  const delta=x*dir-stop;
  const offset=(delta<0?trip.entry:trip.exit)??0;
  const scale=Math.PI/(delta<0?span+stop:span-stop);
  const angle=delta*scale;
  const depth=rangeAt(site,lane)+offset*.5*(1-Math.cos(angle));
  const slope=offset*.5*dir*scale*Math.sin(angle);
  const along=inbound?progress:legs.inbound+(trip.turn?-progress:progress);
  const arcDistance=trip.arc?(dir===1?along:legs.inbound+legs.outbound-along):undefined;
  const nav=trip.arc?navigationPosition(trip.nav,arcDistance):trip.nav?navigationAtX(trip.nav,x):null;
  return {
    x:trip.arc?nav.x:x,
    z: trip.water ? bank(x) : nav?.z??-depth,
    yaw:nav?.yaw??Math.atan(slope),
    ...(trip.arc?{arcDistance:Math.max(0,Math.min(legs.inbound+legs.outbound,arcDistance))}:{}),
    turn:turn*turn*(3-2*turn),scanning,
    fold:folded(trip,now),
    resting,
    grazing:grazing.active&&!inbound&&away<0,
    grazeScan:grazing.scan&&!inbound&&away<0,
    here: elapsed >= 0,
    speed: resting ? (scanning||inbound||away>=0?0:grazing.speed) : velocity,
  };
}
export function flush(a, now, speed) {
  const trip = a.trip;
  if(trip.until!==undefined)return;
  const { x,turn,arcDistance } = position(trip, now);
  // The original arrival clock determines the current bedding pose. A
  // reversed stop changes that clock; wake before mirroring the route.
  wake(trip,now);
  // Mirror the same curve when turning back. No teleport on an alarm.
  if(turn>.5 || (!fleeing(trip) && x*trip.dir< -5 && trip.entry!==undefined)){
    trip.dir*=-1;
    trip.stop=0-trip.stop;
    [trip.entry,trip.exit]=[trip.exit,trip.entry];
  }
  for(const key of ["travel","listen","pause","turn","peer","spar","decision","graze","redirect","redirectCheck"])delete trip[key];
  trip.entered??=trip.start;
  const travel=trip.arc?(trip.dir===1?arcDistance:navigationLength(trip.nav)-arcDistance):(trip.span??12)+x*trip.dir;
  trip.start = now - travel / speed;
  trip.wait = trip.rise ? Math.max(0,trip.rise.at+.82-now) : 0;
  delete trip.alertUntil;
  trip.speed = speed;
  delete trip.fade;
  trip.bolt=now;
}
// A watched route is evidence only. Look up the last recorded visit per
// camera, never a resident's current or future trip. Logs are newest first.
export function cameraTrail(w,seed=w.farm.watch){
  if(!seed)return [];
  if(seed===w.farm.watch && w.farm.trail)return w.farm.trail;
  const visits=[];
  w.farm.plots.forEach((plot,site)=>{
    const records=plot.log.filter(v=>v.seed===seed);
    if(records.length)visits.push({site,at:records[0].at,count:records.length});
  });
  return visits.sort((a,b)=>b.at-a.at);
}
export function watch(w,seed){
  if(!seed || seed===w.farm.watch){
    delete w.farm.watch;
    delete w.farm.trail;
    return;
  }
  const visits=cameraTrail(w,seed);
  if(visits.length && w.regions[ohio].Whitetail.some(a=>a.seed===seed)){
    w.farm.watch=seed;
    w.farm.trail=visits;
  }
}
export function updateFarm(w, now = w.seconds) {
  const group = w.regions[ohio]?.Whitetail;
  if (!group) return;
  const initial = !w.farm;
  const farm = (w.farm ??= {
    version: 1,
    site: 0,
    plots: locations.slice(0,baseSites).map((_, i) => ({
      blind: false,
      stand: false,
      corn: i === 2,
      feeder: false,
      camera: false,
      log: [],
    })),
  });
  while(farm.plots.length<ownedSites(farm))
    farm.plots.push({blind:false,stand:false,corn:false,feeder:false,camera:false,log:[]});
  let sighting;
  if(farm.watch){
    if(!group.some(a=>a.seed===farm.watch))watch(w,null);
    else farm.trail??=cameraTrail(w);
  }
  const counts=farm.plots.map(()=>0), leaving=farm.plots.map(()=>Infinity), ready=[];
  for(const a of group){
    if(!a.trip){
      if(initial)route(w,a,now,group.indexOf(a),counts);
      else bed(a,now);
    }
    const r=a.trip;
    if(r.until!==undefined){
      if(now>=r.until)ready.push(a);
      continue;
    }
    if(a.injury?.pendingTag||a.regionalWound)continue;
    if(r.listen && pressure(farm.plots[r.site],now)>.55 &&
        now>=r.start+r.listen.distance/r.speed && now<r.start+r.listen.distance/r.speed+r.listen.duration){
      remember(a,now);
      flush(a,now,2.3+decode(a.dna).temper);
    }
    if(farm.census===2){decide(w,a,now);reconsiderExit(w,a,now);}
    const end=finish(r);
    if(now>=end){
      // Travel to the next patch of cover even when its visible lanes
      // are full. Food and home preferences still drive off-screen travel.
      bed(a,end,false,destination(w,a,end,randomStream(a.seed+"/move/"+end)));
      continue;
    }
    counts[r.site]++;
    leaving[r.site]=Math.min(leaving[r.site],end);
  }
  if(ready.length){
    // After a loud disturbance, animals already in transit can pass through.
    // Newly departing groups wait or choose a quieter patch instead.
    for(let i=0;i<counts.length;i++){
      const risk=pressure(farm.plots[i],now);
      // Leave room for a group if another crossing is about to clear.
      if(counts[i]===capacity[i]-1 && leaving[i]-now<10)counts[i]++;
      counts[i]+=risk>.5?crossings:risk>.2?1:0;
    }
  }
  if(ready.length && counts.some((n,i)=>n<capacity[i])){
    // Give a resident already near an opening a head start. A bounded
    // advantage keeps traffic local without letting a busy site starve
    // an older request. Freeze the weights during this dispatch.
    const headStart=counts.map((n,i)=>n<capacity[i] ? 25*(1-pressure(farm.plots[i],now)) : 0);
    const priority=a=>a.trip.until-headStart[a.trip.site];
    ready.sort((a,b)=>priority(a)-priority(b));
    for(const a of ready){
      if(a.trip.until===undefined)continue;
      if(counts.every((n,i)=>n>=capacity[i]))break;
      if(counts[a.trip.site]>=capacity[a.trip.site]){
        // Keep a short local preference, then let the oldest waiting
        // resident take an alternative opening before newer arrivals.
        const {hunger,thirst}=needs(a,now);
        if(now-a.trip.until<38-20*Math.max(hunger,thirst))continue;
      }
      route(w,a,now,undefined,counts);
      const r=a.trip;
      if(r.until!==undefined)continue;
      counts[r.site]++;
      if(counts[r.site]>=capacity[r.site] || r.water || r.openNav || r.start+1.2>now+9)continue;
      let partner, best=0;
      const season=Math.floor(lifeAt(w,arrived(r))/30)%12;
      const rut=season>=8 && season<=10;
      const contender=b=>b.sex==="Male" && lifeAt(w,now)/30-b.born>=22 && !b.injury;
      for(const b of group){
        if(b===a || b.trip.until>now+8)continue;
        if(b.trip.until===undefined || (b.trip.site!==r.site && bond(a,b,lifeAt(w,now))!==3))continue;
        const strength=rut && contender(a) && contender(b) ? 4 : bond(a,b,lifeAt(w,now));
        if(strength>best){partner=b;best=strength}
      }
      if(partner && randomStream(a.seed+"/pair/"+now)()<[0,.55,.72,1,.67][best]){
        // Depart side by side. Reserve a narrow curve for the first deer
        // before calculating a second safe strip in the same clearing.
        // The leader has not entered yet; reserve the original narrow
        // family geometry rather than changing a visible path later.
        delete r.nav;delete r.arc;delete r.openNav;
        r.entry*=.04; r.exit*=.04;
        route(w,partner,now,undefined,counts,r);
        if(partner.trip.until===undefined){
          counts[r.site]++;
          linkPair(a,partner,now,best===4);
          // Families and summer bachelors file out behind their leaders.
          // Each follower still needs a safe lane and can refuse a risky plot.
          if(best===4 || a.injury)continue;
          const lead=best===3 && a.parents[0]===partner.seed ? partner:a;
          const rng=randomStream(a.seed+"/band/"+now);
          const limit=best===1 ? 2+Math.floor(4*rng()) :
            3+Math.floor((isField(r.site)||r.food?8:3)*rng());
          let size=2;
          for(const follower of group){
            if(follower.trip.until>now+12)continue;
            if(size>=limit || counts[r.site]>=capacity[r.site])break;
            if(follower.trip.until===undefined || follower.injury)continue;
            const kin=bond(lead,follower,lifeAt(w,now));
            if(!kin || (kin!==3 && follower.trip.site!==r.site))continue;
            const delay=.55*(size-1);
            if(r.start+delay+1.2>now+9)break;
            route(w,follower,now,undefined,counts,{...r,start:r.start+delay,
              stop:Math.max(-(r.wideStop?destinationLimit(r.span):3),Math.min(r.wideStop?destinationLimit(r.span):3,r.stop+3*rng()-1.5))});
            if(follower.trip.until===undefined){
              size++;
              counts[r.site]++;
            }
          }
        }
      }
    }
  }
  for(const a of group){
    if(a.trip.until!==undefined||a.regionalWound)continue;
    feed(w,a,now);
    const p = farm.plots[a.trip.site];
    if(p.camera && now>=a.trip.start){
      // An alarm changes the route clock, but the crossing is the same.
      const entered=a.trip.entered??a.trip.start;
      // A large herd can outlive all nine entries in a camera's ring.
      // Remember that exposure on the trip until the resident leaves.
      if(a.trip.captured===entered || p.log.some(v=>v.seed===a.seed && v.at>=entered))continue;
      if(farm.watch===a.seed){
        const index=farm.trail.findIndex(v=>v.site===a.trip.site);
        const prior=farm.trail[index];
        if(prior && prior.at>=entered)continue;
        sighting=a.trip.site;
        // One row per site while pinned. Keep the last verified visit even
        // when the nine most recent camera frames are all other animals.
        if(prior)farm.trail.splice(index,1);
        farm.trail.unshift({site:sighting,at:now,count:(prior?.count??0)+1});
      }
      p.log.unshift({ seed: a.seed, at: now, sex: a.sex });
      recordCameraVisit(farm,a,a.trip.site,now,entered,Math.floor((w.bioSeconds??now)/30));
      if(p.log.length>9){
        const old=p.log.pop();
        const prior=group.find(b=>b.seed===old.seed)?.trip;
        if(prior?.site===a.trip.site && (prior.entered??prior.start)<=old.at)
          prior.captured=prior.entered??prior.start;
      }
    }
  }
  return sighting;
}
export function validFarm(w) {
  const f = w.farm,
    group = w.regions[ohio]?.Whitetail;
  if (!group) return f === undefined;
  if(!validPropertyExtension(f))return false;
  const site=n=>Number.isInteger(n)&&n>=0&&n<f.plots.length;
  return (
    f?.version === 1 && validFieldNames(f.names) && validCameraHistory(f.cameraHistory,w.seconds,Math.floor((w.bioSeconds??w.seconds)/30),f.plots.length) && (f.census===undefined || f.census===1 || f.census===2) &&
    (f.rackFrom===undefined || Number.isSafeInteger(f.rackFrom)) &&
    (f.legacySeason===undefined || Number.isSafeInteger(f.legacySeason)) &&
    site(f.site) && (f.watch===undefined || hex(f.watch)) &&
    (f.trail===undefined || (f.watch && Array.isArray(f.trail) && f.trail.length<=f.plots.length &&
      f.trail.every((v,i)=>site(v?.site) && time(v.at) && v.at>=0 && v.at<=w.seconds &&
        Number.isSafeInteger(v.count) && v.count>0 && (!i || f.trail[i-1].at>=v.at)) &&
      new Set(f.trail.map(v=>v.site)).size===f.trail.length)) &&
    Array.isArray(f.plots) &&
    (f.plots.length===ownedSites(f) || (f.census!==2 && f.plots.length===4 && f.site<4)) &&
    f.plots.every(
      (p,index) =>
        p && validHabitatImprovement(p.habitat,habitatTick(w),index) &&
        equipment.every((k) => typeof p[k] === "boolean") &&
        !(p.blind && p.stand) &&
        (p.servings===undefined || Number.isInteger(p.servings)&&p.servings>=0&&p.servings<=6) &&
        (p.quietAt===undefined || time(p.quietAt)&&p.quietAt<=w.seconds+120) &&
        ["dispenseAt","grainUntil","scentUntil"].every(k=>p[k]===undefined||time(p[k])) &&
        Array.isArray(p.log) &&
        p.log.length <= 9 &&
        p.log.every(
          (l) =>
            hex(l?.seed) && time(l.at) && ["Male", "Female"].includes(l.sex),
        ),
    ) &&
    Array.isArray(group) &&
    group.every((a) => {
      const r = a?.trip;
      const past=t=>time(t)&&t>=0&&t<=w.seconds;
      if((a?.drank!==undefined&&!past(a.drank)) || (a?.fed!==undefined&&!past(a.fed)) ||
          (a?.memory!==undefined&&(!site(a.memory?.site)||!past(a.memory.at))))return false;
      if(r?.until!==undefined)return site(r.site) &&
        time(r.until) && r.until<=w.seconds+160 && Object.keys(r).length===2;
      return (
        r &&
        (r.fade===undefined || (a.injury && r.bolt===a.injury.at && Number.isFinite(r.fade) && r.fade>0 && r.fade<=14)) &&
        (r.bolt===undefined || past(r.bolt)&&fleeing(r)) &&
        site(r.site) && (r.entered===undefined || time(r.entered) && r.entered<=w.seconds) &&
        ([r.entry,r.exit].every(n=>n===undefined) ||
          (!r.water && [r.entry,r.exit].every(n=>Number.isFinite(n)&&Math.abs(n)<=r.span*.145))) &&
        (r.travel===undefined || (r.travel===true && r.span!==undefined && r.speed<=2 && r.wait>0)) &&
        (r.decision===undefined || ["cover","graze","explore"].includes(r.decision)) &&
        validGrazing(r,w.seconds) &&
        (r.turn===undefined || r.turn===true && r.entry!==undefined) &&
        (r.peer===undefined || hex(r.peer)) &&
        (r.spar===undefined || r.spar===true && !!r.peer) &&
        (r.listen===undefined || (r.entry!==undefined && time(r.listen?.distance) &&
          r.listen.distance>=4 && r.listen.distance<=7 && time(r.listen.duration) &&
          r.listen.duration>0 && r.listen.duration<=9)) &&
        (r.pause===undefined || time(r.pause?.distance) && r.pause.distance>0 && r.pause.distance<r.span &&
          time(r.pause.duration) && r.pause.duration>0 && r.pause.duration<=8) &&
        (r.rest===undefined || r.rest===true && !r.food && !r.water && !r.rise && r.span!==undefined) &&
        (r.rise===undefined || past(r.rise?.at) && Number.isFinite(r.rise.from) && r.rise.from>0 && r.rise.from<=1) &&
        (r.alertUntil===undefined || time(r.alertUntil)&&r.alertUntil<=w.seconds+6) &&
        (r.water===undefined || r.water===true&&isCreek(r.site)&&!r.food) &&
        (r.food===undefined||["corn","feeder"].includes(r.food)&&r.lane===0&&r.span!==undefined) &&
        (r.ate===undefined||r.ate===true&&!!r.food) &&
        time(r.start) &&
        r.start <= w.seconds + 9 &&
        r.start >= w.seconds - 700 &&
        (r.span === undefined || r.span===clearing[r.site] || [14, 15, 16, 17, 31, 47].includes(r.span)) &&
        [1, -1].includes(r.dir) &&
        Number.isFinite(r.speed) &&
        r.speed >= 0.1 &&
        r.speed <= 6 &&
        Number.isFinite(r.wait) &&
        r.wait >= 0 &&
        r.wait < 55 &&
        Number.isFinite(r.lane) &&
        r.lane >= 0 &&
        r.lane <= 1 &&
        Number.isFinite(r.stop) &&
        (r.wideStop===undefined||r.wideStop===true&&!r.food&&!r.water&&r.span===clearing[r.site]) &&
        Math.abs(r.stop) <= (r.wideStop?destinationLimit(r.span):3) && validFarmNav(r) && validRedirect(r,w.seconds) &&
        (r.redirectCheck===undefined||r.openNav&&r.travel&&past(r.redirectCheck))
      );
    })
  );
}
