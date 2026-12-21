import test from "node:test";
import assert from "node:assert/strict";
import {genetics,validGenes} from "../src/genetics.js";
import {formation,measure} from "../src/trophy.js";
import {confirmedVariations,inheritVariation} from "../src/v4WildlifeFoundation.js";
import {lifetimeAntlers} from "../src/v4GrowthHistory.js";
import {trophyTraits} from "../src/v4RecordBooks.js";
const seed="0123456789abcdef0123456789abcdef";
const buck={name:"Whitetail",type:"deer",size:1};
const life={sex:"Male",months:72,year:7,month:9,generatorVersion:2,farmRack:2};
const variant=(dna,spec=buck,extra={})=>genetics(spec,seed,0,false,{...life,...extra,mutationVersion:1,variationDNA:dna});
test("inherited double beam is distinct geometry measured on one side",()=>{
 const g=variant("0000ffffffffffff"),parts=formation(buck,g);
 const beams=parts.filter(p=>p.kind==="Beam");
 assert.equal(beams.length,3);
 assert.ok([-1,1].some(side=>beams.filter(p=>p.side===side).length===2));
 assert.deepEqual(measure(parts),g.metrics);assert.ok(validGenes(g));
 assert.equal(g.form,"Non-typical");
 assert.deepEqual(confirmedVariations(["Double main beam"],seed,{identity:seed,parts}),["Double main beam"]);
 assert.ok(trophyTraits({g}).includes("Double main beam"));
 assert.deepEqual(formation(buck,JSON.parse(JSON.stringify(g))),parts);
 assert.equal(formation(buck,variant("0000ffffffffffff",buck,{months:12})).filter(p=>p.kind==="Beam").length,2);
 const doe=variant("0000ffffffffffff",buck,{sex:"Female"});assert.equal(formation(buck,doe).length,0);
});
test("old animals and boss trophies do not acquire new mutations retroactively",()=>{
 const g=genetics(buck,seed,0,false,life),legacy=genetics(buck,seed,0,false,{...life,variationDNA:"0000ffffffffffff"});
 assert.deepEqual(g,legacy);assert.equal(formation(buck,g).filter(p=>p.kind==="Beam").length,2);
 const boss=genetics(buck,seed,0,true,{...life,mutationVersion:1,variationDNA:"0000ffffffffffff"});
 assert.equal(boss.mutationVersion,undefined);
 assert.equal(validGenes({...g,mutationVersion:1}),false);
});
test("frame and permanent structure variants affect physical phenotype without changing stored DNA",()=>{
 const normal=variant("ffffffffffffffff"),large=variant("ffffffff0000ffff");
 assert.ok(large.kg>normal.kg&&large.size>normal.size&&large.frame>normal.frame);
 assert.equal(large.dna,normal.dna);
 const spec={name:"Kudu",type:"twist",size:1.48};
 const a=variant("ffffffffffffffff",spec,{farmRack:undefined}),b=variant("ffffffffffff0000",spec,{farmRack:undefined});
 assert.ok(a.curve!==b.curve);assert.ok(JSON.stringify(formation(spec,a))!==JSON.stringify(formation(spec,b)));
 assert.deepEqual(measure(formation(spec,b)),b.metrics);assert.ok(validGenes(b));
});
test("new inherited mutations preserve same-animal history and two-parent alleles",()=>{
 const g=variant("0000ffffffffffff"),frames=lifetimeAntlers({g,spec:buck,r:{},mode:"Free Hunt"});
 assert.ok(frames.length>1);assert.ok(frames.every(f=>f.genes.seed===seed&&f.genes.variationDNA===g.variationDNA));
 const child=inheritVariation(seed,"0000000000000000","ffffffffffffffff");
 assert.equal(child.length,16);assert.equal(child,inheritVariation(seed,"0000000000000000","ffffffffffffffff"));
});
