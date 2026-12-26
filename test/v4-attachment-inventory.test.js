import test from "node:test";
import assert from "node:assert/strict";
import {gameAttachments,compatibleAttachment,validAttachments,attachmentCategories,attachmentWorkspace,commitAttachment,attachmentGameDeltas} from "../src/v4AttachmentInventory.js";
import {fresh,restore,buy} from "../src/game.js";
function wallet(){
 const s=fresh(),a=s.freeHunt;a.credits=20000;a.xp=4000;
 for(const g of [1,9,10])assert.equal(buy(a,g),true);
 return {s,a};
}
test("functional catalog entries have game tradeoffs and explicit model compatibility",()=>{
 for(const i of Object.values(gameAttachments)){
  assert.ok(Object.values(i.delta).some(n=>n>0)&&Object.values(i.delta).some(n=>n<0));
  assert.ok(i.models.length>0);
 }
 assert.equal(compatibleAttachment(9,"woodland-grip"),true);
 assert.equal(compatibleAttachment(10,"woodland-grip"),false);
 assert.equal(compatibleAttachment(999,"woodland-grip"),false);
 assert.equal(compatibleAttachment(0,"constructor"),false);
});
test("preview is read only and buying is separate from equipping",()=>{
 const {a}=wallet(),before=JSON.stringify(a),money=a.credits;
 const v=attachmentWorkspace(a,9,"grip","woodland-grip");
 assert.equal(v.candidate.action,"buy");assert.equal(JSON.stringify(a),before);
 assert.equal(commitAttachment(a,9,"grip","woodland-grip","buy"),true);
 assert.equal(a.credits,money-240);
 assert.equal(attachmentWorkspace(a,9,"grip").current.id,"factory");
 assert.equal(commitAttachment(a,9,"grip","woodland-grip","buy"),false);
 assert.equal(commitAttachment(a,9,"grip","woodland-grip","equip"),true);
 assert.deepEqual(attachmentGameDeltas(a,9),{focus:0,agility:-2,comfort:3});
 assert.equal(commitAttachment(a,10,"grip","woodland-grip","equip"),false);
 assert.equal(commitAttachment(a,9,"grip","factory","equip"),true);
 assert.equal(a.credits,money-240);assert.equal(a.attachments.owned.includes("woodland-grip"),true);
});
test("shared items remain owned while each compatible weapon has its own loadout",()=>{
 const {s,a}=wallet();
 assert.equal(commitAttachment(a,0,"grip","field-grip","buy"),true);
 assert.equal(commitAttachment(a,0,"grip","field-grip","equip"),true);
 assert.equal(commitAttachment(a,1,"grip","field-grip","equip"),true);
 assert.equal(commitAttachment(a,0,"grip","factory","equip"),true);
 assert.equal(a.attachments.equipped[1].grip,"field-grip");
 assert.deepEqual(restore(JSON.stringify(s)).freeHunt.attachments,a.attachments);
 assert.ok(!attachmentCategories(a,9).includes("stock"));
});
test("old saves stay valid; invalid, unowned, locked and incompatible selections cannot mutate saves",()=>{
 const {s,a}=wallet();assert.deepEqual(restore(JSON.stringify(s)),s);
 a.xp=0;const before=JSON.stringify(a);
 assert.equal(commitAttachment(a,10,"string","timber-string","buy"),false);
 assert.equal(commitAttachment(a,9,"grip","timber-grip","buy"),false);
 assert.equal(commitAttachment(a,9,"string","woodland-grip","buy"),false);
 assert.equal(JSON.stringify(a),before);
 const invalid=structuredClone(s);invalid.freeHunt.attachments={owned:["woodland-grip"],equipped:{10:{grip:"woodland-grip"}}};
 assert.equal(validAttachments(invalid.freeHunt,true),false);
 assert.throws(()=>restore(JSON.stringify(invalid)));
});

import {attachmentGameplay,attachmentLook} from "../src/v4AttachmentInventory.js";
test("factory gear leaves game camera and cooldown behavior unchanged",()=>{
 const {a}=wallet();
 assert.deepEqual(attachmentGameplay(a,9),{drift:1,pan:1,recovery:1});
 assert.deepEqual(attachmentGameplay(null,9),{drift:1,pan:1,recovery:1});
 assert.equal(commitAttachment(a,9,"grip","woodland-grip","buy"),true);
 assert.equal(commitAttachment(a,9,"grip","woodland-grip","equip"),true);
 const x=attachmentGameplay(a,9);
 assert.ok(x.pan<1&&x.recovery<1&&x.drift===1);
 assert.deepEqual(attachmentGameplay(a,10),{drift:1,pan:1,recovery:1});
});
test("virtual arrows and bolts are separate and preview never mutates inventory",()=>{
 const {a}=wallet(),before=JSON.stringify(a);
 assert.equal(compatibleAttachment(9,"woodland-field-arrow"),true);
 assert.equal(compatibleAttachment(10,"woodland-field-arrow"),false);
 assert.equal(attachmentLook(a,9,"arrow","woodland-field-arrow").arrow.id,"woodland-field-arrow");
 assert.deepEqual(attachmentLook(a,10,"arrow","woodland-field-arrow"),{});
 assert.equal(JSON.stringify(a),before);
 assert.equal(commitAttachment(a,9,"arrow","woodland-field-arrow","buy"),true);
 assert.equal(commitAttachment(a,9,"arrow","woodland-field-arrow","equip"),true);
 assert.equal(attachmentLook(a,9).arrow.id,"woodland-field-arrow");
 assert.deepEqual(attachmentLook(a,9,"arrow","factory"),{});
 assert.equal(attachmentLook(a,9).arrow.id,"woodland-field-arrow");
});
