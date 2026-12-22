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
import {habitat,advance,express,retire,herdTarget,populationLimit} from "../src/population.js";
import {crossings,crossing,updateFarm} from "../src/farm.js";
import {genome} from "../src/dna.js";

const spec=regions[7][0], cohort=w=>w.regions[7].Whitetail;
const farm=s=>habitat(s.freeHunt,7,regions[7],"f".repeat(32));
test("legacy herd expands once, keeps the old routes and never refills on reload",()=>{
  const s=fresh(), w=farm(s);
  cohort(w).length=6;
  delete w.farm.census;
  const before=structuredClone(cohort(w));
  const migrated=restore(JSON.stringify(s)), current=farm(migrated);
  const group=cohort(current);
  assert.equal(group.length,herdTarget);
  assert.deepEqual(group.slice(0,6),before);
  assert.ok(group.some(a=>a.sex==="Male"&&express(current,spec,a).maturity===1));
  const fawns=group.filter(a=>a.parents.length===2);
  assert.equal(fawns.length,6);
  for(const fawn of fawns){
    const parents=fawn.parents.map(seed=>group.find(a=>a.seed===seed));
    assert.equal(fawn.dna,genome(fawn.seed,...parents.map(a=>a.dna)));
    assert.ok(express(current,spec,fawn).maturity<.2);
  }
  const seed=group[0].seed;
  assert.ok(retire(current,7,spec,seed));
  const reloaded=farm(restore(JSON.stringify(migrated)));
  assert.equal(cohort(reloaded).length,herdTarget-1);
  assert.ok(!cohort(reloaded).some(a=>a.seed===seed));
  const hidden=cohort(reloaded).find(a=>a.trip.until!==undefined);
  hidden.trip.until="bad";
  assert.throws(()=>restore(JSON.stringify({ ...migrated,freeHunt:{...migrated.freeHunt,wildlife:reloaded} })));
});

test("four-plot farms keep their residents and cameras across the second census",()=>{
  const s=fresh(),w=farm(s);
  w.farm.census=1;
  w.farm.plots.length=4;
  cohort(w).length=44;
  for(const a of cohort(w))if(a.trip.site>=4)a.trip={site:3,until:w.seconds+20};
  w.farm.plots[3].camera=true;
  const old=structuredClone(cohort(w));
  const saved=restore(JSON.stringify(s)),expanded=farm(saved);
  assert.deepEqual(cohort(expanded).slice(0,44),old);
  assert.equal(expanded.farm.plots.length,6);
  assert.equal(expanded.farm.plots[3].camera,true);
  expanded.farm.site=5;
  const seed=old[3].seed;
  retire(expanded,7,spec,seed);
  const resumed=farm(restore(JSON.stringify(saved)));
  assert.equal(resumed.farm.site,5);
  assert.equal(cohort(resumed).length,herdTarget-1);
  assert.ok(!cohort(resumed).some(a=>a.seed===seed));
});

test("twenty Ohio years stay bounded with a small visible herd and inherited replacements",()=>{
  const s=fresh(),w=farm(s),seeds=new Set(cohort(w).map(a=>a.seed));
  const group=cohort(w);
  for(let i=0;i<7200;i++){
    advance(w,1,species);
    assert.ok(group.length>=35 && group.length<=populationLimit(7));
    for(let site=0;site<6;site++){
      const visible=group.filter(a=>crossing(a.trip,site,w.seconds));
      assert.ok(visible.length<=crossings);
    }
    if(i%360===0){
      const raw=JSON.stringify(s);
      assert.ok(raw.length<120000);
      assert.deepEqual(restore(raw),s);
    }
  }
  assert.ok(group.some(a=>a.parents.length===2 && !seeds.has(a.seed)));
  group.length=0;
  updateFarm(w);
  assert.equal(group.length,0);
  advance(w,36*30,species);
  assert.ok(group.length>=30);
});

test("individual decisions, linked visits and alarms survive continuous travel",async()=>{
  const {position,flush}=await import("../src/farm.js");
  const {habitats}=await import("../src/landscape.js");
  const s=fresh(),w=farm(s),group=cohort(w);
  const seen=new Set();
  for(let k=0;k<7200;k++){
    advance(w,.5,species);
    const now=w.seconds;
    assert.equal(new Set(group.map(a=>a.seed)).size,group.length);
    for(const {trip:r} of group){
      if(!(r.start<=now))continue;
      const q=position(r,now);
      if(r.decision)seen.add(r.decision);
      if(r.spar && q.resting)seen.add("spar");
      if(r.peer && !r.spar && q.resting)seen.add("social");
      if(q.scanning)seen.add("scan");
      if(q.turn===1)seen.add("turn");
      if(r.openNav)checkOpenPosition(r,q);
      else if(!r.water)assert.ok(habitats[r.site].groves.every(([,d])=>Math.abs(d+q.z)>=3.99));
      if(!r.turn && !r.pause)continue;
      const trip={...r};
      flush({trip},now,3);
      const p=position(trip,now);
      assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<1e-6);
    }
    if(k%120===0)assert.deepEqual(restore(JSON.stringify(s)),s);
  }
  for(const key of ["spar","social","turn","graze","scan","explore"])assert.ok(seen.has(key),key);
});

test("June offspring of a trophy resident use last fall's rack without changing existing deer",()=>{
  const s=fresh(),w=farm(s),group=cohort(w);
  group.length=24;
  w.seconds=16*30;
  for(const a of group){a.sex="Female";a.born=-63;}
  const sire=group[0];
  sire.sex="Male";
  sire.seed=(5344).toString(16).padStart(32,"0");
  sire.dna=genome(sire.seed);
  const before=new Map(group.map(a=>[a.seed,a.dna]));
  advance(w,30,species,new Set(before.keys()));
  const fall=express({...w,seconds:9*30},spec,sire);
  assert.ok(fall.score>=200);
  let changed=0;
  for(const a of group){
    if(before.has(a.seed))assert.equal(a.dna,before.get(a.seed));
    if(a.parents[1]!==sire.seed)continue;
    const dam=before.get(a.parents[0]);
    const ordinary=genome(a.seed,dam,sire.dna);
    assert.equal(a.dna,genome(a.seed,dam,sire.dna,fall.score));
    for(let i=0;i<a.dna.length;i+=4)assert.equal(a.dna.slice(i,i+2),ordinary.slice(i,i+2));
    if(a.dna!==ordinary)changed++;
  }
  assert.ok(changed>0);
  assert.deepEqual(restore(JSON.stringify(s)),s);
});

test("Ohio herds use the flanks, log each crossing once and retain their exact trip on reload",async()=>{
  const {position}=await import("../src/farm.js");
  const s=fresh(),w=farm(s),group=cohort(w);
  const plot=w.farm.plots[0];
  plot.camera=true;
  let peak=0,wide=0;
  for(let i=0;i<300;i++){
    advance(w,1,species);
    const field=group.filter(a=>crossing(a.trip,0,w.seconds));
    peak=Math.max(peak,field.length);
    for(const a of field)wide=Math.max(wide,Math.abs(position(a.trip,w.seconds).x));
    const log=structuredClone(plot.log);
    updateFarm(w);
    assert.deepEqual(plot.log,log);
  }
  assert.ok(peak>=6 && wide>=65);
  assert.deepEqual(restore(JSON.stringify(s)),s);
});

test("farm opening mixes age and sex across plots and keeps young near their dam",async()=>{
  const {position}=await import("../src/farm.js");
  let families=0,mixed=0,distant=0,near=0;
  for(let i=0;i<16;i++){
    const s=fresh(),w=habitat(s.freeHunt,7,regions[7],i.toString(16).padStart(32,"0"));
    const g=cohort(w);
    for(const site of [0,2,4]){
      const visitors=g.filter(a=>crossing(a.trip,site,w.seconds));
      if(new Set(visitors.map(a=>a.sex)).size>1)mixed++;
      for(const a of visitors){
        const q=position(a.trip,w.seconds);
        if(-q.z>275)distant++;
        if(-q.z<100)near++;
        if(!a.parents.length)continue;
        const dam=visitors.find(b=>b.seed===a.parents[0]);
        assert.ok(dam);
        assert.equal(a.trip.dir,dam.trip.dir);
        assert.equal(a.trip.speed,dam.trip.speed);
        assert.ok(Math.abs(q.x-position(dam.trip,w.seconds).x)<1.5);
        families++;
      }
    }
    assert.deepEqual(restore(JSON.stringify(s)),s);
  }
  assert.ok(families>10 && mixed>32 && distant>10 && near>40);
});

test("undisturbed rest and grazing persist across reload, alarms still wake deer",async()=>{
  const {arrived,position,alertDeer}=await import("../src/farm.js");
  const s=fresh(),w=farm(s);
  let rested=false,grazed=false;
  for(let i=0;i<480&&!(rested&&grazed);i++){
    advance(w,1,species,new Set(),undefined,1/30);
    for(const a of cohort(w)){
      const r=a.trip;
      if(!r.rest && r.decision!=="graze" || r.wait<32 || !position(r,w.seconds).resting)continue;
      const stored=restore(JSON.stringify(s)).freeHunt.wildlife.regions[7].Whitetail.find(b=>b.seed===a.seed).trip;
      const mid=arrived(r)+18;
      assert.ok(position(stored,mid).resting);
      if(r.rest){
        assert.equal(position(stored,mid).fold,1);
        alertDeer(stored,mid,2);
        assert.equal(position(stored,mid+1).fold,0);
        rested=true;
      }else grazed=true;
    }
  }
  assert.ok(rested&&grazed);
});
