import {confirmAdult} from "./tag-fixture.js";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, restore, regions, species } from "../src/game.js";
import { plan, deploy, harvest } from "../src/free.js";
import { habitat, advance, express } from "../src/population.js";
import { ohio, configure, updateFarm, position, flush } from "../src/farm.js";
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
