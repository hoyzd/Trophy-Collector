import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions} from "../src/game.js";
import {plan,deploy} from "../src/free.js";
import {fieldSupplies} from "../src/supplies.js";
import {purchase} from "../src/inventory.js";
import {habitat} from "../src/population.js";
import {configure,flush,position,portions,provision,resources,updateFarm} from "../src/farm.js";

test("pre-optics stock migrates without granting gear, and compatible loadouts debit once",()=>{
  const old=fresh();
  for(const a of [old,old.freeHunt]){
    for(const key of ["scope1","scope2","tripod1"])delete a.stock[key];
    a.credits=7000; a.stock.range2=1;
  }
  const s=restore(JSON.stringify(old)),a=s.freeHunt;
  const item=id=>fieldSupplies.find(i=>i.id===id);
  assert.equal(a.stock.scope2,0);
  assert.equal(purchase(a,item("tripod1")),false);
  a.xp=1200;
  const kit=["scope2","tripod1","lure2","corn1"];
  for(const id of [...kit,"scope1"])assert.ok(purchase(a,item(id)));
  assert.equal(plan(s,0,["scope1"],0),undefined);
  assert.equal(plan(s,"ohio",["scope1","scope2"],0),undefined);
  const h=plan(s,"ohio",kit,0),w=habitat(a,7,regions[7],"c".repeat(32));
  assert.ok(deploy(a,h));
  assert.equal(deploy(a,h),false);
  provision(w,h.kit);
  const p=w.farm.plots[0];
  assert.equal(p.scentUntil,w.seconds+240);
  assert.equal(p.servings,3);
  assert.equal(a.stock.lure2+a.stock.corn1,0);
  assert.equal(a.stock.scope2+a.stock.tripod1,2);
  assert.equal(s.credits,7000);
  assert.deepEqual(restore(JSON.stringify(s)),s);
});

test("a visit consumes one ration at the physical source, even off camera",()=>{
  const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"d".repeat(32));
  const p=w.farm.plots[2], a=w.regions[7].Whitetail[2];
  const q=position(a.trip,w.seconds);
  assert.equal(a.trip.food,"corn");
  assert.ok(q.resting && a.trip.ate);
  assert.deepEqual([Math.round((q.x+a.trip.dir*.69)*100)/100,q.z],resources(2).corn);
  assert.equal(p.servings,2);
  updateFarm(w);configure(w,2,"corn");configure(w,2,"corn");updateFarm(w);
  assert.equal(p.servings,2);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  configure(w,2,"feeder");
  Object.assign(a.trip,{food:"feeder",ate:undefined});
  updateFarm(w);
  assert.equal(portions(p,"feeder",w.seconds+27),0);
  assert.equal(portions(p,"feeder",w.seconds+28),1);
  flush(a,w.seconds,3);
  assert.ok(!position(a.trip,w.seconds).resting);
  p.servings=-1;
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("Ohio scope tiers persist without affecting older account wealth or loadouts",()=>{
  const s=fresh(),a=s.freeHunt;
  a.xp=4000;
  a.credits=50000;
  a.stock.scope2=1;
  for(const key of ["scope3","scope4","scope5"])delete a.stock[key];
  const updated=restore(JSON.stringify(s)),wallet=updated.freeHunt;
  assert.equal(wallet.credits,a.credits);
  assert.equal(wallet.stock.scope2,1);
  const scopes=fieldSupplies.filter(i=>i.slot==="scope");
  assert.deepEqual(scopes.map(i=>[i.powers[0],i.powers.at(-1)]),[[3,9],[4,12],[12,16],[18,24],[28,36]]);
  for(const i of scopes){
    if(i.tier!==2)assert.ok(purchase(wallet,i));
    assert.ok(!purchase(wallet,i));
    assert.ok(plan(updated,"ohio",[i.id],0));
    assert.ok(!plan(updated,"reserve",[i.id],0));
    wallet.mounts={0:i.id};
    assert.deepEqual(restore(JSON.stringify(updated)),updated);
  }
  wallet.mounts={0:"range1"};
  assert.throws(()=>restore(JSON.stringify(updated)));
});
