import test from "node:test";
import assert from "node:assert/strict";
import {visitorCapacityStep,visitorRigBudget} from "../src/v4Habitat.js";
const simulate=(state,count,dt=.016,n=510,options={})=>{
 for(let i=0;i<n;i++)state=visitorCapacityStep(state,{dt,count,...options});
 return state;
};
test("only sustained fast frames under actual herd load increase capacity",()=>{
 const start={ceiling:16,stable:0};
 assert.equal(simulate(start,4).ceiling,16);
 assert.equal(simulate(start,16,.04).ceiling,16);
 assert.equal(simulate(start,16,.016,510,{focused:true}).ceiling,16);
 const stage=simulate(start,16);
 assert.equal(stage.ceiling,20);
 assert.equal(simulate(stage,16).ceiling,20);
 const higher=simulate(stage,20);
 assert.equal(higher.ceiling,24);
 assert.equal(simulate(higher,24).ceiling,24);
 assert.equal(visitorRigBudget(0,false,higher.ceiling),24);
 let peak=higher;
 for(const count of [24,28,32,36])peak=simulate(peak,count,.016,760);
 assert.equal(peak.ceiling,40);
 assert.equal(visitorRigBudget(0,false,peak.ceiling),40);
 assert.equal(simulate(higher,24,.028,900).ceiling,24);
});
test("pressure immediately limits admission, rather than removing already present wildlife",()=>{
 const high={ceiling:24,stable:8};
 assert.equal(visitorCapacityStep(high,{dt:.06,count:24,pressure:10}).ceiling,16);
 assert.equal(visitorRigBudget(10,false,24),10);
 assert.equal(visitorRigBudget(18,true,24),8);
 assert.equal(visitorCapacityStep(high,{dt:.016,count:24,limited:true}).stable,0);
});
