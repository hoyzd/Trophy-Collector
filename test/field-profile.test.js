import test from "node:test";
import assert from "node:assert/strict";
import {deer} from "../src/reserve.js";
import {genetics} from "../src/genetics.js";
import {formation} from "../src/trophy.js";
import {fieldPhenotype,capturePhenotype} from "../src/v4Phenotype.js";
import {fieldReadout,fieldReader} from "../src/fieldProfile.js";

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

test("reader retains a fully identified profile until another identification or clear",()=>{
  const previous=globalThis.document;
  globalThis.document={createElement:tag=>({tag,textContent:"",append(){}})};
  try{
    const node={children:[],classList:{add(){},remove(){}},setAttribute(){},
      removeAttribute(){},replaceChildren(...children){this.children=children}};
    const reader=fieldReader(node,true);

    const a={spec:whitetail,genes:grow(1245,{months:50})},b={spec:whitetail,genes:grow(20132)};
    const id=actor=>actor.genes.seed.slice(0,8);
    const has=s=>node.children.some(n=>n.textContent.includes(s));
    // Distinct seed prefixes make replacement observable in the readout.
    a.genes.seed="a"+a.genes.seed.slice(1);b.genes.seed="b"+b.genes.seed.slice(1);
    for(let i=0;i<=10;i++)reader.read(a,1+i*.2,{...view,ageMonths:50});
    assert.ok(has("4 yr 2 mo")&&has(id(a)));
    assert.equal(reader.lost(100),true);
    assert.ok(has("Last seen")&&has(id(a)));
    reader.read(b,100.1,{...view,ageMonths:72});
    assert.ok(has(id(a)));
    for(let i=1;i<=10;i++)reader.read(b,100.1+i*.2,{...view,ageMonths:72});
    assert.ok(has(id(b))&&has("6 yr"));
    node.onclick();
    for(let i=0;i<=10;i++)reader.read(a,103+i*.2,{...view,ageMonths:50});
    assert.ok(has("Pinned")&&has(id(b)));
    node.onclick();
    assert.ok(has("Last seen"));
    reader.clear();
    assert.equal(reader.lost(200),false);
    assert.equal(node.children.length,0);

    const ohio=fieldReader(node,true,true);
    for(let i=0;i<=10;i++)ohio.read(a,1+i*.2,{...view,ageMonths:50});
    assert.ok(has(" yr")&&!has("4 yr 2 mo"));
    assert.equal(ohio.lost(10.99),true);
    assert.equal(ohio.lost(11.01),false);
    for(let i=0;i<=10;i++)ohio.read(b,12+i*.2,view);
    node.onclick();
    assert.equal(ohio.lost(24),true);
    assert.ok(has("Pinned")&&has(id(b)));
    node.onclick();
    assert.equal(ohio.lost(24.1),false);
  }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
