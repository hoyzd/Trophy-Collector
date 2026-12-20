import test from "node:test";
import assert from "node:assert/strict";
import {shedProof} from "../src/v4ShedProof.js";
const item={genes:{seed:"buck"},species:"Whitetail",side:-1,season:2,c:7,site:1};
const c={sessionId:"s",region:7,site:1};
test("uncollected shed cannot complete a contract",()=>{
 assert.equal(shedProof({ground:[item],sheds:[]},item,c),null);
 assert.equal(shedProof({sheds:[{...item,date:1}]},item,c).animalId,"buck");
});
test("paired sides and different years receive distinct evidence identities",()=>{
 const right={...item,side:1},next={...item,season:3};
 const world={sheds:[item,right,next].map(x=>({...x,date:1}))};
 assert.equal(new Set([item,right,next].map(x=>shedProof(world,x,c).evidenceId)).size,3);
 assert.equal(shedProof(world,item,{...c,site:2}),null);
});
