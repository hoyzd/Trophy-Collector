import test from "node:test";
import assert from "node:assert/strict";
import {careerGoals,claimLegacy,validLegacy,trophyId,moveDisplay,lodgeWalls,expandLodge,toggleHall,selectedHall,relatedTrophies,benchmark,earnPermit,selectTitle} from "../src/v4Legacy.js";
const id=n=>n.toString(16).padStart(32,"0"),sp={name:"Whitetail"},entry=(n,tier=0,coat="Natural")=>({spec:sp,g:{seed:id(n),tier,coat},r:{gun:0,c:0},mode:"Free Hunt"}),goals=e=>careerGoals(e,[sp],[[sp]],["Scout"],x=>x.r.c);
test("collection and regional claims pay once using actual distinct entries",()=>{
 const e=[entry(1),entry(2,1),entry(3,2),entry(3,2)],s={freeHunt:{credits:0}},g=goals(e);
 assert.equal(claimLegacy(s,g,"collection-Whitetail"),true);assert.equal(claimLegacy(s,g,"collection-Whitetail"),false);assert.equal(claimLegacy(s,g,"region-0"),true);assert.equal(s.freeHunt.credits,1650);assert.equal(validLegacy(s,e,g),true);
 assert.equal(claimLegacy(s,g,"harvest-50"),false);
});
test("lodge expansion and moving display preserve unique stable identities",()=>{
 const s={freeHunt:{credits:6000}},e=[entry(1),entry(2)],a=trophyId(e[0]);
 assert.equal(moveDisplay(s,e,0,a),true);assert.equal(moveDisplay(s,e,1,a),true);assert.equal(lodgeWalls(s)[0],null);
 assert.equal(expandLodge(s),true);assert.equal(expandLodge(s),false);assert.equal(lodgeWalls(s).length,16);assert.equal(lodgeWalls(s)[1],a);assert.equal(s.freeHunt.credits,0);assert.equal(validLegacy(s,e,goals(e)),true);
});
test("custom Hall pins are bounded and persistent; automatic selection is fallback",()=>{
 const s={freeHunt:{credits:0}},e=Array.from({length:12},(_,i)=>entry(i+1));assert.equal(selectedHall(s,e,e.slice(0,10)).length,10);
 for(let i=0;i<10;i++)assert.equal(toggleHall(s,e,trophyId(e[i])),true);
 assert.equal(toggleHall(s,e,trophyId(e[10])),false);assert.equal(toggleHall(s,e,trophyId(e[0])),true);
 assert.equal(selectedHall(s,e,[]).length,9);assert.equal(validLegacy(s,e,goals(e)),true);
});
test("actual family matches and explicitly simulated benchmarks",()=>{
 const e=[entry(1),entry(2)];assert.equal(relatedTrophies(e,{x:{seed:id(2),parents:[id(1),id(9)]}}).length,1);assert.equal(benchmark(sp,[90,12,54]).worldKg,135);
});
test("career title and prestige authorization require actual achievements",()=>{
 const s={freeHunt:{credits:0}},e=Array.from({length:50},(_,i)=>entry(i+1)),g=goals(e);
 assert.equal(earnPermit(s,goals(e.slice(0,3))),false);assert.equal(earnPermit(s,g),true);assert.equal(earnPermit(s,g),false);
 assert.equal(selectTitle(s,g,"Collector"),true);assert.equal(selectTitle(s,g,"Master Collector"),false);assert.equal(validLegacy(s,e,g),true);
});
