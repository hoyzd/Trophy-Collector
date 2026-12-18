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
import {createHash} from "node:crypto";
import {Scene} from "../vendor/three.module.min.js";
import {animal} from "../src/models.js";
import {species} from "../src/game.js";
import {validGenes} from "../src/genetics.js";

test("freeze v2 trophy geometry and measurement fixtures; far LOD retains every point",()=>{
  const ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const hash=createHash("sha256");
  try{
    for(const spec of species){
      for(const [i,life] of [{},{sex:"Female",months:16},{month:6,form:"Cactus"},{month:11,form:"Non-typical"}].entries()){
        const g=genetics(spec,String(i+1).repeat(32),0,i===3,{...life,rack:2});
        assert.ok(validGenes(g),spec.name);
        const a=animal(new Scene(),spec,i===3,g);
        const paths=formation(spec,g);
        hash.update(JSON.stringify([spec.name,g.score,g.metrics,paths],(_,v)=>typeof v==="number"?Math.round(v*1e5):v));
        const counts=()=>a.crownRoot.children.reduce((total,o)=>total+o.geometry.index.count,0);
        const high=counts();
        a.detailLevel(false);
        assert.equal(a.crownRoot.children.length,paths.length);
        if(paths.length)assert.ok(counts()<high);
        a.detailLevel(true);
        assert.equal(counts(),high);
        a.dispose();
      }
    }
  }finally{delete globalThis.document}
  assert.equal(hash.digest("hex"),"01ee837cb0ba2da93306bd613f449f20de6ba70952c44543cb510f645977dc05");
});
