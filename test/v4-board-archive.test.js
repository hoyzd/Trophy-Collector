import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/board.js", import.meta.url), "utf8");
// Exercise the real board renderer with deliberately small state fixtures,
// independent of the full game engine, DOM, assets and WebGL.
const script = source.replace(/^import .*;\n/gm, "").replace(/^export /gm, "") + "\nboard;";

function fixture(count, {classic = true, matchingArt = true} = {}) {
  const entries = Array.from({length: 5}, (_, i) => Object.freeze({
    name: "Regional " + i, animal: "Animal " + i, guide: 0,
    title: "Lead " + i, after: "After", weight: 100, age: 4, detail: "Detail"
  }));
  Object.freeze(entries);
  const trophy = {gun: 0, distance: 100, zones: ["Lung"], reward: 100, xp: 20};
  const state = {
    freeHunt: {trophies: Array(count).fill(trophy)},
    reports: classic ? [{n: 10, reward: 100, zones: ["Lung"]}] : []
  };
  const board = vm.runInNewContext(script, {
    objective: () => "Objective", hasEvidence: () => false,
    cases: () => entries,
    progress: a => ({complete: a.trophies.length === 5, index: a.trophies.length, stage: 0}),
    file: a => ({trophies: a.trophies}), finalReport: () => null,
    guides: [["Guide", "Role"]], names: ["Test region"], order: [0],
    briefing: () => "Briefing", ohio: 7, permitCost: 4,
    series: () => ({balance: 0}), surveyMask: () => 0,
    rifles: ["Rifle"], species: [],
    hunts: [{c: 0, boss: true, n: 10, animal: {name: matchingArt ? "Animal 4" : "Other animal"}, title: "Classic king"}]
  });
  return {state, entries, board};
}

for (const count of [0, 4, 5]) {
  test("classic archive does not replace regional trophies at " + count + "/5", () => {
    const {state, entries, board} = fixture(count);
    const before = JSON.stringify({state, entries});
    const html = board(state, 0, "classic");
    assert.ok(html.includes("<span>" + count + "/5</span>"));
    assert.ok(html.includes("<h3>Classic king</h3>"));
    assert.ok(html.includes('data-action="plaque4"'));
    assert.ok(html.includes('aria-label="Regional legend · ' + (count === 5 ? "Regional 4" : "Unknown") + '"'));
    assert.equal(JSON.stringify({state, entries}), before);
    const regular = board(state, 0);
    assert.ok(regular.includes("<span>" + count + "/5</span>"));
    assert.ok(!regular.includes("<h3>Classic king</h3>"));
  });
}

test("classic archive without an earned classic report returns to regional story", () => {
  const {state, board} = fixture(0, {classic: false});
  assert.ok(!board(state, 0, "classic").includes("<h3>Classic king</h3>"));
});

test("unmatched classic species uses a neutral archive mark rather than incorrect art", () => {
  const {state, board} = fixture(0, {matchingArt: false});
  assert.ok(board(state, 0, "classic").includes('<div class="mounted"><span class="hexIcon">✓</span></div>'));
});
