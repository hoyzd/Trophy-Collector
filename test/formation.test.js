import assert from "node:assert/strict";
import test from "node:test";
import {fauna} from "../src/game.js";
import {deer} from "../src/reserve.js";
import {genetics} from "../src/genetics.js";
import {formation,measure} from "../src/trophy.js";
test("v2 measured paths replay exactly after JSON roundtrip",()=>{
  for(const spec of [...fauna,...deer])for(let i=0;i<30;i++){
    const g=genetics(spec,String(i),0,i===0);
    const paths=formation(spec,g);
    assert.deepEqual(paths,formation(spec,JSON.parse(JSON.stringify(g))));
    if(paths.length){
      assert.deepEqual(g.metrics,measure(paths));
      assert.ok(paths.every(p=>p.path.flat().every(Number.isFinite)));
    }
    assert.ok(g.score>0 && g.score<600);
  }
});
test("sex, maturity, condition, regrowth and permanent trophies",()=>{
  for(const s of deer){
    const at=life=>genetics(s,"test",0,false,life);
    const prime=at({months:96}),young=at({months:16});
    assert.ok(prime.score>young.score && prime.length>young.length);
    assert.equal(at({month:s.name==="Moose"?0:2}).stage,"Shed");
    assert.equal(at({sex:"Female"}).length,undefined);
    assert.ok(at({month:5}).length<prime.length);
    assert.ok(at({nutrition:.5,health:.4}).length<prime.length);
    assert.equal(prime.dna,at({year:10}).dna);
    assert.notEqual(prime.development,at({year:10}).development);
  }
  for(const s of [fauna[5],fauna[15]])assert.equal(genetics(s,"x",0,false,{month:2}).stage,"Permanent");
});
