import {confirmAdult} from "./tag-fixture.js";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, restore, regions, species } from "../src/game.js";
import { plan, deploy, harvest } from "../src/free.js";
import { habitat, advance, express } from "../src/population.js";
import { ohio, configure, updateFarm, position, flush, alertDeer, arrived, farmGrazing, farmDestinationStop, farmDestinationLane, farmRoutePath } from "../src/farm.js";
const fixture = () => {
  const s = fresh(),
    w = habitat(s.freeHunt, ohio, regions[ohio], "7".repeat(32));
  return { s, w, group: w.regions[7].Whitetail };
};
test("Ohio locations share residents, smooth flight and saved site-specific kit", () => {
  const { s, w, group } = fixture(),
    initial = structuredClone(group);
  for (let i = 0; i < 4; i++) {
    w.farm.site = i;
    configure(w, i, "camera");
    updateFarm(w);
    assert.equal(
      w.farm.plots[i].log.length,
      group.filter((a) => a.trip.site === i && a.trip.start<=w.seconds).length,
    );
  }
  configure(w, 2, "stand");
  configure(w, 2, "blind");
  assert.equal(w.farm.plots[2].stand, false);
  assert.deepEqual(group, initial);
  const trip = group[0].trip,
    x = position(trip, w.seconds).x;
  flush(group[0], w.seconds, 3);
  assert.ok(Math.abs(position(trip, w.seconds).x - x) < 0.001);
  assert.deepEqual(restore(JSON.stringify(s)), s);
  trip.speed = 0;
  assert.throws(() => restore(JSON.stringify(s)));
});
test("routes advance off camera, reload identically, never resurrect harvests", () => {
  const { s, w, group } = fixture(),
    h = plan(s, "ohio", [], 0),
    spec = h.species[0],
    record = group[0];
  assert.ok(deploy(s.freeHunt, h));
  const hit = {
    spec,
    record,
    genes: express(w, spec, record),
    zones: ["Lungs"],
  };
  confirmAdult(s.freeHunt,hit);
  assert.ok(harvest(s.freeHunt, h, hit, 18));
  assert.ok(!harvest(s.freeHunt, h, hit, 18));
  const other = restore(JSON.stringify(s)).freeHunt.wildlife;
  const visited = new Set();
  for (let i = 0; i < 240; i++) {
    advance(w, 1, species);
    advance(other, 1, species);
    assert.ok(!group.some((a) => a.seed === record.seed));
    visited.add(group[0].trip.site);
  }
  assert.ok(visited.size > 1);
  assert.deepEqual(w, other);
  assert.deepEqual(restore(JSON.stringify(s)), s);
});

test("a watched deer's trail uses only recorded visits, persists and retires with the trophy", async()=>{
  const {watch,cameraTrail}=await import("../src/farm.js");
  const {series}=await import("../src/series.js");
  const {s,w,group}=fixture(),a=group[0],farm=w.farm;
  watch(w,a.seed);
  assert.equal(farm.watch,undefined);
  for(let i=0;i<4;i++)configure(w,i,"camera");
  updateFarm(w);
  watch(w,a.seed);
  assert.equal(farm.watch,a.seed);
  const route=()=>cameraTrail(w).map(v=>v.site);
  assert.deepEqual(route(),[0]);
  const original=structuredClone(a.trip);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  assert.deepEqual(a.trip,original);
  watch(w,a.seed);
  assert.equal(farm.watch,undefined);
  watch(w,a.seed);
  // Simulate two subsequent recorded crossings and the same site revisited.
  for(const site of [3,1,3]){
    w.seconds+=1;
    Object.assign(a.trip,{site,start:w.seconds});
    assert.equal(updateFarm(w),site);
    assert.equal(updateFarm(w),undefined);
  }
  assert.deepEqual(route(),[3,1,0]);
  configure(w,2,"camera");
  Object.assign(a.trip,{site:2,start:++w.seconds});
  assert.equal(updateFarm(w),undefined);
  assert.deepEqual(route(),[3,1,0]);
  const h=plan(s,"ohio",[],0),spec=h.species[0];
  deploy(s.freeHunt,h);
  const report=harvest(s.freeHunt,h,confirmAdult(s.freeHunt,{spec,record:a,genes:express(w,spec,a),zones:["Lungs"]}),35);
  assert.deepEqual(report.cameraSites,[0,1,3]);
  assert.equal(farm.watch,undefined);
  watch(w,a.seed);
  assert.equal(farm.watch,undefined);
  assert.ok(series(restore(JSON.stringify(s)),species).tasks.find(t=>t.title==="On the trail").done);
  report.cameraSites=[1,1];
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("a pin keeps verified camera history through flight, full logs, reload and retirement",async()=>{
  const {watch,cameraTrail}=await import("../src/farm.js");
  const {retire}=await import("../src/population.js");
  const {s,w,group}=fixture(),a=group[0],plot=w.farm.plots[0];
  configure(w,0,"camera");
  updateFarm(w);
  watch(w,a.seed);
  const original=structuredClone(cameraTrail(w));
  assert.equal(original[0].count,1);
  delete w.farm.trail; // saved watch from before camera history
  updateFarm(w);
  assert.deepEqual(cameraTrail(w),original);
  w.seconds+=1;
  flush(a,w.seconds,3);
  updateFarm(w);
  assert.deepEqual(cameraTrail(w),original);
  // Other sightings have rotated this animal out of the nine-frame camera.
  plot.log=group.slice(1,10).map(({seed,sex})=>({seed,sex,at:w.seconds}));
  updateFarm(w);
  assert.deepEqual(cameraTrail(w),original);
  const saved=restore(JSON.stringify(s)),world=saved.freeHunt.wildlife;
  const buck=world.regions[7].Whitetail[0];
  assert.deepEqual(cameraTrail(world),original);
  delete buck.trip.entered;
  buck.trip.start=++world.seconds;
  updateFarm(world);
  assert.equal(cameraTrail(world)[0].count,2);
  const malformed=structuredClone(saved);
  malformed.freeHunt.wildlife.farm.trail.push(original[0]);
  assert.throws(()=>restore(JSON.stringify(malformed)));
  retire(world,7,regions[7][0],buck.seed);
  assert.equal(world.farm.watch,undefined);
  assert.equal(world.farm.trail,undefined);
});

test("unwatched camera evidence survives recovery without granting the pinned-deer challenge",async()=>{
  const {series}=await import("../src/series.js");
  const {s,w,group}=fixture(),a=group[0];
  for(const site of [0,3]){
    configure(w,site,"camera");
    Object.assign(a.trip,{site,start:++w.seconds});
    updateFarm(w);
  }
  const h=plan(s,"ohio",[],0),spec=h.species[0];
  deploy(s.freeHunt,h);
  const r=harvest(s.freeHunt,h,confirmAdult(s.freeHunt,{spec,record:a,genes:express(w,spec,a),zones:["Lungs"]}),35);
  assert.deepEqual(r.cameraSites,[0,3]);
  assert.equal(r.passiveCamera,true);
  const restored=restore(JSON.stringify(s));
  assert.deepEqual(restored.freeHunt.harvests[0],r);
  assert.equal(series(restored,species).tasks.find(t=>t.title==="On the trail").done,false);
});

test("Ohio moving grazing is deterministic and continuous through pause, exit and alarm",()=>{
 for(const dir of [-1,1]){
  const r={site:0,start:0,dir,speed:1,lane:.25,wait:30,stop:0,span:82,travel:true,entry:1,exit:-2,decision:"graze",
    graze:{at:83,duration:18,distance:2.4,cycles:3}};
  const at=r.graze.at;
  assert.equal(farmGrazing(r,at).speed,0);
  const moving=position(r,at+3);
  assert.ok(moving.grazing&&moving.speed>0&&moving.speed<.5);
  assert.ok(moving.x*dir>0&&moving.x*dir<.8);
  const scan=position(r,at+5.5);
  assert.ok(scan.grazeScan&&scan.speed===0);
  assert.deepEqual(moving,position(JSON.parse(JSON.stringify(r)),at+3));
  let previous=position(r,at);
  for(let t=at+.02;t<arrived(r)+r.wait+8;t+=.02){
   const q=position(r,t);
   assert.ok(Math.hypot(q.x-previous.x,q.z-previous.z)<.07);
   previous=q;
  }
  const before=position(r,at+3);
  alertDeer(r,at+3,4);
  const after=position(r,at+3);
  assert.equal(after.x,before.x);assert.equal(after.z,before.z);
  assert.equal(position(r,at+7).x,before.x);
  flush({trip:r},at+7,3);
  const escaped=position(r,at+7);
  assert.ok(Math.hypot(escaped.x-before.x,escaped.z-before.z)<1e-8);
  assert.equal(r.graze,undefined);
 }
});

test("real Ohio decisions produce saved grazing bouts that survive reload and camera travel",()=>{
 const {s,w,group}=fixture();
 let record;
 for(let t=0;t<480&&!record;t++){
  advance(w,1,species);
  record=group.find(a=>a.trip?.graze&&farmGrazing(a.trip,w.seconds).active);
 }
 assert.ok(record,"expected a real grazing decision in the persistent herd");
 const original=position(record.trip,w.seconds),saved=restore(JSON.stringify(s));
 const other=saved.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===record.seed);
 assert.deepEqual(original,position(other.trip,w.seconds));
 saved.freeHunt.wildlife.farm.site=(w.farm.site+1)%6;
 assert.deepEqual(original,position(other.trip,w.seconds));
 const broken=structuredClone(saved);
 broken.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===record.seed).trip.graze.distance=99;
 assert.throws(()=>restore(JSON.stringify(broken)));
});

test("ordinary Ohio destinations use the full reserved strip and actual bedding side",()=>{
 const rng=()=>.1;
 const left=farmDestinationStop(0,82,1,0,1,1,rng);
 const mirrored=farmDestinationStop(0,82,-1,0,1,1,rng);
 assert.ok(left<-20&&mirrored===-left);
 const right=farmDestinationStop(4,105,1,0,1,1,rng);
 assert.ok(right>20&&right<=46);
 for(const site of [0,1,2,3,4,5,6,7]){
  const span=[82,36,34,43,105,29,41,72][site];
  for(const n of [0,.1,.3,.5,.8,.99]){
   const stop=farmDestinationStop(site,span,1,.8,.1,0,()=>n);
   assert.ok(Math.abs(stop)<=Math.min(46,span*.58));
  }
 }
});
test("new real Ohio routes use wider destinations and restore without moving residents",()=>{
 const {s,w,group}=fixture();
 let record;
 for(let t=0;t<480&&!record;t++){
  advance(w,1,species);
  record=group.find(a=>a.trip?.wideStop&&Math.abs(a.trip.stop)>3);
 }
 assert.ok(record,"expected a new wide destination");
 const trip=record.trip,at=w.seconds;
 assert.deepEqual(position(trip,at),position(JSON.parse(JSON.stringify(trip)),at));
 const restored=restore(JSON.stringify(s));
 assert.deepEqual(position(restored.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===record.seed).trip,at),position(trip,at));
 const invalid=structuredClone(restored);
 invalid.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===record.seed).trip.stop=1000;
 assert.throws(()=>restore(JSON.stringify(invalid)));
 const moving={site:0,start:0,dir:1,speed:1,lane:.2,wait:25,stop:32,span:82,entry:1,exit:-2,wideStop:true,travel:true};
 const alarmAt=arrived(moving)+4,before=position(moving,alarmAt);
 flush({trip:moving},alarmAt,3);
 assert.ok(Math.hypot(position(moving,alarmAt).x-before.x,position(moving,alarmAt).z-before.z)<1e-8);
});

test("an approach to an off-center bedding stop never rises or teleports when reversing",()=>{
 const trip={travel:true,wideStop:true,rest:true,entry:3.7627583966125884,exit:.9517110340616699,site:5,start:342.82415291708895,
  dir:1,speed:1.3062366063935302,lane:.41,wait:34.02791728824377,stop:8.01060610975139,span:29,
  listen:{distance:5.929733832436614,duration:3.3102816473946852}};
 const at=363.174152917089,before=position(trip,at);
 assert.equal(before.fold,0);
 flush({trip},at,3);
 const after=position(trip,at);
 assert.equal(after.fold,0);assert.equal(trip.rise,undefined);
 assert.ok(Math.hypot(before.x-after.x,before.z-after.z)<1e-8);
});

test("Ohio depth destinations respond to physical bedding and feeding locations",async()=>{
 const {rangeAt,habitats}=await import("../src/landscape.js");
 for(let site=0;site<habitats.length;site++){
  const {near,far,bedding}=habitats[site];
  const lane=farmDestinationLane(site,{rest:true},()=>true,()=>.5);
  assert.ok(lane>=0&&lane<=1);
  assert.ok(Math.abs(rangeAt(site,lane)-Math.max(near,Math.min(far,Math.abs(bedding[1]))))<7);
 }
 const feeding=farmDestinationLane(0,{hunger:1,caution:0},()=>true,()=>.5);
 const shelter=farmDestinationLane(0,{hunger:1,caution:0,risk:.8},()=>true,()=>.5);
 assert.ok(rangeAt(0,shelter)>rangeAt(0,feeding)+40);
 assert.equal(farmDestinationLane(0,{rest:true},lane=>lane===.5,()=>.5),.5);
 assert.equal(farmDestinationLane(0,{rest:true},()=>false,()=>.5),null);
 assert.equal(farmDestinationLane(0,{hunger:1},()=>true,()=>.5),farmDestinationLane(0,{hunger:1},()=>true,()=>.5));
});

test("new independent Ohio trips actually use a persistent world-space navigation route",()=>{
 const {s,w,group}=fixture();
 let actor;
 for(let t=0;t<650&&!actor;t++){
  advance(w,1,species);
  actor=group.find(a=>a.trip?.nav&&a.trip.start<=w.seconds&&!a.trip.rest);
 }
 assert.ok(actor,"expected live independent deer using the planner");
 const trip=actor.trip,now=w.seconds;
 const q=position(trip,now),copy=restore(JSON.stringify(s));
 const recovered=copy.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===actor.seed);
 assert.deepEqual(position(recovered.trip,now),q);
 assert.ok(trip.nav.length>=3);
 const invalid=structuredClone(copy);
 invalid.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===actor.seed).trip.nav[0].x+=1;
 assert.throws(()=>restore(JSON.stringify(invalid)));
 const path=JSON.stringify(trip.nav);
 flush(actor,now,3);
 const f=position(trip,now);
 assert.ok(Math.hypot(f.x-q.x,f.z-q.z)<1e-8);
 assert.equal(JSON.stringify(trip.nav),path);
 assert.deepEqual(restore(JSON.stringify(s)),s);
});
test("Ohio path planning respects exact stop and can reject a blocked reserved route",()=>{
 const trip={site:0,span:82,dir:1,speed:1,lane:.5,stop:12,entry:4,exit:-3,travel:true,wideStop:true};
 const path=farmRoutePath(trip,[-9,9]);
 assert.ok(path&&path.length>=3);
 assert.equal(path[0].x,-82);assert.equal(path.at(-1).x,82);
 assert.ok(path.some(p=>p.x===12));
 assert.equal(farmRoutePath({...trip,water:true},[-9,9]),null);
 assert.equal(farmRoutePath(trip,[0,0]),null);
});

test("new Ohio paths use real travel distance even when a route doubles back",async()=>{
 const {farmPathLengths}=await import("../src/farm.js");
 const {rangeAt}=await import("../src/landscape.js");
 const z=-rangeAt(0,.5),trip={site:0,span:82,dir:1,speed:1,lane:.5,stop:12,entry:0,exit:0,travel:true,wideStop:true,wait:24,start:0,arc:true,
 nav:[{x:-82,z},{x:-20,z:z-8},{x:-24,z:z-12},{x:12,z},{x:82,z}]};
 const lengths=farmPathLengths(trip);
 assert.ok(lengths.inbound>94);
 assert.equal(arrived(trip),lengths.inbound);
 for(let t=3;t<lengths.inbound-3;t+=.2){
  const p=position(trip,t),q=position(trip,t+.001);
  assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<.0011);
  assert.deepEqual(position(JSON.parse(JSON.stringify(trip)),t),p);
 }
 const at=63,p=position(trip,at),a={trip};
 flush(a,at,3);
 const q=position(trip,at);
 assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<1e-8);
});
test("legacy monotonic route timing remains unchanged until redispatch",()=>{
 const trip={site:0,span:82,dir:1,speed:1,lane:.5,stop:12,entry:0,exit:0,travel:true,wideStop:true,wait:24,start:0};
 assert.equal(arrived(trip),94);
});

test("open Ohio routes traverse actual terrain instead of treating a grove depth as a wall",async()=>{
 const {farmOpenRoute}=await import("../src/farm.js");
 const {rangeAt}=await import("../src/landscape.js");
 const {ohioNavigationSpace,navigationSegmentClear}=await import("../src/v4Navigation.js");
 // Force the target depth adjacent to a real grove, with an approach
 // across its depth. The path must detour, not stop at the old band.
 const lane=Array.from({length:101},(_,i)=>i/100).reduce((a,b)=>Math.abs(rangeAt(2,a)-47)<Math.abs(rangeAt(2,b)-47)?a:b);
 const trip={site:2,span:34,dir:1,speed:1,lane,stop:8,entry:4,exit:-4,travel:true,wideStop:true};
 const path=farmOpenRoute(trip,[]);
 assert.ok(path&&path.length>=3);
 const space=ohioNavigationSpace(2);
 space.bounds.minX-=.45;space.bounds.maxX+=.45;space.bounds.minZ-=.45;space.bounds.maxZ+=.45;
 assert.ok(path.every((p,i)=>!i||navigationSegmentClear(path[i-1],p,space,.45)));
 assert.ok(new Set(path.map(p=>p.z)).size>=3);
 const peer={...trip,nav:path,arc:true,openNav:true};
 assert.equal(farmOpenRoute(trip,[peer]),null);
});
test("real independent dispatches use open navigation and preserve saved positions",()=>{
 const {s,w,group}=fixture();
 let actor;
 for(let t=0;t<850&&!actor;t++){
  advance(w,1,species);
  actor=group.find(a=>a.trip?.openNav&&a.trip.start<=w.seconds);
 }
 assert.ok(actor,"expected at least one real independent open route");
 const trip=actor.trip,now=w.seconds,before=position(trip,now);
 const restored=restore(JSON.stringify(s));
 assert.deepEqual(position(restored.freeHunt.wildlife.regions[7].Whitetail.find(a=>a.seed===actor.seed).trip,now),before);
 flush(actor,now,3);
 assert.ok(Math.hypot(before.x-position(trip,now).x,before.z-position(trip,now).z)<1e-8);
 assert.deepEqual(restore(JSON.stringify(s)),s);
});

test("spatial route planner can share an occupied depth band without sharing its physical route",async()=>{
 const {farmOpenRoute}=await import("../src/farm.js");
 const {rangeAt}=await import("../src/landscape.js");
 const {sweptNavigation,navigationSegmentClear,ohioNavigationSpace}=await import("../src/v4Navigation.js");
 const lane=Array.from({length:101},(_,i)=>i/100).reduce((a,b)=>Math.abs(rangeAt(0,a)-140)<Math.abs(rangeAt(0,b)-140)?a:b);
 const trip={site:0,span:82,dir:1,speed:1,lane,stop:-46,entry:0,exit:0,travel:true,wideStop:true};
 const occupied={site:0,nav:[{x:-82,z:-80},{x:0,z:-180},{x:82,z:-80}]};
 const path=farmOpenRoute(trip,[occupied]);
 assert.ok(path,"physical detour should exist within a previously reserved depth band");
 assert.ok(path.some(p=>p.z<-180));
 const area=ohioNavigationSpace(0,sweptNavigation(occupied.nav,1.35,3));
 for(const key of ["minX","minZ"])area.bounds[key]-=.45;
 for(const key of ["maxX","maxZ"])area.bounds[key]+=.45;
 assert.ok(path.every((p,i)=>!i||navigationSegmentClear(path[i-1],p,area,.45)));
});

test("open deer can reconsider an exit while retaining the exact inbound clock and position",async()=>{
 const {farmOpenRoute,farmReplanExit,farmPathLengths}=await import("../src/farm.js");
 const {rangeAt}=await import("../src/landscape.js");
 const z=rangeAt(0,.5),r={site:0,span:82,dir:1,speed:1,lane:.5,stop:12,entry:0,exit:0,travel:true,wideStop:true,wait:24,start:0,arc:true,openNav:true};
 r.nav=farmOpenRoute(r,[]);
 assert.ok(r.nav);
 const before=structuredClone(r),arrival=arrived(r),q=position(r,arrival+1);
 assert.equal(farmReplanExit(r,[],z+5),true);
 assert.equal(arrived(r),arrival);
 assert.deepEqual(position(r,arrival+1),q);
 assert.equal(farmPathLengths(r).inbound,farmPathLengths(before).inbound);
 assert.equal(r.exit,5);
 const saved=structuredClone(r);
 assert.equal(farmReplanExit(r,[{site:0,nav:[{x:-82,z:-(z+8)},{x:82,z:-(z+8)}]}],z+8),false);
 assert.deepEqual(r,saved);
 assert.equal(farmReplanExit({...r,graze:{}},[],z+8),false);
});

test("mid-stride Ohio redirect preserves position, velocity and inbound history in both directions",async()=>{
 const {farmOpenRoute,farmRedirectExit,farmPathLengths}=await import("../src/farm.js");
 const {rangeAt}=await import("../src/landscape.js");
 const depth=rangeAt(0,.5);
 for(const dir of [-1,1]){
  const r={site:0,span:82,dir,speed:1,lane:.5,stop:12,entry:0,exit:0,travel:true,wideStop:true,wait:24,start:0,arc:true,openNav:true};
  r.nav=farmOpenRoute(r,[]);
  assert.ok(r.nav);
  const at=arrived(r)+r.wait+16,old=structuredClone(r),before=position(r,at);
  assert.ok(farmRedirectExit(r,at,[],depth+5));
  assert.equal(arrived(r),arrived(old));
  assert.ok(Math.hypot(position(r,at).x-before.x,position(r,at).z-before.z)<1e-6);
  assert.ok(Math.abs(position(r,at).speed-before.speed)<1e-6);
  const previous=position(r,at-3),original=position(old,at-3);
  assert.ok(Math.hypot(previous.x-original.x,previous.z-original.z)<1e-6);
  const restored=JSON.parse(JSON.stringify(r));
  for(let t=at;t<at+25;t+=.05){
   const p=position(r,t),q=position(r,t+.05);
   assert.deepEqual(p,position(restored,t));
   assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<.12);
  }
  assert.ok(farmPathLengths(r).outbound>r.redirect.distance);
  const atAlarm=at+3,p=position(r,atAlarm);
  flush({trip:r},atAlarm,3);
  assert.equal(r.redirect,undefined);
  assert.ok(Math.hypot(position(r,atAlarm).x-p.x,position(r,atAlarm).z-p.z)<1e-6);
 }
});
test("mid-stride redirect rejects an occupied destination without modifying a saved trip",async()=>{
 const {farmOpenRoute,farmRedirectExit}=await import("../src/farm.js");
 const {rangeAt}=await import("../src/landscape.js");
 const depth=rangeAt(0,.5),r={site:0,span:82,dir:1,speed:1,lane:.5,stop:12,entry:0,exit:0,travel:true,wideStop:true,wait:24,start:0,arc:true,openNav:true};
 r.nav=farmOpenRoute(r,[]);
 const saved=structuredClone(r),at=arrived(r)+r.wait+16;
 const peer={site:0,nav:[{x:-82,z:-(depth+5)},{x:82,z:-(depth+5)}]};
 assert.equal(farmRedirectExit(r,at,[peer],depth+5),false);
 assert.deepEqual(r,saved);
});
