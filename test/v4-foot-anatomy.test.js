import test from "node:test";
import assert from "node:assert/strict";
import {Scene} from "../vendor/three.module.min.js";
import {species} from "../src/game.js";
import {animal} from "../src/models.js";
import {genetics} from "../src/genetics.js";
import {footAnatomy} from "../src/anatomy.js";
test("species retain distinct digit, hoof, paw and nail arrangements",()=>{
 const spec=name=>species.find(s=>s.name===name);
 const shape=(name,front=1)=>footAnatomy(spec(name),front);
 assert.equal(shape("Zebra").lengths.length,1);
 assert.equal(shape("Okapi").lengths.length,2);
 assert.equal(shape("Rhino").lengths.length,3);
 assert.equal(shape("Hippo").lengths.length,4);
 assert.equal(shape("Lion").kind,"paw");
 assert.equal(shape("Lion").lengths.length,4);
 assert.equal(shape("Crocodile").lengths.length,5);
 assert.equal(shape("Crocodile",-1).lengths.length,4);
 assert.equal(shape("Ostrich").lengths.length,2);
 assert.ok(shape("Ostrich").lengths[0]>shape("Ostrich").lengths[1]);
 assert.equal(shape("Elephant").nails,4);
 assert.equal(shape("Elephant",-1).nails,3);
});
test("actual foot meshes use anatomy and distant detail hides only small features",()=>{
 const ctx=new Proxy({},{get:()=>()=>{}});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  for(const spec of species){
   const model=animal(new Scene(),spec,false,genetics(spec,"a".repeat(32)));
   for(const leg of model.legs){
    const p=footAnatomy(spec,leg.front),parts=leg.foot.children;
    assert.equal(parts.filter(x=>x.userData.footPart==="digit").length,p.lengths.length,spec.name);
    assert.equal(parts.filter(x=>x.userData.footPart==="nail").length,p.nails??0,spec.name);
    assert.equal(parts.filter(x=>x.userData.footPart==="claw").length,p.claws??0,spec.name);
   }
   model.detailLevel(false);
   for(const leg of model.legs)for(const m of leg.foot.children)if(m.userData.footPart)
    assert.equal(m.visible,m.userData.footPart==="digit");
   model.detailLevel(true);
   assert.ok(model.legs.every(l=>l.foot.children.every(m=>!m.userData.footPart||m.visible)));
   model.dispose();
  }
 }finally{delete globalThis.document;}
});
