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

import {careerGoals,claimLegacy,validLegacy} from "../src/v4Legacy.js";
import {collectionBook,hallOfFame} from "../src/v4RecordBooks.js";
const spec={name:"Whitetail"};
const natural=(tier,score,i)=>{const x=e(tier,score);return {...x,key:"f"+i,r:{gun:0},g:{...x.g,seed:i.toString(16).padStart(32,"0"),coat:"Natural"}}};
test("eight natural rarity milestones count distinct saved individuals and claim once",()=>{
 const list=[80,100,150,200,249,250,300,350].map((score,i)=>natural(Math.min(i,4),score,i+1));
 const goals=careerGoals(list,[spec],[[spec]],["Rifle"],()=>0);
 const g=goals.find(g=>g.id==="rarity-spectrum");assert.equal(g.count,8);assert.ok(g.done);
 assert.equal(collectionBook(list,[spec])[0].tiers.length,8);
 assert.equal(hallOfFame(list)[0].g.score,350);
 const state={freeHunt:{credits:0}};
 assert.equal(claimLegacy(state,goals,g.id),true);assert.equal(claimLegacy(state,goals,g.id),false);assert.equal(state.freeHunt.credits,g.reward);
 assert.equal(validLegacy(state,list,goals),true);
 const incomplete=careerGoals([...list.slice(0,7),{...list[7],boss:true}],[spec],[[spec]],["Rifle"],()=>0);
 assert.equal(incomplete.find(g=>g.id==="rarity-spectrum").done,false);
});
