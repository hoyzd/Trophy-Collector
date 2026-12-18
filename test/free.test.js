import test from "node:test";
import assert from "node:assert/strict";
import { fresh, restore, fauna } from "../src/game.js";
import { plan, deploy, effectiveness, harvest, localSpecies, waitTime } from "../src/free.js";
import { fieldSupplies } from "../src/supplies.js";
import { genetics } from "../src/genetics.js";
import { purchase } from "../src/inventory.js";

test("regional and weapon gates, one item per slot, single deployment debit",()=>{
  const s=fresh(), a=s.freeHunt;
  assert.equal(plan(s,6,[],0),undefined);
  assert.equal(plan(s,0,[],1),undefined);
  assert.equal(plan(s,0,["blind1"],0),undefined);
  s.credits=a.credits=10000;
  for(const id of ["blind1","stand1","corn1","Lion1"]) {
    const item=fieldSupplies.find(i=>i.id===id);
    assert.equal(purchase(s,item),false);
    assert.ok(purchase(a,item));
  }
  assert.equal(plan(s,0,["stand1"],0),undefined);
  assert.equal(plan(s,1,["stand1","blind1"],0),undefined);
  const h=plan(s,0,["blind1","corn1","Lion1"],0);
  assert.equal(a.stock.corn1,1);
  assert.ok(deploy(a,h));
  assert.equal(deploy(a,h),false);
  assert.equal(a.stock.blind1,1);
  assert.equal(a.stock.corn1,0);
  assert.equal(effectiveness(h.kit,0,fauna[2]),.55/6);
  assert.equal(effectiveness(h.kit,0,fauna[4]),1.1/6);
  assert.equal(effectiveness(h.kit,0,fauna[0]),1.1/6);
});
test("full preparation and camera limits",()=>{
  const kit=fieldSupplies.filter(i=>["stand2","brush2","Impala2","corn2","neutral2","lure2","camera2"].includes(i.id));
  assert.equal(effectiveness(kit,1,fauna[0]),1);
  assert.ok(effectiveness(kit,0,fauna[0])<1);
  assert.ok(effectiveness(kit,1,fauna[9])<1);
  for(let i=0;i<100;i++) assert.ok(waitTime({kit})>=10);
});
test("unfunded profile can harvest in every region, without duplicate rewards",()=>{
  for(let c=0;c<6;c++){
    const s=fresh(), h=plan(s,c,[],0);
    assert.ok(deploy(s.freeHunt,h));
    for(const spec of localSpecies(c)){
      const a={spec,genes:genetics(spec),zones:["Lungs"]};
      assert.ok(harvest(s.freeHunt,h,a,13).reward>0);
      assert.equal(harvest(s.freeHunt,h,a,13),undefined);
      assert.equal(harvest(s,h,a,13),undefined);
    }
    assert.equal(s.credits,0);
    assert.deepEqual(restore(JSON.stringify(s)),s);
  }
});
