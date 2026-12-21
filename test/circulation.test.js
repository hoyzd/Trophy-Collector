import {test} from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {habitat,advance,retire} from "../src/population.js";
import {ownedSites} from "../src/v4PropertyManagement.js";
import {crossing,position,disturb,flush,crossings,locations} from "../src/farm.js";

// Rotate a single player between the farm's observation points at each
// month boundary. Measure the wait after rest, including incomplete waits.
function simulate(key){
  let state=fresh();
  const enter=()=>habitat(state.freeHunt,7,regions[7],key.repeat(32));
  let w=enter(),min=Infinity,max=0,longest=0,pairs=0,visits=0,local=0;
  const retired=new Set(),sites=new Map(),waits=[];
  const bySite=locations.slice(0,ownedSites(w.farm)).map(()=>0);
  for(let i=0;i<14400;i++){
    if(i%120===0){
      state=restore(JSON.stringify(state));
      w=enter();
      w.farm.site=(i/120)%ownedSites(w.farm);
    }
    const herd=w.regions[7].Whitetail;
    const visible=herd.filter(a=>crossing(a.trip,w.farm.site,w.seconds));
    if(i%720===50 && visible.length){
      const seed=visible[0].seed;
      retired.add(seed);
      assert.ok(retire(w,7,regions[7][0],seed));
      disturb(w,58);
      for(const b of visible.slice(1))flush(b,w.seconds,3);
    }
    const sleeping=new Map();
    for(const a of herd)if(a.trip.until!==undefined)sleeping.set(a.seed,a.trip);
    advance(w,.25,species,new Set(visible.map(a=>a.seed)));
    const counts=locations.slice(0,ownedSites(w.farm)).map(()=>0);
    for(const a of herd){
      assert.ok(!retired.has(a.seed));
      const r=a.trip;
      if(r.until!==undefined){
        longest=Math.max(longest,w.seconds-r.until);
        continue;
      }
      if(sleeping.has(a.seed)){
        const old=sleeping.get(a.seed);
        waits.push(w.seconds-old.until);
        if(old.site===r.site)local++;
        if(r.peer)pairs++;
        visits++;
        bySite[r.site]++;
      }
      if(r.start>w.seconds)continue;
      assert.ok(++counts[r.site]<=crossings);
      sites.set(a.seed,(sites.get(a.seed)??0)|(1<<r.site));
      const q=position(r,w.seconds);
      assert.ok(Number.isFinite(q.x+q.z));
    }
    min=Math.min(min,herd.length);
    max=Math.max(max,herd.length);
  }
  waits.sort((a,b)=>a-b);
  const multiple=[...sites.values()].filter(mask=>mask&(mask-1)).length;
  return {key,min,max,removed:retired.size,unique:sites.size,multiple,visits,pairs,local,bySite,
    median:Math.round(waits[Math.floor(.5*visits)]),p95:Math.round(waits[Math.floor(.95*visits)]),longest:Math.round(longest)};
}

for(const key of process.env.OHIO_SEEDS??"7"){
  test("occupied Ohio habitats share crossings without starving residents, seed "+key,()=>{
    const m=simulate(key);
    console.log(JSON.stringify(m));
    assert.ok(m.min>=60 && m.max<=88);
    assert.ok(m.removed>=15 && m.multiple>=100 && m.pairs>0);
    assert.ok(m.local>m.visits/2 && m.bySite.every(n=>n>=100));
    assert.ok(m.median<120 && m.p95<150 && m.longest<180);
  });
}

test("trotting deer ease into every pause, retain senses and transition to actual flight",async()=>{
  const {arrived,fleeing,flush}=await import("../src/farm.js");
  const trip={site:4,travel:true,span:47,stop:2,speed:1.6,wait:10,dir:1,lane:.58,
    entry:2,exit:-2,start:0,listen:{distance:6,duration:4},pause:{distance:9,duration:3}};
  assert.equal(fleeing(trip),false);
  const arrival=arrived(trip);
  const checks=[[6/1.6,4,-41],[arrival,10,2],[arrival+10+9/1.6,3,11]];
  for(const [stop,wait,x] of checks){
    for(const t of [stop-.01,stop+.05,stop+wait-.05,stop+wait+.01]){
      const q=position(trip,t);
      assert.ok(Math.abs(q.x-x)<.001 && q.speed<.03);
      assert.equal(q.resting,t>stop && t<stop+wait);
      const copy=structuredClone(trip);
      flush({trip:copy},t,3.2);
      assert.ok(fleeing(copy) && !copy.travel);
      const after=position(copy,t);
      assert.ok(Math.hypot(after.x-q.x,after.z-q.z)<1e-6);
    }
  }
  const legacy={...trip,speed:.85};
  delete legacy.travel;
  assert.equal(position(legacy,1).x,-47+.85);
  assert.ok(fleeing({...legacy,speed:2.2}));
});
