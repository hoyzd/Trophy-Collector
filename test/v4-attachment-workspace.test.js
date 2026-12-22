import test from "node:test";
import assert from "node:assert/strict";
import {fresh,buy} from "../src/game.js";
import {partCategories,partView,partDifferences,handlingComparison,renderPartWorkspace} from "../src/v4AttachmentWorkspace.js";
import {armoryCategories} from "../src/v4ArmoryUpgrades.js";
test("workshop filters exact models, previews tradeoffs and preserves archery upgrades",()=>{
 const a=fresh().freeHunt;a.xp=4000;a.credits=20000;buy(a,9);buy(a,10);
 assert.deepEqual(partCategories(a,9).map(c=>c.id),["part:grip","part:string","part:arrow"]);
 assert.deepEqual(armoryCategories(a,9).map(c=>c.id),["power","accuracy"]);
 const view=partView(a,9,"part:grip","woodland-grip"),before=JSON.stringify(a);
 assert.ok(view.cards.every(c=>!c.id.startsWith("timber")));
 assert.equal(view.cards.length,3);
 assert.deepEqual(partDifferences(view).map(x=>x.difference),[0,-2,3]);
 const html=renderPartWorkspace(view);
 assert.ok(html.includes("partCommit:buy:woodland-grip")&&html.includes("partPositive")&&html.includes("partNegative"));
 assert.equal(JSON.stringify(a),before);
 assert.equal(partView(a,10,"part:stock"),null);
});

import {commitAttachment,attachmentGameplay} from "../src/v4AttachmentInventory.js";
test("preview compares the complete loadout using the same bounded gameplay calculation",()=>{
 const a=fresh().freeHunt;a.xp=4000;a.credits=20000;buy(a,9);
 for(const [slot,id] of [["grip","woodland-grip"],["string","woodland-field-string"]]){
  assert.equal(commitAttachment(a,9,slot,id,"buy"),true);
  assert.equal(commitAttachment(a,9,slot,id,"equip"),true);
 }
 const before=JSON.stringify(a),view=partView(a,9,"part:grip","woodland-soft-grip");
 assert.deepEqual(view.totals,{focus:0,agility:-4,comfort:6});
 assert.deepEqual(view.projected,{focus:-1,agility:-2,comfort:5});
 assert.deepEqual(partDifferences(view).map(v=>v.difference),[-1,2,-1]);
 const old=attachmentGameplay(a,9);
 assert.equal(handlingComparison(view)[2].current,Math.round(old.recovery*100));
 assert.equal(JSON.stringify(a),before);
 assert.equal(commitAttachment(a,9,"grip","woodland-soft-grip","buy"),true);
 assert.equal(commitAttachment(a,9,"grip","woodland-soft-grip","equip"),true);
 assert.equal(handlingComparison(view)[2].candidate,Math.round(attachmentGameplay(a,9).recovery*100));
});

test("traditional bows participate in the same workshop without sharing model-exclusive grips",()=>{
 const a=fresh().freeHunt;a.xp=4000;a.credits=20000;assert.ok(buy(a,11));assert.ok(buy(a,12));
 assert.deepEqual(partCategories(a,11).map(c=>c.id),["part:grip","part:string","part:arrow"]);
 assert.equal(commitAttachment(a,11,"grip","willow-field-grip","buy"),true);
 assert.equal(commitAttachment(a,12,"grip","willow-field-grip","equip"),false);
 assert.equal(commitAttachment(a,11,"arrow","traditional-field-arrow","buy"),true);
 assert.equal(commitAttachment(a,12,"arrow","traditional-field-arrow","equip"),true);
 assert.equal(partView(a,12,"part:arrow").current.id,"traditional-field-arrow");
});
