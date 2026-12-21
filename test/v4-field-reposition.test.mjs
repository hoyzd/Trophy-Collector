import test from "node:test";import assert from "node:assert/strict";
import {renderedFieldHeight,terrainOccludes} from "../src/v4TerrainSightline.js";
import {lateralLimit,lateralStep} from "../src/v4FieldReposition.js";
test("terrain ray detects a ridge and leaves clear lanes open",()=>{
 const ridge=x=>x>9&&x<15?4:0;
 assert.equal(terrainOccludes(ridge,{x:0,y:1.5,z:0},{x:1,y:0,z:0},25),true);
 assert.equal(terrainOccludes(()=>0,{x:0,y:1.5,z:0},{x:1,y:0,z:0},25),false);
 assert.equal(renderedFieldHeight((x,z)=>x+z,5.3,-12.7),5.3-12.7);
});
test("stands remain fixed, blinds have a smaller movement envelope and obstacles stop walking",()=>{
 const habitat={half:100};assert.equal(lateralLimit({habitat,cover:"stand"}),0);assert.equal(lateralLimit({habitat,cover:"blind"}),2.4);
 assert.equal(lateralLimit({habitat,scripted:true}),0);assert.equal(lateralLimit({habitat}),12);
 assert.equal(lateralStep(0,1,.1,{limit:12,obstacles:[{x:.3,z:0,r:1}]}),0);
 assert.equal(lateralStep(11.95,1,.1,{limit:12}),12);
 assert.equal(lateralStep(0,-1,.1,{limit:12,water:()=>true}),0);
});
