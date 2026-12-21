import test from "node:test";
import assert from "node:assert/strict";
import {emptyStock} from "../src/inventory.js";
import {armoryCategories,upgradeWorkspace,commitUpgradeSelection,renderUpgradeWorkspace,renderArmoryCategories} from "../src/v4ArmoryUpgrades.js";
import {stats,cost} from "../src/game.js";
const account=()=>({harvests:[],stock:emptyStock(),gear:[[0,0,0,0],[1,0,0,0]],gun:0,xp:4000,credits:20000});
test("categories expose only supported owned weapon slots",()=>{
  const a=account();assert.deepEqual(armoryCategories(a,0).map(c=>c.id),["scope","power","accuracy","capacity","quiet"]);
  a.gear[8]=[0,0,0,0];assert.deepEqual(armoryCategories(a,8).map(c=>c.id),["scope","power","accuracy","capacity"]);
  assert.deepEqual(armoryCategories(a,2),[]);assert.deepEqual(armoryCategories({...a,next:0},0),[]);
});
test("preview uses canonical stats and prices without mutating inventory",()=>{
  const a=account(),before=JSON.stringify(a),v=upgradeWorkspace(a,1,"power");
  assert.equal(v.level,1);assert.equal(v.selected,2);assert.equal(v.candidate.price,cost(a,1,0));
  assert.equal(v.current.power,stats(a,1).power);assert.equal(v.candidate.value,v.current.power+32);
  assert.equal(v.cards[3].action,"prerequisite");assert.equal(JSON.stringify(a),before);
});
test("only reviewed next level can be bought, with canonical debit and no repeat purchase",()=>{
  const a=account(),price=cost(a,1,0);assert.equal(commitUpgradeSelection(a,1,"power",3),false);
  assert.equal(commitUpgradeSelection(a,1,"power",2),true);assert.equal(a.credits,20000-price);
  assert.deepEqual(a.gear,[[0,0,0,0],[2,0,0,0]]);assert.equal(a.gun,1);
  assert.equal(commitUpgradeSelection(a,1,"power",2),false);assert.equal(a.credits,20000-price);
});
test("max tiers, invalid selection, unowned weapons and insufficient funds are safe",()=>{
  const a=account();a.gear[0][1]=3;a.credits=0;const before=JSON.stringify(a);
  assert.equal(upgradeWorkspace(a,0,"accuracy").candidate.action,"current");
  assert.equal(upgradeWorkspace(a,0,"power").candidate.action,"unaffordable");
  for(const [gun,category,tier] of [[0,"accuracy",4],[0,"power",1],[0,"power",-1],[0,"bogus",1],[2,"power",1],[0,"power","1"]])
    assert.equal(commitUpgradeSelection(a,gun,category,tier),false);
  assert.equal(JSON.stringify(a),before);
});
test("specialist stats, shotgun shell bonus and suppressor limits remain canonical",()=>{
  const a=account();a.gear[8]=[0,0,0,0];a.shell="buck";
  assert.equal(upgradeWorkspace(a,8,"quiet"),null);assert.equal(commitUpgradeSelection(a,8,"quiet",1),false);
  const v=upgradeWorkspace(a,8,"power");assert.equal(v.current.power,stats(a,8).power);assert.equal(v.candidate.value,v.current.power+32);
  assert.equal(commitUpgradeSelection(a,0,"quiet",1),true);assert.equal(commitUpgradeSelection(a,0,"quiet",1),false);
});
test("category rail and selected upgrade identify real actions and next-level locks",()=>{
  const a=account(),html=renderUpgradeWorkspace(upgradeWorkspace(a,0,"capacity",3));
  assert.ok(html.includes('data-action="upgradeCommit:3" disabled'));assert.ok(html.includes("Previous level required"));
  assert.ok(html.includes('data-action="upgradePreview:3" aria-pressed="true"'));
  const rail=renderArmoryCategories(armoryCategories(a,0),"capacity");
  assert.ok(rail.includes('data-action="armoryCategory:capacity" aria-pressed="true"'));
});
