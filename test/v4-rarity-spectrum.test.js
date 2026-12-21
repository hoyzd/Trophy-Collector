import test from "node:test";
import assert from "node:assert/strict";
import {rarities,trophyRarities,trophyTier,trophyBonus} from "../src/genetics.js";
const e=(tier,score)=>({spec:{name:"Whitetail"},mode:"Free Hunt",r:{},g:{tier,score,farmRack:2,feature:"Antler",metrics:{points:10}}});
test("all eight display tiers retain five stored tiers",()=>{
 assert.equal(rarities.length,5);assert.equal(trophyRarities.length,8);
 for(const [tier,score,expected] of [[0,80,0],[1,100,1],[2,150,2],[3,200,3],[4,249,4],[4,250,5],[4,300,6],[4,350,7]])assert.equal(trophyTier(e(tier,score)),expected);
 for(const x of [{boss:true},{r:{legend:"white"}},{r:{side:1}},{mode:"Field trial"},{spec:{name:"Elk"}}])assert.equal(trophyTier({...e(4,449),...x}),4);
 assert.deepEqual(trophyBonus(e(4,350)),{credits:5,xp:3});
});
