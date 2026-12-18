import assert from "node:assert/strict";
import test from "node:test";
import { Group, Vector3 } from "../vendor/three.module.min.js";
import { genetics, validGenes } from "../src/genetics.js";
import { deer } from "../src/reserve.js";
import { formation, measure } from "../src/trophy.js";
import { fusedCrown } from "../src/bone.js";
const s = deer[0];
const seed = "ccccccccccccccccccccccccccccccaf";
const make = (life) => genetics(s, seed, 0, false, { months: 72, ...life });
test("the study's rack is measured, versioned and replays from the same report", () => {
  const g = make();
  assert.equal(g.rack, 3);
  assert.equal(g.score, 133);
  assert.equal(g.metrics.spread, 60.3);
  assert.equal(g.metrics.points, 10);
  assert.equal(validGenes(g), true);
  assert.deepEqual(
    measure(formation(s, JSON.parse(JSON.stringify(g)))),
    g.metrics,
  );
  const old = make({ rack: 2 });
  assert.equal(old.rack, undefined);
  assert.notDeepEqual(old.metrics, g.metrics);
  assert.equal(validGenes({ ...g, rack: 99 }), false);
});
test("one indexed bone surface per side, finite skin even on extreme antlers", () => {
  for (const life of [
    {},
    { form: "Cactus" },
    { form: "Non-typical" },
    { month: 3 },
    { dna: "ff".repeat(46) },
    { dna: "00".repeat(46) },
  ]) {
    const g = make(life);
    const side = life.month ? 1 : undefined;
    const crown = fusedCrown(new Group(), s, g, side);
    const paths = formation(s, g, side);
    assert.equal(crown.children.length, paths.length + (side ? 1 : 2));
    for (const mesh of crown.children.filter((o) => o.isMesh)) {
      const geo = mesh.geometry;
      for (const attr of Object.values(geo.attributes))
        assert.ok(attr.array.every(Number.isFinite));
      const position = geo.getAttribute("position");
      geo.computeBoundingBox();
      assert.ok(geo.boundingBox.getSize(new Vector3()).length() > 0);
      assert.ok(geo.index.array.every((i) => i < position.count));
      assert.ok(position.count < 100000);
      assert.equal(geo.index.count % 3, 0);
    }
  }
});
