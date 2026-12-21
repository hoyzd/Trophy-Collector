import test from "node:test";
import assert from "node:assert/strict";
import {deer} from "../src/reserve.js";
import {genetics} from "../src/genetics.js";
import {formation} from "../src/trophy.js";
import {fieldPhenotype,capturePhenotype} from "../src/v4Phenotype.js";
import {fieldReadout} from "../src/fieldProfile.js";

const whitetail=deer[0];
const grow=(i,life={})=>genetics(whitetail,i.toString(16).padStart(32,"0"),0,false,
  {months:72,farmRack:1,...life});
const view={power:12,seconds:6,distanceM:78,broadside:1,advanced:true};
test("measured physical profiles preserve splits, drops and extreme racks without changing DNA",()=>{
  for(const i of [1245,20132,158877,36550]){
    const g=grow(i),before=JSON.stringify(g);
    const parts=formation(whitetail,g);
    const capture=capturePhenotype(whitetail,g,{bodyVersion:"buck-1",parts});
    assert.deepEqual(capture.metrics,g.metrics);
    const phenotype=fieldPhenotype(whitetail,g,"buck-1");
    assert.equal(phenotype.rackInches,g.score);
    const data=fieldReadout(phenotype,view);
    const rows=Object.fromEntries(data.rows);
    assert.ok(!data.facts.includes("undefined"));
    assert.equal(rows.Age,g.age+" yr");
    assert.equal(Object.fromEntries(fieldReadout(phenotype,{...view,ageMonths:74}).rows).Age,"6 yr 2 mo");
    for(const [key,n] of Object.entries({Weight:g.kg/.45359237,Rack:g.score,Spread:g.metrics.spread/2.54,Points:g.metrics.points})){
      const [low,high]=rows[key].split("–").map(parseFloat);
      assert.ok(low<high&&low<=n&&high>=n,key+" "+rows[key]+" vs "+n);
    }
    assert.equal(JSON.stringify(g),before);
    assert.deepEqual(fieldReadout(fieldPhenotype(whitetail,JSON.parse(before)),view),data);
  }
});
test("limited observation withholds detail and old game scores are not dimensions",()=>{
  const animal=fieldPhenotype(whitetail,grow(42));
  assert.equal(fieldReadout(animal,{...view,seconds:.4}),null);
  for(const patch of [{seconds:.8},{power:2,distanceM:150},{power:8,distanceM:170,sky:{hour:6,weather:"Mist"},broadside:0}]){
    assert.equal(fieldReadout(animal,{...view,...patch}).rows.length,0);
  }
  for(const life of [{month:1},{sex:"Female"},{months:5},{farmRack:undefined}]){
    const p=fieldPhenotype(whitetail,grow(12,life));
    const fields=Object.fromEntries(fieldReadout(p,view).rows);
    assert.equal(fields.Rack,undefined);
    if(!p.metrics)assert.equal(fields.Points,undefined);
  }
  assert.equal(fieldPhenotype(whitetail,{seed:"v1"}),null);
});
