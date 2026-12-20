import test from "node:test";
import assert from "node:assert/strict";
import {physicalQuality} from "../src/v4GeometryGenetics.js";
const traits={build:.5,beam:.5,mass:.5,width:.5,potential:.5};
test("ordinary physical growth is modest, with a continuous exceptional upper tail",()=>{
 const q=physicalQuality(traits);
 assert.equal(q>0&&q<.25,true);
 assert.equal(physicalQuality({...traits,potential:.99})>q,true);
 assert.equal(physicalQuality({...traits,potential:.99})<=1,true);
 assert.equal(physicalQuality({...traits,beam:.8})>q,true);
});
