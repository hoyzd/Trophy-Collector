import test from "node:test";
import assert from "node:assert/strict";
import {legendDefinitions,legendAvailability} from "../src/v4LegendDefinitions.js";
const survivor=legendDefinitions[0];
const model={identity:survivor.bossIdentity,playable:true,confirmedMarks:survivor.marks};
test("Survivor needs real broken-arrow details and a playable bow before exposure",()=>{
 assert.equal(legendAvailability(survivor.id,{model,gearRegistry:[],sceneReady:true,storyReady:true}).available,false);
 const ready={model,gearRegistry:[{id:"compound-bow",playable:true}],sceneReady:true,storyReady:true};
 assert.equal(legendAvailability(survivor.id,ready).available,true);
 assert.equal(legendAvailability(survivor.id,{...ready,model:{...model,confirmedMarks:["healed-shoulder"]}}).available,false);
});
test("Protector and Maneater remain optional and cannot be mistaken for White Ghost",()=>{
 assert.equal(legendDefinitions.filter(d=>d.required).length,1);
 assert.equal(legendDefinitions.some(d=>d.id==="ohio.white-ghost"),false);
 assert.equal(legendAvailability("ohio.white-ghost"),null);
});
