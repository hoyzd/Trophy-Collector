import test from "node:test";
import assert from "node:assert/strict";
import {supplyOffer,emptyStock,supplies} from "../src/inventory.js";
import {upgradeWorkspace,renderUpgradeWorkspace} from "../src/v4ArmoryUpgrades.js";
import {cost} from "../src/game.js";
const wallet=()=>({harvests:[],stock:emptyStock(),gear:[[0,0,0,0]],gun:0,xp:0,credits:0});
test("equipment offers quote actual deficits and never change inventory",()=>{
 const a=wallet(), item=supplies.find(i=>i.id==="scope2"); a.stock.scope1=1;
 const before=JSON.stringify(a),v=supplyOffer(a,item);
 assert.equal(v.owned,0);assert.equal(v.xpMissing,item.xp);assert.equal(v.creditsMissing,item.price);
 assert.equal(v.ownedAlternative,"Ridge variable scope");assert.equal(v.available,false);
 assert.equal(JSON.stringify(a),before);
 a.xp=item.xp;a.credits=item.price;assert.equal(supplyOffer(a,item).available,true);
 a.stock.scope2=1;assert.equal(supplyOffer(a,item).action,"Owned");
});
test("upgrade previews show full sequential cost without allowing tier skips",()=>{
 const a=wallet(),v=upgradeWorkspace(a,0,"power",3);
 const total=[0,1,2].reduce((sum,n)=>sum+cost({...a,gear:[[n,0,0,0]]},0,0),0);
 assert.equal(v.candidate.pathCost,total);assert.equal(v.candidate.action,"prerequisite");
 assert.ok(renderUpgradeWorkspace(v).includes(total.toLocaleString("en-US")+" CR total"));
 assert.ok(renderUpgradeWorkspace(upgradeWorkspace(a,0,"power",1)).includes("CR short"));
 assert.deepEqual(a.gear,[[0,0,0,0]]);
});
