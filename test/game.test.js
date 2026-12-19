import { genetics, value } from "../src/genetics.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  hunts,
  fauna,
  ratings,
  rate,
  alarm,
  sway,
  buy,
  stats,
  settle,
  fresh,
  restore,
} from "../src/game.js";
import { classify } from "../src/hunt.js";
test("all 66 mandatory gates, six legends, replay and persistence", () => {
  let s = fresh();
  assert.equal(hunts.length, 66);
  assert.equal(new Set(hunts.map((h) => h.id)).size, 26);
  for (let h of hunts) {
    assert.equal(h.boss, h.n % 11 === 10);
    assert.equal(s.next, h.n);
    if (h.n < 65)
      assert.equal(
        settle(s, hunts[h.n + 1], Array(hunts[h.n + 1].count).fill(["Heart"])),
        false,
      );
    assert.equal(settle(s, h, []), false);
    let results = Array(h.count).fill(["Lungs"]);
    if (h.minimum) {
      assert.equal(settle(s,h,results),false);
      results = results.map(zones=>({zones,genes:genetics(h.animal,undefined,0,true),distance:14}));
    }
    assert.equal(settle(s, h, results).credits, (h.minimum ? Math.round(value(h.pay,results[0].genes)) : h.pay) * h.count);
    settle(s, h, results);
    assert.equal(s.next, h.n + 1);
    s = restore(JSON.stringify(s));
  }
  assert.throws(() => restore('{"version":1}'));
  assert.throws(() => restore(JSON.stringify({ ...fresh(), next: 66 })));
});
test("purchase limits, upgrades, suppressors and insufficient funds", () => {
  let s = fresh();
  assert.equal(buy(s, 1), false);
  s.credits = 100000;
  s.xp = 5000;
  for (let g = 0; g < 5; g++) {
    assert.ok(buy(s, g));
    let old = stats(s);
    for (let k = 0; k < 4; k++) {
      for (let l = 0; l < (k === 3 ? 1 : 3); l++) assert.ok(buy(s, g, k));
      assert.equal(buy(s, g, k), false);
    }
    let gun = stats(s);
    assert.ok(
      gun.silent &&
        gun.power > old.power &&
        gun.accuracy > old.accuracy &&
        gun.mag === old.mag + 3,
    );
  }
  assert.deepEqual(restore(JSON.stringify(s)), s);
});
test("alarm and aggressive response", () => {
  for (let spec of fauna) {
    let a = { spec, alert: 0 },
      b = { spec, alert: 0 };
    alarm(a, true);
    assert.equal(a.mode, "alert");
    alarm(a, true);
    alarm(b, false);
    assert.equal(a.mode, b.mode);
    assert.equal(b.mode, spec.hostile ? "charge" : "flee");
  }
});
test("boss disadvantage and sway", () => {
  let s = fresh();
  for (let h of hunts.filter((h) => h.boss)) {
    assert.ok(h.hp > stats(s).power * 2);
    assert.ok(h.hp > hunts[h.n - 1].hp * 2);
  }
  assert.ok(sway(0.6, true, 36)[0] > sway(0.6, true, 75)[0] * 2);
  assert.ok(sway(0.6, true, 36)[0] > sway(0.6, false, 36)[0] * 7);
});
test("deterministic regions and multipliers", () => {
  let shot = (x, y) =>
    classify(
      {
        object: { userData: { zone: "Torso" }, worldToLocal: (p) => p },
        point: {
          x,
          y,
          clone() {
            return this;
          },
        },
      },
      fauna[0],
    );
  assert.equal(shot(0.38, -0.23), "Heart");
  assert.equal(shot(0.48, -0.23), "Lungs");
  assert.equal(shot(-0.43, 0), "Abdomen");
  assert.equal(ratings[rate("Head", fauna[0])], 0);
  assert.equal(ratings[rate("Head", fauna[4])], 80);
  for (let [zone, value] of Object.entries(ratings))
    assert.equal(settle(fresh(), hunts[0], [[zone]]).credits, value * 3);
});
