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
    if (h) settle(state,h,Array(h.count).fill(["Lungs"]));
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
  assert.deepEqual(s.stock,{belt:1,clip:0});
  for (const bad of [-1,1.5,100,null]) {
    s.stock.clip = bad;
    assert.throws(()=>restore(JSON.stringify(s)));
  }
});
