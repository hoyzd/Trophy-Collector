import test from "node:test";
import assert from "node:assert/strict";
import {inheritedAxes,wildlifeFamily,inheritVariation,founderVariation,variationIntent,confirmedVariations,personality,bloodlineEvidence,growthFrames,stepGrowth} from "../src/v4WildlifeFoundation.js";
const id=n=>n.toString(16).padStart(32,"0");
const dna="80".repeat(46);
const locus=(s,i,v)=>s.slice(0,i*4)+v+s.slice(i*4+4);
test("body and crown use separate inherited axes",()=>{
 const a=inheritedAxes(dna),big=inheritedAxes(locus(dna,0,"ffff")),rack=inheritedAxes(locus(dna,22,"ffff"));
 assert.ok(big.body>a.body);assert.equal(big.crown,a.crown);assert.ok(rack.crown>a.crown);assert.equal(rack.body,a.body);
 assert.equal(inheritedAxes("broken"),null);
});
test("species family selects anatomy and sex-specific growth",()=>{
 assert.equal(wildlifeFamily({name:"Whitetail",type:"deer"},[90,12,54]).growth,"annual");
 assert.equal(wildlifeFamily({name:"Whitetail",type:"deer"},[90,12,54],"Female").structure,null);
 assert.equal(wildlifeFamily({name:"Elephant",type:"elephant"},[5100,60,165]).structure,"Tusk");
 assert.equal(wildlifeFamily({name:"Giraffe",type:"tall"},[1150,23,18]).structure,"Ossicone");
 assert.equal(wildlifeFamily({name:"Lion",type:"mane"},[190,14]).mane,true);
});
test("supplemental genome is deterministic and inherits maternal and paternal alleles",()=>{
 const m="1020304050607080",f="90a0b0c0d0e0f000",out=inheritVariation(id(4),m,f);
 assert.equal(out,inheritVariation(id(4),m,f));assert.equal(out.length,16);
 for(let i=0;i<4;i++){assert.ok([m.slice(i*4,i*4+2),m.slice(i*4+2,i*4+4)].includes(out.slice(i*4,i*4+2)));assert.ok([f.slice(i*4,i*4+2),f.slice(i*4+2,i*4+4)].includes(out.slice(i*4+2,i*4+4)));}
 assert.equal(inheritVariation(id(4),undefined,f),null);assert.equal(founderVariation(id(4)),founderVariation(id(4)));
});
test("rare trait intent must be anatomy appropriate and visibly confirmed",()=>{
 const family=wildlifeFamily({name:"Whitetail",type:"deer"},[90,12,54]),intent=variationIntent("0".repeat(16),family);
 assert.deepEqual(intent,["Double main beam","Unusual facial marking","Exceptional body frame"]);
 const p={side:1,kind:"Beam",path:[[0,0,0],[0,1,0]]};
 assert.deepEqual(confirmedVariations(intent,id(1),{identity:id(1),parts:[p,p]}),[]);
 assert.deepEqual(confirmedVariations(intent,id(1),{identity:id(1),parts:[p,{...p,path:[[0,0,0],[1,1,0]]}],confirmedMarks:["Unusual facial marking"]}),["Double main beam","Unusual facial marking"]);
 assert.deepEqual(confirmedVariations(intent,id(1),{identity:id(2),parts:[p]}),[]);
});
test("stable individual personalities remain within bounds",()=>{
 const a=personality(id(1),dna);assert.deepEqual(a,personality(id(1),dna));assert.ok(JSON.stringify(a)!==JSON.stringify(personality(id(2),dna)));assert.ok(Object.values(a).every(x=>x>=0&&x<=1));
});
test("bloodline evidence uses two actual older matching parents",()=>{
 const m={seed:id(1),species:"Whitetail",sex:"Female",born:-48,dna},f={...m,seed:id(2),sex:"Male"},c={...m,seed:id(3),born:4,parents:[m.seed,f.seed]};
 assert.equal(bloodlineEvidence(c,m,f).identity,c.seed);assert.equal(bloodlineEvidence(c,m,{...f,born:5}),null);assert.equal(bloodlineEvidence(c,m,{...f,seed:id(5)}),null);
});
test("age navigation keeps same identity, immutable captured frames and no future or invented years",()=>{
 const frame=(n,age,season,source="captured")=>({identity:id(n),ageMonths:age,season,source,bodyVersion:"test",parts:[{side:1,kind:"Beam",radius:1,path:[[0,0,0],[0,age,0]]}]});
 const final=frame(1,72,6),older=frame(1,36,3),rows=growthFrames(final,[older,frame(2,24,2),frame(1,84,7),frame(1,48,4,"reconstructed")]);
 assert.equal(rows.length,2);assert.equal(rows[1].source,"recovered");assert.equal(stepGrowth(rows,1,-1).frame.ageMonths,36);assert.equal(stepGrowth(rows,0,-1).canBack,false);assert.equal(stepGrowth(rows,1,1).canForward,false);rows[0].parts[0].path[0][0]=99;assert.equal(older.parts[0].path[0][0],0);
});
