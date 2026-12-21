import test from "node:test";
import assert from "node:assert/strict";
import {geometryFirstGenes} from "../src/v4GeometryGenetics.js";
import {validGenes} from "../src/genetics.js";
import {formation,measure} from "../src/trophy.js";
const species=[
 ["Elephant","elephant",3],["Hippo","hippo",2],["Warthog","pig",.8],["Bushpig","pig",.8],
 ["Kudu","twist",1.2],["Buffalo","bull",1.5],["Rhino","rhino",2],["Giraffe","tall",2.5],
 ["Oryx","spear",1.2],["Impala","lyre",.8]
].map(([name,type,size])=>({name,type,size}));
const seed="0123456789abcdef0123456789abcdef",dna="8080".repeat(23);
const life={dna,months:72,sex:"Male",month:9,permanentMorph:1};
const arc=p=>p.slice(1).reduce((n,v,i)=>n+Math.hypot(...v.map((x,k)=>x-p[i][k])),0);
const shape=p=>p.path.map(v=>v.map((x,k)=>(x-p.path[0][k])/arc(p.path)));
test("candidate permanent structures are deterministic, measurable and leave legacy sockets and generation unchanged",()=>{
 for(const spec of species){
  const baseline=geometryFirstGenes(spec,seed,{...life,permanentMorph:undefined}).genes;
  const a=geometryFirstGenes(spec,seed,life).genes,b=geometryFirstGenes(spec,seed,life).genes;
  assert.equal(baseline.permanentMorph,undefined);
  assert.equal(a.permanentMorph,1);
  assert.deepEqual(a,b);
  assert.ok(validGenes(a));
  const parts=formation(spec,a),old=formation(spec,baseline);
  assert.deepEqual(measure(parts),a.metrics);
  assert.equal(parts.length,old.length);
  for(let i=0;i<parts.length;i++){
   assert.deepEqual(parts[i].path[0],old[i].path[0]);
   assert.notDeepEqual(shape(parts[i]),shape(old[i]));
  }
  if(spec.name==="Rhino")assert.ok(parts.every(p=>p.path.every(v=>v[2]===0)));
 }
});
test("inherited fork locus varies normalized tusk and horn shape, not just length",()=>{
 for(const spec of species){
  const a=geometryFirstGenes(spec,seed,life).genes;
  const altered=dna.slice(0,48)+"ffff"+dna.slice(52);
  const b=geometryFirstGenes(spec,seed,{...life,dna:altered}).genes;
  assert.notDeepEqual(shape(formation(spec,a)[0]),shape(formation(spec,b)[0]));
 }
});
test("permanent wear shortens actual paths and survives changing calendar year",()=>{
 const spec=species[0];let found=0;
 for(let i=0;i<200;i++){
  const id=i.toString(16).padStart(32,"0");
  const a=geometryFirstGenes(spec,id,{...life,months:360,year:3}).genes;
  const b=geometryFirstGenes(spec,id,{...life,months:360,year:4}).genes;
  const old=geometryFirstGenes(spec,id,{...life,months:360,year:3,permanentMorph:undefined}).genes;
  const parts=formation(spec,a),original=formation(spec,old);
  assert.deepEqual(parts,formation(spec,b));
  for(let j=0;j<parts.length;j++)if(parts[j].broken){
   found++;assert.ok(arc(parts[j].path)<arc(original[j].path));assert.equal(parts[j].tip,.55);
  }
 }
 assert.ok(found>0);
});
test("invalid revision rejected and deer and unhorned females never receive marker",()=>{
 assert.equal(geometryFirstGenes(species[0],seed,{...life,permanentMorph:2}),null);
 const g=geometryFirstGenes(species[0],seed,life).genes;
 assert.equal(validGenes({...g,permanentMorph:2}),false);
 const deer={name:"Whitetail",type:"deer",size:1};
 assert.equal(geometryFirstGenes(deer,seed,life).genes.permanentMorph,undefined);
 assert.equal(geometryFirstGenes(species.at(-1),seed,{...life,sex:"Female"}).genes.permanentMorph,undefined);
});
