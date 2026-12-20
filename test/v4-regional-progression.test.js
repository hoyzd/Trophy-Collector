import test from "node:test";
import assert from "node:assert/strict";
import {validateRegion, regionalProgress, regionalAccess} from "../src/v4RegionalProgression.js";

const region = id => ({
  id, gates: Array.from({length: 5}, (_, i) => ({
    contracts: Array.from({length: 8}, (_, j) => "c" + i + "-" + j),
    trophy: "t" + i
  }))
});
const ohio = region("ohio"), reserve = region("reserve");
const full = {version:1, contracts: ohio.gates.flatMap(g => g.contracts), trophies: ohio.gates.map(g => g.trophy)};

test("definition requires five gates of eight unique contracts and trophies", () => {
  assert.equal(validateRegion(ohio), true);
  assert.equal(validateRegion({...ohio, gates: ohio.gates.slice(0, 4)}), false);
  assert.equal(validateRegion({...ohio, gates: ohio.gates.map((g, i) => i === 1 ? {...g, trophy: "t0"} : g)}), false);
});
test("new campaign opens first gate; eight contracts unlock its trophy", () => {
  assert.deepEqual(regionalProgress(ohio).gates.map(g => g.available), [true,false,false,false,false]);
  assert.equal(regionalProgress(ohio, {contracts: ohio.gates[0].contracts.slice(1)}).gates[0].trophyAvailable, false);
  assert.equal(regionalProgress(ohio, {contracts: ohio.gates[0].contracts}).gates[0].trophyAvailable, true);
});
test("both contracts and trophy required before next gate", () => {
  assert.equal(regionalProgress(ohio, {trophies: ["t0"]}).gates[1].available, false);
  assert.equal(regionalProgress(ohio, {contracts: ohio.gates[0].contracts, trophies: ["t0"]}).gates[1].available, true);
});
test("all forty contracts and five required trophies are mandatory", () => {
  assert.equal(regionalProgress(ohio, full).complete, true);
  assert.equal(regionalProgress(ohio, {...full, contracts: full.contracts.slice(1)}).complete, false);
  assert.equal(regionalProgress(ohio, {...full, trophies: full.trophies.slice(1)}).complete, false);
});
test("unrelated awards, duplicate IDs and wallet balance cannot count", () => {
  const p = regionalProgress(ohio, {contracts: ["c0-0","c0-0","unknown"], trophies:["optional-legend"], credits:1e9});
  assert.equal(p.contracts, 1);
  assert.equal(p.trophies, 0);
  assert.equal(p.complete, false);
});
test("legacy free hunt access is preserved without advancing new campaign", () => {
  const p = regionalAccess([ohio,reserve], {}, "reserve", ["reserve"]);
  assert.equal(p.freeHunt, true);
  assert.equal(p.campaign, false);
  assert.equal(regionalAccess([ohio,reserve], {ohio: full}, "reserve").campaign, true);
  assert.equal(regionalAccess([ohio,reserve], {ohio:{credits:1e9}}, "reserve").campaign, false);
});
test("progress evaluation does not mutate saved receipts", () => {
  const before = JSON.stringify(full);
  regionalAccess([ohio,reserve], {ohio: full}, "reserve");
  assert.equal(JSON.stringify(full), before);
});

test("UI gates reject invalid receipts as strictly as settlement",()=>{
  for(const version of [0,2,undefined]){
    const receipts={ohio:{...full,version}};
    assert.equal(regionalAccess([ohio,reserve],receipts,"ohio"),null);
    assert.equal(regionalAccess([ohio,reserve],receipts,"reserve").campaign,false);
  }
});
