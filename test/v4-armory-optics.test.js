import test from "node:test";
import assert from "node:assert/strict";
import {emptyStock} from "../src/inventory.js";
import {scopeWorkspace, commitScopeSelection, renderScopeWorkspace} from "../src/v4ArmoryOptics.js";
import {selectedScope,validMounts,scopeFits,selectOwnedScope} from "../src/supplies.js";
const account=()=>({harvests:[],stock:emptyStock(),gear:[[0,0,0,0],[0,0,0,0]],gun:0,xp:4000,credits:20000});
test("preview is read-only and shows exact specialist optical stops",()=>{
  const a=account(),before=JSON.stringify(a),v=scopeWorkspace(a,0,"scope5");
  assert.deepEqual(v.current.powers,[4]);assert.deepEqual(v.candidate.powers,[28,32,36]);
  assert.equal(v.candidate.action,"buy");assert.equal(JSON.stringify(a),before);
  assert.deepEqual(v.cards.map(c=>c.powers),[[4],[3,6,9],[4,8,12],[12,14,16],[18,21,24],[28,32,36]]);
});
test("purchase mounts only selected weapon and preserves legacy implicit mounts",()=>{
  const a=account();a.stock.scope1=1;
  assert.equal(selectedScope(a,1),"scope1");
  assert.equal(commitScopeSelection(a,0,"scope3"),true);
  assert.equal(a.credits,15600);assert.equal(a.stock.scope3,1);
  assert.equal(selectedScope(a,0),"scope3");assert.equal(selectedScope(a,1),"scope1");
  assert.equal(validMounts(a),true);assert.equal(a.gun,0);
  assert.equal(commitScopeSelection(a,0,"scope3"),false);assert.equal(a.credits,15600);
});
test("unmount and owned equip are free; do not change other weapon",()=>{
  const a=account();a.stock.scope2=1;a.mounts={0:"scope2",1:""};
  assert.equal(commitScopeSelection(a,0,""),true);
  assert.equal(commitScopeSelection(a,0,"scope2"),true);
  assert.deepEqual(a.mounts,{0:"scope2",1:""});assert.equal(a.credits,20000);
});
test("locks, insufficient credits, campaign and unowned gun cannot mutate state",()=>{
  const a=account();a.xp=0;a.credits=10;
  assert.equal(scopeWorkspace(a,0,"scope5").candidate.action,"locked");
  a.xp=4000;assert.equal(scopeWorkspace(a,0,"scope5").candidate.action,"unaffordable");
  const before=JSON.stringify(a);
  for(const [gun,id] of [[0,"scope5"],[2,"scope1"],[0,"unknown"],[-1,"scope1"]])
    assert.equal(commitScopeSelection(a,gun,id),false);
  assert.equal(JSON.stringify(a),before);
  const campaign={...a,next:0};assert.equal(scopeWorkspace(campaign,0),null);
  assert.equal(commitScopeSelection(campaign,0,"scope1"),false);
});
test("shotgun standard sight preserves its existing 2x stop",()=>{
  const a=account();a.gear[8]=[0,0,0,0];
  assert.deepEqual(scopeWorkspace(a,8).current.powers,[2]);
  assert.deepEqual(scopeWorkspace(a,8,"scope4").candidate.powers,[2]);
  assert.ok(!scopeWorkspace(a,8).cards.some(c=>c.id==="scope4"));
  assert.equal(commitScopeSelection(a,8,"scope4"),false);
});
test("render exposes selected card, explicit commit, lock and exact range",()=>{
  const a=account(),html=renderScopeWorkspace(scopeWorkspace(a,0,"scope5"));
  assert.ok(html.includes('data-action="opticPreview:scope5" aria-pressed="true"'));
  assert.ok(html.includes("28× / 32× / 36×"));assert.ok(html.includes("Buy &amp; mount"));
  a.xp=0;assert.ok(renderScopeWorkspace(scopeWorkspace(a,0,"scope5")).includes('data-action="opticCommit" disabled'));
  assert.equal(renderScopeWorkspace(null),"");
});

test("fictional model compatibility preserves owned legacy items and rejects incompatible mounts",()=>{
  const a=account();a.gear[8]=[0,0,0,0];a.gear[9]=[0,0,0,0];a.stock.scope5=1;a.stock.scope1=1;a.mounts={8:"scope5"};
  assert.equal(validMounts(a),true);assert.equal(selectedScope(a,8),"");assert.equal(a.stock.scope5,1);
  assert.equal(selectedScope(a,9),"");assert.equal(scopeFits(99,"scope1"),false);
  assert.equal(scopeFits(0,"scope5"),true);assert.equal(scopeFits(1,"scope5"),false);
  const before=JSON.stringify(a);assert.equal(commitScopeSelection(a,8,"scope5"),false);assert.equal(selectOwnedScope(a,9,"scope1"),false);assert.equal(JSON.stringify(a),before);
  assert.equal(selectOwnedScope(a,8,"scope1"),true);assert.equal(selectedScope(a,8),"scope1");assert.equal(a.credits,20000);
});
