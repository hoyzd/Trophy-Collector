import assert from "node:assert/strict";
import test from "node:test";
import {fresh,restore,settle,hunts,species,regions} from "../src/game.js";
import {catalogue,records} from "../src/records.js";
import {habitat,advance,collect} from "../src/population.js";
import {genetics} from "../src/genetics.js";
test("legacy reports unchanged, missing measurements excluded, records link to finds",()=>{
  const s=fresh();
  settle(s,hunts[0],[["Body"]]);
  const legacy={seed:"0".repeat(32),tier:2,coat:"Natural",size:1,age:5,kg:52,score:91,
    shade:1,length:52,feature:"Horn",curve:1,scale:1,symmetry:1};
  settle(s,hunts[0],[{genes:legacy,distance:14,zones:["Lungs"]}]);
  const saved=restore(JSON.stringify(s));
  assert.deepEqual(saved,s);
  const old=records(catalogue(saved));
  assert.equal(old.harvests,2);
  assert.equal(old.best.get("Best score").entry.key,"c1");
  assert.ok(!old.best.has("Spread"));
  const w=habitat(saved.freeHunt,6,regions[6],"a".repeat(32));
  advance(w,120,species);
  const [left,right]=w.ground;
  collect(w,left);collect(w,right);
  const stats=records(catalogue(saved));
  assert.equal(stats.matches,1);
  assert.equal(stats.best.get("Matching pair").value,left.score+right.score);
  assert.equal(stats.harvests,2);
});
test("malformed impact vectors and invalid trophy data rejected",()=>{
  const s=fresh();
  settle(s,hunts[0],[{genes:genetics(species[0]),distance:12,zones:["Heart"]}]);
  const r=s.reports[0];
  r.impacts=[{direction:[1,null,2]}];
  assert.throws(()=>restore(JSON.stringify(s)));
  delete r.impacts;
  r.genes.metrics.segments=[["bad"]];
  assert.throws(()=>restore(JSON.stringify(s)));
});
