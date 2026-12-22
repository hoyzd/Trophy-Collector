import {ohioNavigationSpace,navigationSegmentClear} from "../src/v4Navigation.js";
// Legacy routes avoid the full grove depth band. Open routes may pass
// its depth beside real obstacles, but never through the actual grove.
function checkOpenPosition(r,q){
 const space=ohioNavigationSpace(r.site);
 for(const key of ["minX","minZ"])space.bounds[key]-=.45;
 for(const key of ["maxX","maxZ"])space.bounds[key]+=.45;
 assert.ok(navigationSegmentClear(q,q,space,.45),JSON.stringify({site:r.site,q,path:r.nav}));
}
import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {habitat,advance} from "../src/population.js";
import {arrived,preference,needs,pressure,disturb,remember,position,flush,bed,perception,bond,updateFarm} from "../src/farm.js";
import {creekCenter,creekWidth} from "../src/landscape.js";

function setup(){
  const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"9".repeat(32));
  return {s,w,group:w.regions[7].Whitetail};
}

test("creek and field stops satisfy needs, interrupted visits do not",()=>{
  const {s,w,group:[buck,doe]}=setup();
  const water=preference(w,doe,w.seconds)[1];
  assert.ok(doe.trip.water);
  const {x,z}=position(doe.trip,w.seconds);
  assert.ok(Math.abs(z+creekCenter(x)+creekWidth(x)+.36)<.001);
  advance(w,5,species);
  assert.ok(needs(doe,w.seconds).thirst<.03 && needs(buck,w.seconds).hunger<.01);
  assert.ok(preference(w,doe,w.seconds)[1]<water);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  const other=setup(),spooked=other.group[1];
  flush(spooked,other.w.seconds,3);
  advance(other.w,5,species);
  assert.equal(spooked.drank,undefined);
  const tired=structuredClone(spooked);
  bed(tired,other.w.seconds);
  spooked.trip.speed=.7;
  bed(spooked,other.w.seconds);
  assert.ok(tired.trip.until>spooked.trip.until);
});

test("disturbance and individual memory survive reload and decay with played time",()=>{
  const {s,w,group}=setup(),a=group[0],at=w.seconds,plot=w.farm.plots[0];
  const weight=()=>preference(w,a,at)[0];
  const normal=weight();
  disturb(w,58);
  assert.ok(weight()<normal*.65);
  remember(a,at);
  assert.ok(weight()<normal*.07);
  disturb(w,90);
  assert.equal(pressure(plot,at),1);
  assert.equal(pressure(w.farm.plots[1],at),0);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  for(const b of group)if(b.trip.site===0) b.trip={site:0,until:at};
  advance(w,30,species);
  assert.ok(!group.some(b=>b.trip.site===0&&b.trip.start!==undefined));
  advance(w,100,species);
  assert.equal(pressure(plot,w.seconds),0);
  const later=preference(w,a,at+245);
  delete a.memory;
  assert.deepEqual(later,preference(w,a,at+245));
  a.memory={site:2,at:w.seconds+1};
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("wind builds downwind only, sight needs clearance and concealment matters",()=>{
  const {w,group:[buck]}=setup(),sky={weather:"Clear",wind:0};
  const detect=(seen,plot={})=>perception(buck,plot,sky,0,-23,w.seconds,seen);
  assert.ok(detect(true).spotted && detect(false).scent>0);
  assert.ok(!detect(false).spotted && !detect(true,{blind:true}).spotted);
  assert.ok(detect(false,{stand:true}).scent<detect(false).scent);
  sky.wind=4;
  assert.equal(detect(false).scent,0);
  assert.equal(perception(buck,{},sky,0,-100,w.seconds,true).spotted,false);
  buck.trip.alertUntil=w.seconds+2;
  flush(buck,w.seconds,3);
  assert.equal(buck.trip.alertUntil,undefined);
});

test("fawns follow mothers on offset crossings, mature bucks separate",()=>{
  const {s,w,group}=setup();
  const fawn=group.find(a=>a.parents.length);
  const dam=group.find(a=>a.seed===fawn.parents[0]);
  for(const a of group)a.trip={site:3,until:w.seconds+80};
  dam.trip.until=w.seconds-1;
  fawn.trip.until=w.seconds;
  assert.equal(bond(fawn,dam,w.seconds),3);
  updateFarm(w);
  assert.equal(fawn.trip.dir,dam.trip.dir);
  assert.equal(fawn.trip.speed,dam.trip.speed);
  assert.ok(Math.abs(fawn.trip.start-dam.trip.start-1.2)<.001);
  const z=a=>position(a.trip,fawn.trip.start).z;
  assert.ok(Math.abs(z(dam)-z(fawn))>=1.8);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  const young={sex:"Male",herd:1,parents:[],born:-12};
  assert.equal(bond(young,{...young},90),1);
  assert.equal(bond(young,{...young},300),0);
  assert.equal(bond(young,{...young},1200),0);
});

test("curved paths avoid cover, preserve food stops and stay continuous on flush",async()=>{
  const {rangeAt,habitats}=await import("../src/landscape.js");
  const {s,w,group}=setup();
  let sample=0;
  const trips=new Set();
  for(let k=0;k<900;k++){
    advance(w,1,species);
    for(const a of group){
      const r=a.trip;
      if(!r.entry || trips.has(r))continue;
      trips.add(r);
      const {near,far,groves}=habitats[r.site];
      const stop=arrived(r);
      assert.ok(Math.abs(position(r,stop).z+rangeAt(r.site,r.lane))<.001);
      for(let t=r.start+.1;t<stop+(r.span-r.stop)/r.speed+r.wait;t+=.75){
        const q=position(r,t);
        assert.ok(-q.z>=near-.001 && -q.z<=far+.001);
        if(r.openNav)checkOpenPosition(r,q);
        else assert.ok(groves.every(([,d])=>Math.abs(d+q.z)>=3.999));
        if(!q.resting){
          const next=position(r,t+.0001);
          if(!next.resting){
            if(r.arc){
              const dx=next.x-q.x,dz=next.z-q.z;
              if(Math.hypot(dx,dz)>1e-8){
                const delta=Math.atan2(-dz,dx)-q.yaw-(r.dir<0?Math.PI:0)-Math.PI*q.turn;
                assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.002);
              }
            }else assert.ok(Math.abs(Math.atan(-(next.z-q.z)/(next.x-q.x))-q.yaw)<.001);
          }
        }
        const clone=structuredClone(r);
        flush({trip:clone},t,3);
        const flight=position(clone,t);
        assert.ok(Math.hypot(q.x-flight.x,q.z-flight.z)<.0001, JSON.stringify({t,trip:r,q,flight,flushed:clone}));
        sample++;
      }
    }
  }
  assert.ok(sample>5000);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  const old={site:0,span:31,lane:.2,dir:-1,speed:.8,start:0,wait:6,stop:0};
  assert.equal(position(old,4).z,-rangeAt(0,.2));
});

test("quiet woodland beds survive reload and a frightened deer rises before flight",()=>{
  const {s,w,group}=setup();
  let buck;
  for(let i=0;i<600&&!buck;i++){
    advance(w,1,species);
    buck=group.find(a=>position(a.trip,w.seconds).fold===1);
  }
  assert.ok(buck && buck.trip.site>=2 && !buck.trip.food);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  const before=position(buck.trip,w.seconds);
  flush(buck,w.seconds,3);
  const rising=position(buck.trip,w.seconds+.4);
  assert.ok(rising.fold>0&&rising.fold<1 && !rising.speed);
  assert.ok(Math.abs(before.x-rising.x)<.001);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  const lifting=position(buck.trip,w.seconds+1).speed;
  assert.ok(lifting>0 && lifting<3);
  assert.equal(position(buck.trip,w.seconds+1.45).speed,3);
  buck.trip.rise.from=2;
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("a wary deer checks cover before approaching grain and can abandon the visit",()=>{
  const {s,w,group}=setup();
  const a=group[0], now=w.seconds;
  w.farm.site=2;
  for(const other of group)other.trip={site:2,until:now+50};
  a.trip={site:2,start:now-6,span:15,stop:0,lane:0,wait:11,speed:1,dir:1,
    entry:1.3,exit:1.8,food:"corn",listen:{distance:5,duration:4}};
  const p=position(a.trip,now),portions=w.farm.plots[2].servings;
  assert.ok(p.scanning && p.resting && !p.speed);
  assert.equal(arrived(a.trip),now+13);
  assert.equal(position(a.trip,now+13).x,0);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  disturb(w,75);
  updateFarm(w);
  const exit=position(a.trip,now);
  assert.equal(exit.speed,0);
  assert.ok(position(a.trip,now+.6).speed>2 && position(a.trip,now+.1).x<exit.x);
  assert.ok(Math.hypot(p.x-exit.x,p.z-exit.z)<1e-6);
  assert.equal(w.farm.plots[2].servings,portions);
  assert.equal(a.memory.site,2);
  assert.deepEqual(restore(JSON.stringify(s)),s);
});
