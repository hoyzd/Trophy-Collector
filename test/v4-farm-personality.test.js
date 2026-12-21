import test from "node:test";
import assert from "node:assert/strict";
import {genome,decode} from "../src/dna.js";
import {farmPersonality,perception,bed} from "../src/farm.js";
const seed="0123456789abcdef0123456789abcdef",dna=genome(seed);
const a=()=>({seed,dna,generatorVersion:2,born:0,home:0,trip:{site:0,span:32}});
test("Ohio personality is stable across reload and never alters resident DNA",()=>{
 const deer=a(),before=JSON.stringify(deer),p=farmPersonality(deer);
 assert.ok(p);assert.equal(farmPersonality(deer),p);
 assert.deepEqual(farmPersonality(JSON.parse(before)),p);
 assert.equal(JSON.stringify(deer),before);assert.equal(farmPersonality({...deer,generatorVersion:undefined}),null);
 assert.ok(Object.isFrozen(p));
});
test("personal caution changes the actual Ohio perception calculation",()=>{
 const deer=a(),p=farmPersonality(deer),sky={wind:0,weather:"Clear",life:1800},plot={};
 const d=10,now=1800;
 const result=perception(deer,plot,sky,0,-d,now,true);
 const expected=(.8+.28*p.caution+.12)*(1.4-d/60);
 assert.ok(Math.abs(result.scent-expected)<1e-12);
 const legacy=perception({...deer,generatorVersion:undefined},plot,sky,0,-d,now,true);
 assert.ok(Math.abs(legacy.scent-(.8+.28*decode(dna).temper+.12)*(1.4-d/60))<1e-12);
});
test("rest duration is reproducible and respects save bounds",()=>{
 const x=a(),y=a(),legacy={...a(),generatorVersion:undefined};
 bed(x,1800);bed(y,1800);bed(legacy,1800);
 assert.deepEqual(x.trip,y.trip);assert.ok(x.trip.until>1800&&x.trip.until<=1959);
 assert.equal(x.trip.site,0);assert.equal(Object.keys(x.trip).length,2);
 const expected=Math.min(159,(legacy.trip.until-1800)*(.9+.2*farmPersonality(x).persistence));
 assert.ok(Math.abs(x.trip.until-1800-expected)<1e-10);
});
