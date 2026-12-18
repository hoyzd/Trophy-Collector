import test from "node:test";
import assert from "node:assert/strict";
import { fauna, fresh, settle, restore, hunts } from "../src/game.js";
import { describe, displaySighting, genetics, inspect, tierAt, validGenes } from "../src/genetics.js";

test("species traits and inspections reproduce from seed",()=>{
  for(const spec of fauna) {
    const g=genetics(spec);
    assert.ok(validGenes(g));
    assert.deepEqual(genetics(spec,g.seed),g);
    assert.equal(g.coat,genetics(spec,g.seed,1).coat);
    assert.equal(Boolean(g.mane),spec.name==="Lion");
    assert.equal(Boolean(g.length),spec.horn || ["pig","hippo","elephant"].includes(spec.type));
    assert.doesNotMatch(inspect(spec,g,300,false),/lbs/);
    assert.match(inspect(spec,g,300,true),/lbs/);
  }
});
test("shot reports survive reload with genetic details",()=>{
  const s=fresh(), genes=genetics(fauna[0]);
  settle(s,hunts[0],[{genes,distance:13,zones:["Lungs"]}]);
  assert.deepEqual(restore(JSON.stringify(s)).reports[0].genes,genes);
  genes.coat="<img>";
  assert.throws(()=>restore(JSON.stringify(s)));
});
test("exceptional odds boundaries and independent pigment",()=>{
  assert.equal(tierAt(.000499),4);
  assert.equal(tierAt(.0005),3);
  assert.equal(tierAt(.09999,1),4);
  assert.equal(tierAt(.10,1),3);
  for(let i=0;i<1000;i++) assert.equal(genetics(fauna[0],String(i)).coat,genetics(fauna[0],String(i),1).coat);
});

test("every African species builds finite seeded geometry",async()=>{
  const {animal}=await import("../src/models.js");
  const {Scene}=await import("../vendor/three.module.min.js");
  // Geometry only. Actual browser texture rendering is exercised by Playwright.
  const ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try {
    for (const spec of fauna) {
      const g=genetics(spec);
      const a=animal(new Scene(),spec,false,g);
      a.root.updateMatrixWorld(true);
      a.root.traverse(o=>{
        assert.ok(o.matrixWorld.elements.every(Number.isFinite),spec.name);
        if(o.geometry) assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),spec.name);
      });
    }
  } finally {
    delete globalThis.document;
  }
});

test("imperial display preserves metric trophy data and old field notes",()=>{
  const genes={kg:100,length:73.3,feature:"Antler",score:133,age:6,tier:2,coat:"Natural"};
  const before=JSON.stringify(genes);
  assert.match(describe(genes),/133 pts .*220.5 lbs .*Antler 28.9 in/);
  assert.equal(displaySighting("~100 kg · ~60 cm · 18 m"),"~220.5 lbs · ~23.6 in · 18 m");
  assert.equal(JSON.stringify(genes),before);
});
