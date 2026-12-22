import * as T from "../vendor/three.module.min.js";
import test from "node:test";
import assert from "node:assert/strict";
import {makeEdgeProbe} from "./phase7-rig-review.js";
test("browser vertex probe reports actual stretched surface, not pose labels or file metadata",()=>{
 const geometry=new T.BoxGeometry(1,1,1),mesh=new T.Mesh(geometry),probe=makeEdgeProbe(mesh);
 const base=probe();assert.equal(base.edgeStretchP99,1);assert.equal(base.requiresRepair,false);
 mesh.getVertexPosition=(i,out)=>out.fromBufferAttribute(geometry.attributes.position,i).multiplyScalar(2);
 const stretch=probe();assert.equal(stretch.edgeStretchP99,2);assert.equal(stretch.requiresRepair,true);
 assert.ok(Object.values(stretch.zoneStretchP99).some(v=>v===2));geometry.dispose();
});
