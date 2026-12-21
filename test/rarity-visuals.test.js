import test from "node:test";
import assert from "node:assert/strict";
import { rarities, trophyRarities, trophyTier, trophyRarity } from "../src/genetics.js";

function trophy(overrides = {}) {
  return {
    spec: { name: "Whitetail" },
    g: { tier: 4, farmRack: 2, feature: "Antler", metrics: {}, score: 350 },
    r: {},
    mode: "Free Hunt",
    ...overrides
  };
}

// Baseline for the existing display-only distinction, before the eight-tier migration.
test("legacy saved genetic tiers retain their identity", () => {
  for (let tier = 0; tier < rarities.length; tier++) {
    const entry = trophy({ g: { tier, score: 200 } });
    const before = structuredClone(entry);
    assert.equal(trophyTier(entry), tier);
    assert.equal(trophyRarity(entry), rarities[tier]);
    assert.deepEqual(entry, before);
  }
});

test("natural measured exceptional whitetail earns Unicorn display without changing stored tier", () => {
  const entry = trophy();
  const before = structuredClone(entry);
  assert.equal(trophyRarity(entry), "Unicorn");
  assert.equal(trophyRarities[trophyTier(entry)], "Unicorn");
  assert.deepEqual(entry, before);
  const below = trophy({ g: { ...entry.g, score: 349.99 } });
  assert.equal(trophyRarity(below), "Legendary");
});

test("scripted, non-whitetail and unmeasured trophies do not acquire Unicorn display", () => {
  const cases = [
    trophy({ boss: true }),
    trophy({ r: { legend: true } }),
    trophy({ r: { side: true } }),
    trophy({ mode: "Field trial" }),
    trophy({ spec: { name: "Elk" } }),
    trophy({ g: { ...trophy().g, metrics: null } }),
    trophy({ g: { ...trophy().g, farmRack: 0 } }),
    trophy({ g: { ...trophy().g, tier: 3 } })
  ];
  for (const entry of cases) assert.notEqual(trophyRarity(entry), "Unicorn");
});
