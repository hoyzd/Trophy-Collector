import test from "node:test";
import assert from "node:assert/strict";
import {fresh,species} from "../src/game.js";
import {fieldSupplies,scopeFits} from "../src/supplies.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
import {expansionGearMatches,expansionGearOptions} from "../src/v4ExpansionGear.js";
import {expansionFieldKit} from "../src/v4ExpansionLaunch.js";
import {effectiveness} from "../src/free.js";
import {lateralLimit,lateralStep} from "../src/v4FieldReposition.js";

const item=id=>fieldSupplies.find(i=>i.id===id);
const mule=species.find(s=>s.name==="Mule");
test("wooded stands and open-position gear use actual reviewed habitat settings",()=>{
 const wooded=expansionSiteForSlot(8,0),open=Array.from({length:6},(_,i)=>expansionSiteForSlot(14,i)).find(f=>f.treeCount<20);
 assert.ok(wooded.treeCount>=20&&open);
 assert.ok(expansionGearMatches(item("stand1"),8,0,mule));
 assert.equal(expansionGearMatches(item("stand1"),14,open.site,mule),false);
 assert.ok(expansionGearMatches(item("blind1"),14,open.site,mule));
 assert.ok(expansionGearMatches(item("range1"),14,open.site,mule));
 assert.ok(effectiveness([item("stand1")],8,mule,0)>0);
 assert.equal(effectiveness([item("stand1")],14,mule,open.site),0);
 assert.equal(expansionGearMatches(item("blind1"),8,6,mule),false);
});
test("owned gear menu and final field kit use the existing exact model-specific optic catalog",()=>{
 const account=fresh().freeHunt;
 account.gear[5]=[0,0,0,0];account.stock.stand1=account.stock.blind1=account.stock.scope1=account.stock.scope2=1;
 const options=expansionGearOptions(account,8,0,5,[mule]);
 const scope=options.find(g=>g.slot==="scope");
 assert.deepEqual(scope.items.map(i=>i.id),["scope1"]);
 assert.equal(scopeFits(5,"scope2"),false);
 assert.equal(expansionFieldKit(account,8,[mule],["scope2"],5,0),null);
 assert.deepEqual(expansionFieldKit(account,8,[mule],["scope1","stand1"],5,0).map(i=>i.id),["scope1","stand1"]);
 assert.equal(expansionFieldKit(account,8,[mule],["stand1","blind1"],5,0),null);
 assert.equal(expansionFieldKit(account,8,[mule],["scope1"],5,6),null);
});
test("shared physical shift obeys stand, blind and terrain bounds",()=>{
 const field=expansionSiteForSlot(8,0),stand=lateralLimit({habitat:field,cover:"stand"}),blind=lateralLimit({habitat:field,cover:"blind"}),open=lateralLimit({habitat:field});
 assert.equal(stand,0);assert.equal(blind,2.4);assert.ok(open>blind);
 let x=0;for(let i=0;i<200;i++)x=lateralStep(x,1,.1,{limit:blind});
 assert.ok(Math.abs(x-blind)<1e-9);
 assert.equal(lateralStep(0,1,.1,{limit:open,water:()=>true}),0);
 assert.equal(lateralStep(0,1,.1,{limit:open,obstacles:[{x:.4,z:0,r:1}]}),0);
});
