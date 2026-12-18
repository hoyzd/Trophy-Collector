import { genetics, value } from "../src/genetics.js";
import test from "node:test";
import assert from "node:assert/strict";
import { fresh, restore, settle, hunts } from "../src/game.js";
import { access, canPlay } from "../src/progression.js";
import { supplies, purchase, reloadTime } from "../src/inventory.js";

test("v1 migration preserves every field throughout Africa", () => {
  const state = fresh();
  state.gear[3] = [2,1,3,1];
  state.gun = 3;
  state.sensitivity = 0.6;
  for (let next = 0; next <= 66; next++) {
    const legacy = { ...state, version: 1 };
    delete legacy.stock;
    assert.deepEqual(restore(JSON.stringify(legacy)), state);
    const h = hunts[next];
    if (h) settle(state,h,Array(h.count).fill(h.minimum ? {zones:["Lungs"], genes:genetics(h.animal,undefined,0,true),distance:10} : ["Lungs"]));
  }
});

test("continent and mission boundaries", () => {
  for (let n = 0; n <= 132; n++) {
    assert.equal(access(n,0).free, true);
    assert.equal(access(n,1).campaign, n >= 66);
    assert.equal(access(n,1).free, n === 132);
    for (let i = 0; i <= 132; i++)
      assert.equal(canPlay(n,i,132), i <= n && i < 132);
    assert.equal(canPlay(n,66,hunts.length), false);
  }
});

test("purchases, ownership, consumption and stock validation", () => {
  let s = fresh();
  const [belt,clip] = supplies;
  assert.equal(purchase(s,clip),false);
  s.credits = 1000;
  assert.equal(purchase(s,belt),false);
  s.xp = 100;
  assert.ok(purchase(s,belt));
  assert.equal(purchase(s,belt),false);
  assert.ok(purchase(s,clip));
  assert.equal(s.credits,515);
  let snapshot;
  assert.equal(reloadTime(s,()=> snapshot = JSON.stringify(s)),1.42*.8*.5);
  s = restore(snapshot);
  assert.equal(reloadTime(s,assert.fail),1.42*.8);
  assert.equal(s.stock.belt,1); assert.equal(s.stock.clip,0);
  for (const bad of [-1,1.5,100,null]) {
    s.stock.clip = bad;
    assert.throws(()=>restore(JSON.stringify(s)));
  }
});

import { buy } from "../src/game.js";

test("campaign replay and purchases cannot fund or equip Free Hunt", () => {
  const legacy = fresh();
  delete legacy.freeHunt;
  legacy.credits = 10000;
  legacy.xp = 500;
  assert.ok(buy(legacy, 1));
  assert.ok(purchase(legacy, supplies[0]));
  const campaign = restore(JSON.stringify(legacy));
  for (let i = 0; i < 10; i++)
    assert.ok(settle(campaign, hunts[0], Array(hunts[0].count).fill(["Heart"])));
  assert.equal(campaign.next, 1);
  assert.deepEqual(campaign.freeHunt, fresh().freeHunt);
  assert.equal(purchase(campaign.freeHunt, supplies[1]), false);
  assert.equal(buy(campaign.freeHunt, 1), false);
  const { freeHunt, ...before } = structuredClone(campaign);
  campaign.freeHunt.credits = 500;
  assert.ok(buy(campaign.freeHunt, 0, 0));
  assert.ok(purchase(campaign.freeHunt, supplies[1]));
  const { freeHunt: loaded, ...after } = restore(JSON.stringify(campaign));
  assert.deepEqual(after, before);
  assert.equal(loaded.credits, 115);
  assert.equal(loaded.gear[0][0], 1);
  assert.equal(loaded.stock.clip, 1);
  campaign.freeHunt.credits = -1;
  assert.throws(() => restore(JSON.stringify(campaign)));
});
