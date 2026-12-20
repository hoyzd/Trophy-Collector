import test from "node:test";
import assert from "node:assert/strict";
import {trophyLaunch,settleTrophy} from "../src/v4TrophyAward.js";
import {migrateCampaignSave,storeCampaignAward} from "../src/v4CampaignSave.js";
const defs=[{id:"ohio",gates:Array.from({length:5},(_,i)=>({contracts:Array.from({length:8},(_,j)=>"c"+i+"-"+j),trophy:"t"+i}))}];
const entry={id:"t0",regionId:"ohio",region:7,identity:"copper-king"};
const initial=migrateCampaignSave({version:2,freeHunt:{}},defs);
const ready=defs[0].gates[0].contracts.reduce((s,id)=>storeCampaignAward(s,defs,"ohio","contract",id),initial);
const launch=trophyLaunch(ready,defs,entry,"session");
const proof={sessionId:"session",region:7,trophyId:"t0",identity:"copper-king",dedicated:true,confirmed:true,recovered:true};
test("trophy encounter cannot launch before all eight contracts",()=>{
 assert.equal(trophyLaunch(initial,defs,entry,"session"),null);
 assert.equal(launch.identity,"copper-king");
});
test("only the exact confirmed dedicated recovered trophy can settle",()=>{
 for(const change of [{identity:"other"},{sessionId:"old"},{region:6},{trophyId:"t1"},{dedicated:false},{confirmed:false},{recovered:false},{protected:true},{archive:true}])
   assert.equal(settleTrophy(ready,defs,entry,launch,{...proof,...change}),null);
 const next=settleTrophy(ready,defs,entry,launch,proof);
 assert.deepEqual(next.v4Campaign.receipts.ohio.trophies,["t0"]);
 assert.equal(settleTrophy(next,defs,entry,launch,proof),null);
});
