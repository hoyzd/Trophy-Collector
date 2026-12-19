import test from "node:test";
import assert from "node:assert/strict";
import { fresh, restore, regions, species } from "../src/game.js";
import { plan, deploy, harvest } from "../src/free.js";
import { habitat, advance, express } from "../src/population.js";
import { ohio, configure, updateFarm, position, flush } from "../src/farm.js";
const fixture = () => {
  const s = fresh(),
    w = habitat(s.freeHunt, ohio, regions[ohio], "7".repeat(32));
  return { s, w, group: w.regions[7].Whitetail };
};
test("Ohio locations share residents, smooth flight and saved site-specific kit", () => {
  const { s, w, group } = fixture(),
    initial = structuredClone(group);
  for (let i = 0; i < 4; i++) {
    w.farm.site = i;
    configure(w, i, "camera");
    updateFarm(w);
    assert.equal(
      w.farm.plots[i].log.length,
      group.filter((a) => a.trip.site === i && a.trip.start<=w.seconds).length,
    );
  }
  configure(w, 2, "stand");
  configure(w, 2, "blind");
  assert.equal(w.farm.plots[2].stand, false);
  assert.deepEqual(group, initial);
  const trip = group[0].trip,
    x = position(trip, w.seconds).x;
  flush(group[0], w.seconds, 3);
  assert.ok(Math.abs(position(trip, w.seconds).x - x) < 0.001);
  assert.deepEqual(restore(JSON.stringify(s)), s);
  trip.speed = 0;
  assert.throws(() => restore(JSON.stringify(s)));
});
test("routes advance off camera, reload identically, never resurrect harvests", () => {
  const { s, w, group } = fixture(),
    h = plan(s, "ohio", [], 0),
    spec = h.species[0],
    record = group[0];
  assert.ok(deploy(s.freeHunt, h));
  const hit = {
    spec,
    record,
    genes: express(w, spec, record),
    zones: ["Lungs"],
  };
  assert.ok(harvest(s.freeHunt, h, hit, 18));
  assert.ok(!harvest(s.freeHunt, h, hit, 18));
  const other = restore(JSON.stringify(s)).freeHunt.wildlife;
  const visited = new Set();
  for (let i = 0; i < 240; i++) {
    advance(w, 1, species);
    advance(other, 1, species);
    assert.ok(!group.some((a) => a.seed === record.seed));
    visited.add(group[0].trip.site);
  }
  assert.ok(visited.size > 1);
  assert.deepEqual(w, other);
  assert.deepEqual(restore(JSON.stringify(s)), s);
});
