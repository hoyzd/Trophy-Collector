import test from "node:test";
import assert from "node:assert/strict";
import {fresh,buy} from "../src/game.js";
import {partCategories,partView,partDifferences,renderPartWorkspace} from "../src/v4AttachmentWorkspace.js";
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
