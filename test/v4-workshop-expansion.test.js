import test from "node:test";
import assert from "node:assert/strict";
import {fresh,buy,restore} from "../src/game.js";
import {attachmentWorkspace,attachmentLook,commitAttachment,attachmentGameplay,attachmentCategories,compatibleAttachment} from "../src/v4AttachmentInventory.js";
function wallet(gun){const s=fresh(),a=s.freeHunt;a.xp=10000;a.credits=40000;if(gun===5){while(a.gear.length<5)a.gear.push(null);a.gear[5]=[0,0,0,0];}else assert.ok(buy(a,gun));return s;}
function exercise(gun,id,slot,other){
 const s=wallet(gun),a=s.freeHunt,before=JSON.stringify(a),view=attachmentWorkspace(a,gun,slot,id);
 assert.equal(view.candidate.id,id);assert.equal(view.candidate.action,"buy");assert.equal(JSON.stringify(a),before);
 assert.ok(compatibleAttachment(gun,id));assert.equal(compatibleAttachment(other,id),false);
 assert.ok(commitAttachment(a,gun,slot,id,"buy"));assert.ok(commitAttachment(a,gun,slot,id,"equip"));
 assert.equal(attachmentLook(a,gun)[slot].id,id);assert.notDeepEqual(attachmentGameplay(a,gun),{drift:1,pan:1,recovery:1});
 assert.ok(commitAttachment(a,gun,slot,"factory","equip"));assert.equal(attachmentLook(a,gun)[slot],undefined);
 if(gun!==5)assert.deepEqual(restore(JSON.stringify(s)),s);
}
test("Expedition workshop",()=>exercise(2,"expedition-field-stock","stock",3));
test("Phantom workshop",()=>exercise(3,"phantom-trail-stock","stock",2));
test("Sovereign workshop",()=>exercise(4,"sovereign-grip","grip",3));
test("Credit lever exclusive and shared workshop",()=>{exercise(13,"ranch-field-stock","stock",5);const s=wallet(13),a=s.freeHunt;assert.ok(commitAttachment(a,13,"stock","heritage-trail-stock","buy"));assert.ok(compatibleAttachment(5,"heritage-trail-stock"));assert.ok(!compatibleAttachment(1,"heritage-trail-stock"));});
test("Specialist workshops are distinct",()=>{exercise(6,"alder-field-stock","stock",7);exercise(7,"bastion-comfort-grip","grip",6);});
import {cost,unlocked} from "../src/game.js";
test("invalid catalog and upgrade IDs cannot debit credits or corrupt the wallet",()=>{
 const a=fresh().freeHunt;a.xp=10000;a.credits=10000;const before=JSON.stringify(a);
 for(const id of ["0",-1,99,NaN,Infinity,"constructor"]) {assert.equal(unlocked(a,id),false);assert.equal(buy(a,id),false);}
 for(const k of [-1,4,.5,"0",null,NaN]){assert.equal(cost(a,0,k),Infinity);assert.equal(buy(a,0,k),false);}
 assert.equal(JSON.stringify(a),before);
 a.credits=NaN;assert.equal(buy(a,0),false);assert.ok(Number.isNaN(a.credits));
});
test("an unowned weapon must be purchased before an upgrade action is accepted",()=>{
 const a=fresh().freeHunt;a.xp=4000;a.credits=20000;const before=JSON.stringify(a);
 assert.equal(buy(a,13,0),false);assert.equal(JSON.stringify(a),before);
 assert.ok(buy(a,13));assert.ok(buy(a,13,0));assert.equal(a.gear[13][0],1);
});
import {workshopPalette} from "../src/v4WeaponArt.js";
test("combined game prop palette reflects both equipped choices and restores factory",()=>{
 assert.equal(workshopPalette(),null);assert.equal(workshopPalette({stock:{color:0xff0000}}),0xff0000);
 assert.equal(workshopPalette({stock:{color:0xff0000},grip:{color:0x0000ff}}),0xb80047);
 assert.equal(workshopPalette({stock:{color:-1},grip:{color:0x123456}}),0x123456);
});
test("workshop purchase projection uses real credits and never changes the save",()=>{
 const s=wallet(13),a=s.freeHunt,before=JSON.stringify(a),view=attachmentWorkspace(a,13,"stock","ranch-field-stock");
 assert.equal(view.remainingCredits,a.credits-view.candidate.price);assert.equal(JSON.stringify(a),before);
});
test("malformed balances cannot produce purchase offers or mutate attachment saves",()=>{
 const a=wallet(13).freeHunt;
 for(const credits of [-1,NaN,Infinity,"5000"]){
  a.credits=credits;
  assert.equal(attachmentWorkspace(a,13,"stock","ranch-field-stock"),null);
  assert.equal(commitAttachment(a,13,"stock","ranch-field-stock","buy"),false);
  assert.equal(a.attachments,undefined);
 }
});
import {partCompatibility,renderPartWorkspace} from "../src/v4AttachmentWorkspace.js";
test("shared part compatibility identifies the actual game models",()=>{
 const a=wallet(13).freeHunt,view=attachmentWorkspace(a,13,"stock","heritage-trail-stock");
 assert.equal(partCompatibility(view.candidate),"Timber Repeater · Meridian Ranch");
 assert.ok(renderPartWorkspace(view).includes("Timber Repeater · Meridian Ranch"));
 assert.equal(partCompatibility(attachmentWorkspace(a,13,"stock","factory").candidate),"Factory configuration");
});
import {handlingDirection,handlingComparison} from "../src/v4AttachmentWorkspace.js";
test("handling comparison explains the direction of each fictional stat",()=>{
 const view=attachmentWorkspace(wallet(13).freeHunt,13,"stock","ranch-field-stock");
 const rows=handlingComparison(view);
 assert.equal(rows.length,3);
 assert.ok(rows.every(r=>handlingDirection(r.id).length>10));
 assert.ok(renderPartWorkspace(view).includes("100% is factory handling"));
});
import {gameAttachments,validAttachments} from "../src/v4AttachmentInventory.js";
test("every workshop catalog item has a matching preview palette and a complete purchase/equip path",()=>{
 const entries=Object.values(gameAttachments);
 assert.ok(entries.length>=41);
 const ids=new Set(entries.map(item=>item.id));
 assert.equal(ids.size,entries.length);
 for(const item of entries){
  const gun=item.models.find(id=>id!==5)??item.models[0],s=wallet(gun),a=s.freeHunt;
  const before=JSON.stringify(a);
  const projected=attachmentWorkspace(a,gun,item.slot,item.id);
  assert.equal(projected.candidate.id,item.id);
  assert.equal(projected.candidate.action,"buy");
  assert.equal(JSON.stringify(a),before);
  assert.ok(Number.isInteger(attachmentLook(a,gun,item.slot,item.id)[item.slot].color),item.id);
  assert.ok(commitAttachment(a,gun,item.slot,item.id,"buy"),item.id);
  assert.ok(commitAttachment(a,gun,item.slot,item.id,"equip"),item.id);
  assert.ok(validAttachments(a,true),item.id);
  assert.equal(attachmentLook(a,gun)[item.slot].id,item.id);
  assert.ok(commitAttachment(a,gun,item.slot,"factory","equip"),item.id);
  assert.equal(attachmentLook(a,gun)[item.slot],undefined,item.id);
  assert.ok(a.attachments.owned.includes(item.id));
 }
});

test("the original longbow grip ID is preserved separately from the new shared lever grip",()=>{assert.deepEqual(gameAttachments["heritage-field-grip"].models,[12]);assert.deepEqual(gameAttachments["heritage-lever-grip"].models,[5,13]);exercise(12,"heritage-field-grip","grip",13);exercise(13,"heritage-lever-grip","grip",12);});
