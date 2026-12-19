import {rangeAt,habitats,creekCenter} from "./landscape.js";
import { decode, randomStream } from "./dna.js";
export const ohio = 7;
export const locations = [
  "Crop field",
  "Creek bottom",
  "Feeding area",
  "Travel corridor",
];
export const equipment = ["blind", "stand", "corn", "feeder", "camera"];
const site = (n) => Number.isInteger(n) && n >= 0 && n < 4;
const time = (n) => Number.isFinite(n) && Math.abs(n) < 2e10;
const hex = (s) => typeof s === "string" && /^[0-9a-f]{32}$/.test(s);

export function conditions(w, at = w.seconds) {
  const hour = 6 + ((at + 90) % 180) / 15;
  const weather = ["Clear", "Mist", "Cloudy"][
    Math.floor(randomStream(w.key + "/sky/" + Math.floor(at / 60))() * 3)
  ];
  return {
    hour,
    weather,
    label:
      String(Math.floor(hour)).padStart(2, "0") +
      ":" +
      String(Math.floor((hour % 1) * 60)).padStart(2, "0") +
      " · " +
      weather,
  };
}
export function configure(w, index, key) {
  if (!site(index) || !equipment.includes(key)) return;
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
    water:site===1?[0,-creekCenter(0)]:null};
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
function feed(w,a,now){
  const r=a.trip;
  if(!r.food || r.ate || !r.wait)return;
  const arrival=r.start+(r.span+r.stop)/r.speed;
  const p=w.farm.plots[r.site];
  if(now<arrival || now>=arrival+r.wait || !portions(p,r.food,now))return;
  r.ate=true;
  if(r.food==="corn")p.servings=portions(p,"corn",now)-1;
  else p.dispenseAt=now+28;
  a.nutrition=Math.min(1,a.nutrition+.035);
}
// Reserve a small number of approaching or visible crossings per site.
// All other residents have a persistent site and a time to leave cover.
export const crossings=2;
export function bed(a,at,initial=false,destination=a.trip?.site??(a.home+4)%4){
  const rng=randomStream(a.seed+"/bed/"+at);
  a.trip={site:destination,until:at+(initial?9+90*rng():45+110*rng())};
}
export const crossing = (r,site,now) => r.site===site && r.start<=now;
function destination(w,a,at,rng,counts) {
  const { hour, weather } = conditions(w, at);
  const temper = decode(a.dna).temper;
  const edge = hour < 9 || hour > 15;
  const weights = w.farm.plots.map((plot, i) => {
    if(counts && counts[i]>=crossings)return 0;
    const habitat = [
      edge ? 3 : 0.8,
      weather === "Clear" && !edge ? 3 : 1.2,
      edge ? 2 : 1,
      1.7 + temper,
    ][i];
    const affinity = i === (a.home + 4) % 4 ? 2.6 : 1;
    const food = attraction(plot,at);
    const pressure = a.trip?.site === i ? 0.25 : 1;
    return (habitat + food) * affinity * pressure;
  });
  let draw = rng() * weights.reduce((x, y) => x + y);
  const site=weights.findIndex(v=>(draw-=v)<0);
  const mother=w.regions[ohio].Whitetail.find(b=>b.seed===a.parents[0]);
  if(mother?.trip && weights[mother.trip.site]>0 && at/30-a.born<8 && rng()<.8)
    return mother.trip.site;
  return site;
}
function route(w,a,at,first,counts){
  const rng=randomStream(a.seed+"/route/"+at);
  const temper=decode(a.dna).temper;
  const site=first!==undefined ? first%4 :
    counts[a.trip.site]<crossings ? a.trip.site : destination(w,a,at,rng,counts);
  if(site<0)return;
  const speed = 0.61 + 0.37 * temper,
    wait = site === 3 ? 3 : 7 + rng() * 10;
  const dir = rng() < 0.5 ? 1 : -1;
  // Enter beyond the normal lens, with separate lanes past the feeder.
  const span = [31, 16, 15, 17][site];
  const plot = w.farm.plots[site];
  let lane =
    first === undefined
      ? rng()
      : first < 4
        ? 0.12 + 0.21 * rng()
        : 0.65 + 0.27 * rng();
  const occupied = w.regions[ohio].Whitetail.filter(
    (b) => b !== a && b.trip?.site === site && b.trip.until===undefined,
  );
  for (
    let tries = 0;
    tries < 6 &&
    occupied.some(
      (b) => Math.abs(lane - b.trip.lane) < (site === 0 ? 0.052 : 0.12),
    );
    tries++
  )
    lane = rng();
  const choices=["corn","feeder"].filter(k=>portions(plot,k,at)>0);
  const food=choices.length && !occupied.some(b=>b.trip.lane<.06) &&
    (first!==undefined||rng()<.78) ? choices[Math.floor(rng()*choices.length)] : null;
  if(food)lane=0;
  const stop = food ? dir*resources(site)[food][0]-.69 : dir*(rng()-.5)*5.8;
  const start =
    first === undefined
      ? at + 3 + rng() * 5
      : at - (span + stop) / speed + (first < 4 ? 0 : 6);
  a.trip = {
    site,
    start,
    dir,
    speed,
    lane,
    wait:food ? 10+12*rng() : wait,
    ...(food?{food}:{}),
    stop,
    span,
  };
}
export function position(trip, now) {
  if(trip.until!==undefined){
    const [x,z]=habitats[trip.site].bedding;
    return {x,z,here:false,resting:true,speed:0};
  }
  const { site, start, dir, speed, lane, wait, stop, span = 12 } = trip;
  const elapsed = now - start,
    approach = (span + stop) / speed;
  const resting = elapsed >= approach && elapsed < approach + wait;
  const x =
    dir *
    (-span +
      speed * (elapsed - Math.max(0, Math.min(wait, elapsed - approach))));
  return {
    x,
    z: -rangeAt(site,lane),
    resting,
    here: elapsed >= 0,
    speed: resting ? 0 : speed,
  };
}
export function flush(a, now, speed) {
  const trip = a.trip;
  if(trip.until!==undefined)return;
  const { x } = position(trip, now);
  trip.start = now - ((trip.span ?? 12) + x * trip.dir) / speed;
  trip.wait = 0;
  trip.speed = speed;
}
export function updateFarm(w, now = w.seconds) {
  const group = w.regions[ohio]?.Whitetail;
  if (!group) return;
  const initial = !w.farm;
  const farm = (w.farm ??= {
    version: 1,
    site: 0,
    plots: locations.map((_, i) => ({
      blind: false,
      stand: false,
      corn: i === 2,
      feeder: false,
      camera: false,
      log: [],
    })),
  });
  const counts=locations.map(()=>0), ready=[];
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
    const end=r.start+2*(r.span??12)/r.speed+r.wait;
    if(now>=end){
      // Travel to the next patch of cover even when its visible lanes
      // are full. Food and home preferences still drive off-screen travel.
      bed(a,end,false,destination(w,a,end,randomStream(a.seed+"/move/"+end)));
      continue;
    }
    counts[r.site]++;
  }
  if(ready.length && counts.some(n=>n<crossings)){
    // Serve longest-waiting residents first. A full plot cannot steal
    // another site's budget. New arrivals still have an approach delay.
    ready.sort((a,b)=>a.trip.until-b.trip.until);
    for(const a of ready){
      if(counts.every(n=>n>=crossings))break;
      if(counts[a.trip.site]>=crossings && now-a.trip.until<90)continue;
      route(w,a,now,undefined,counts);
      if(a.trip.until===undefined)counts[a.trip.site]++;
    }
  }
  for(const a of group){
    if(a.trip.until!==undefined)continue;
    feed(w,a,now);
    const p = farm.plots[a.trip.site];
    if (
      p.camera &&
      now >= a.trip.start &&
      !p.log.some((v) => v.seed === a.seed && v.at >= a.trip.start)
    ) {
      p.log.unshift({ seed: a.seed, at: now, sex: a.sex });
      p.log.length = Math.min(9, p.log.length);
    }
  }
}
export function validFarm(w) {
  const f = w.farm,
    group = w.regions[ohio]?.Whitetail;
  if (!group) return f === undefined;
  return (
    f?.version === 1 && (f.census===undefined || f.census===1) &&
    site(f.site) &&
    Array.isArray(f.plots) &&
    f.plots.length === 4 &&
    f.plots.every(
      (p) =>
        p &&
        equipment.every((k) => typeof p[k] === "boolean") &&
        !(p.blind && p.stand) &&
        (p.servings===undefined || Number.isInteger(p.servings)&&p.servings>=0&&p.servings<=6) &&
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
      if(r?.until!==undefined)return site(r.site) &&
        time(r.until) && r.until<=w.seconds+160 && Object.keys(r).length===2;
      return (
        r &&
        site(r.site) &&
        (r.food===undefined||["corn","feeder"].includes(r.food)&&r.lane===0&&r.span!==undefined) &&
        (r.ate===undefined||r.ate===true&&!!r.food) &&
        time(r.start) &&
        r.start <= w.seconds + 9 &&
        r.start >= w.seconds - 700 &&
        (r.span === undefined || [15, 16, 17, 31].includes(r.span)) &&
        [1, -1].includes(r.dir) &&
        Number.isFinite(r.speed) &&
        r.speed >= 0.1 &&
        r.speed <= 6 &&
        Number.isFinite(r.wait) &&
        r.wait >= 0 &&
        r.wait < 30 &&
        Number.isFinite(r.lane) &&
        r.lane >= 0 &&
        r.lane <= 1 &&
        Number.isFinite(r.stop) &&
        Math.abs(r.stop) <= 3
      );
    })
  );
}
