import test from "node:test";
import assert from "node:assert/strict";
import {missionCapability} from "../src/v4MissionCapability.js";
const mission={objective:{requirements:[{kind:"sighting",where:{species:"Whitetail",minAge:5,site:1},distinctBy:"animalId"}]}};
test("unverified hooks or missing actual fields cannot expose a mission",()=>{
 const c={sighting:{verified:true,fields:["species","site","animalId"]}};
 assert.equal(missionCapability(mission,c).ready,false);
 assert.deepEqual(missionCapability(mission,c).missing[0].fields,["age"]);
 assert.equal(missionCapability(mission,{sighting:{verified:true,fields:["species","site","animalId","age"]}}).ready,true);
});
test("alternative objectives and protected surveys report unavailable mechanics",()=>{
 const m={objective:{any:true,protect:["Whitetail"],requirements:[{kind:"sighting",where:{}},{kind:"track",where:{species:"Whitetail"}}]}};
 const c={sighting:{verified:true,fields:[]}};
 assert.equal(missionCapability(m,c).ready,false);
 const p=missionCapability(m,{...c,protectedSurvey:true});
 assert.equal(p.ready,true);assert.equal(p.alternativesReady,false);
});
