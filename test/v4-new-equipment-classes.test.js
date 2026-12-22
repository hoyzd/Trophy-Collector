import test from "node:test";
import assert from "node:assert/strict";
import {fresh,buy,restore,rifles,stats,cost} from "../src/game.js";
import {specialists} from "../src/specialists.js";
import {equipmentClassModels} from "../src/v4EquipmentReadiness.js";
import {catalogProp} from "../src/v4CatalogProp.js";
import {scopeFits} from "../src/supplies.js";
import {plan,deploy} from "../src/free.js";
import {browseGroups} from "../src/v4ArmoryBrowse.js";
function candidate(id,name,kind,style){
 const s=fresh(),a=s.freeHunt;a.xp=20000;a.credits=100000;
 const old=structuredClone(s.gear),model=specialists[id];
 assert.equal(rifles[id],name);assert.equal(model.prop,style);assert.ok(equipmentClassModels(kind).includes(id));
 assert.equal(buy(s,id),false);assert.ok(buy(a,id));assert.equal(a.gun,id);
 assert.equal(stats(a,id).mag,model.mag);assert.equal(cost(a,id,2),Infinity);assert.equal(cost(a,id,3),Infinity);
 assert.equal(scopeFits(id,"scope1"),false);assert.ok(scopeFits(id,""));
 assert.ok(browseGroups(a,true).find(x=>x.label===model.catalogGroup)?.items.some(x=>x.id===id));
 assert.deepEqual(s.gear,old);assert.deepEqual(restore(JSON.stringify(s)),s);
 const h=plan(s,"ohio",[],id);assert.ok(h);assert.ok(deploy(a,h));assert.equal(catalogProp(style,true).root.userData.catalogStyle,style);
}
test("Meridian Heritage candidate preserves catalog and save identity",()=>candidate(15,"Meridian Heritage","muzzleloader","heritage"));
test("Frontier Compact candidate preserves catalog and save identity",()=>candidate(16,"Frontier Compact","pistol","compact"));
test("Apex Trail candidate preserves catalog and save identity",()=>candidate(17,"Apex Trail","revolver","wheel"));
test("Frontier Whisper candidate preserves catalog and save identity",()=>candidate(18,"Frontier Whisper","air-rifle","air"));
test("Meridian Traverse candidate preserves catalog and save identity",()=>candidate(19,"Meridian Traverse","straight-pull","straight"));
test("Meridian Heritage Block candidate preserves catalog and save identity",()=>candidate(20,"Meridian Heritage Block","falling-block","block"));
test("Apex Field Sport candidate preserves catalog and save identity",()=>candidate(21,"Apex Field Sport","ar","sport"));
test("Meridian Reed candidate preserves catalog and save identity",()=>candidate(22,"Meridian Reed","shotgun","reed"));
test("Apex Upland candidate preserves catalog and save identity",()=>candidate(23,"Apex Upland","shotgun","upland"));
test("Frontier Solo candidate preserves catalog and save identity",()=>candidate(24,"Frontier Solo","pistol","solo"));
test("Apex Marshguard candidate preserves catalog and save identity",()=>candidate(25,"Apex Marshguard","shotgun","marshguard"));
test("Meridian Ridge Air candidate preserves catalog and save identity",()=>candidate(26,"Meridian Ridge Air","air-rifle","ridgeair"));
test("Frontier Ridge Compact candidate preserves catalog and save identity",()=>candidate(27,"Frontier Ridge Compact","pistol","ridgecompact"));
test("Apex Summit candidate preserves catalog and save identity",()=>candidate(28,"Apex Summit","straight-pull","summit"));
test("Frontier Prairie Sport candidate preserves catalog and save identity",()=>candidate(29,"Frontier Prairie Sport","ar","prairie"));
test("Meridian Willow Fen candidate preserves catalog and save identity",()=>candidate(30,"Meridian Willow Fen","shotgun","willowfen"));
test("Apex Highmoor candidate preserves catalog and save identity",()=>candidate(31,"Apex Highmoor","shotgun","highmoor"));
test("Frontier Tidewater candidate preserves catalog and save identity",()=>candidate(32,"Frontier Tidewater","shotgun","tide"));
test("Meridian Horizon candidate preserves catalog and save identity",()=>candidate(33,"Meridian Horizon","pistol","horizon"));
test("Apex Canyon candidate preserves catalog and save identity",()=>candidate(34,"Apex Canyon","revolver","canyon"));
test("Frontier Pathfinder candidate preserves catalog and save identity",()=>candidate(35,"Frontier Pathfinder","revolver","pathfinder"));
test("Meridian Lookout candidate preserves catalog and save identity",()=>candidate(36,"Meridian Lookout","pistol","lookout"));
test("Frontier Mist candidate preserves catalog and save identity",()=>candidate(37,"Frontier Mist","air-rifle","mist"));
test("Apex Meadow candidate preserves catalog and save identity",()=>candidate(38,"Apex Meadow","air-rifle","meadow"));
test("Frontier Pioneer candidate preserves catalog and save identity",()=>candidate(39,"Frontier Pioneer","muzzleloader","pioneer"));
test("Apex Old Ridge candidate preserves catalog and save identity",()=>candidate(40,"Apex Old Ridge","muzzleloader","oldridge"));
test("Meridian Glacier candidate preserves catalog and save identity",()=>candidate(41,"Meridian Glacier","straight-pull","glacier"));
test("Frontier Lowland candidate preserves catalog and save identity",()=>candidate(42,"Frontier Lowland","straight-pull","lowland"));
test("Apex Foundry candidate preserves catalog and save identity",()=>candidate(43,"Apex Foundry","falling-block","foundry"));
test("Frontier Timberline candidate preserves catalog and save identity",()=>candidate(44,"Frontier Timberline","falling-block","timberline"));
test("Meridian Grassland candidate preserves catalog and save identity",()=>candidate(45,"Meridian Grassland","ar","grassland"));
test("Apex Outpost candidate preserves catalog and save identity",()=>candidate(46,"Apex Outpost","ar","outpost"));
test("Frontier Drift candidate preserves catalog and save identity",()=>candidate(47,"Frontier Drift","ar","drift"));
test("Meridian Copper Trail candidate preserves catalog and save identity",()=>candidate(48,"Meridian Copper Trail","revolver","copper"));
test("Apex Crest candidate preserves catalog and save identity",()=>candidate(49,"Apex Crest","shotgun","crest"));
test("all candidate identities retain distinct class ownership; future classes are not fabricated",()=>{
 const newIds=Object.entries(specialists).filter(([,m])=>m.prop).map(([id])=>Number(id));
 assert.deepEqual(newIds,[15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49]);
 assert.equal(new Set(newIds.map(id=>specialists[id].classId)).size,8);
 assert.deepEqual(equipmentClassModels("shotgun"),[8,22,23,25,30,31,32,49]);
 assert.deepEqual(equipmentClassModels("pistol"),[16,24,27,33,36]);
 assert.equal(rifles.length,50);
 assert.equal(new Set(rifles).size,50);
 assert.deepEqual(equipmentClassModels("spear"),[]);
 assert.deepEqual(equipmentClassModels("slingshot"),[]);
});
import {attachmentWorkspace,attachmentLook,commitAttachment} from "../src/v4AttachmentInventory.js";
test("all thirty-five candidate models have separate purchaseable visual workshop options",()=>{
 for(const [id,model] of Object.entries(specialists).filter(([,m])=>m.prop)){
  const g=Number(id),s=fresh(),a=s.freeHunt;a.credits=10000;a.xp=4000;assert.ok(buy(a,g));
  const slot=model.catalogGroup==="Handguns"?"grip":"stock",v=attachmentWorkspace(a,g,slot);
  assert.equal(v.cards.length,3);
  for(const part of v.cards.filter(c=>c.id!=="factory")){
   assert.ok(commitAttachment(a,g,slot,part.id,"buy"));
   assert.ok(commitAttachment(a,g,slot,part.id,"equip"));
   assert.equal(catalogProp(model.prop,true).setWorkshopLook(attachmentLook(a,g)).palette,true);
  }
  assert.deepEqual(restore(JSON.stringify(s)),s);
 }
});
