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
      if(!r.water)assert.ok(habitats[r.site].groves.every(([,d])=>Math.abs(d+q.z)>=3.99));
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
