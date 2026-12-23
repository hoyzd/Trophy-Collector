import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {captureSettledPose,restoreSettledPose,validSettledPose} from "../src/v4SettledPose.js";
function actor(){
 const root=new T.Group(),spine=new T.Bone(),leg=new T.Bone();
 spine.name="Spine";leg.name="FrontLowerLeft";root.add(spine);spine.add(leg);
 root.position.set(3,1.42,-28);root.rotation.set(1.53,.76,.04,"YXZ");
 spine.position.set(.2,.4,.1);leg.rotation.z=-.85;
 return {root,bodyVersion:"mule-1",mode:"down",hp:0,settled:true};
}
test("settled corpse pose round trips root elevation, orientation and bone transforms separately",()=>{
 const a=actor(), anchor={x:3,z:-28,yaw:.76},p=captureSettledPose(a);
 assert.ok(validSettledPose(p,a.bodyVersion,anchor));
 assert.deepEqual(JSON.parse(JSON.stringify(p)),p);
 const b=actor();b.root.position.y=0;b.root.rotation.set(0,0,0,"XYZ");b.root.children[0].position.set(0,0,0);b.root.children[0].children[0].rotation.z=0;b.settled=false;
 assert.ok(restoreSettledPose(b,p,anchor));assert.ok(b.settled);
 assert.deepEqual(captureSettledPose(b),p);
});
test("wrong rig, unsafe values, duplicate or missing bones and living state cannot restore",()=>{
 const a=actor(),anchor={x:3,z:-28,yaw:.76},p=captureSettledPose(a);
 for(const invalid of [{...p,rig:"buck-1"},{...p,y:99999},{...p,rotation:[1.53,.76,.04,"wrong"]},{...p,rotation:[1.53,2,.04,"YXZ"]},{...p,bones:[p.bones[0],p.bones[0]]}]){
  assert.equal(validSettledPose(invalid,a.bodyVersion,anchor),false);
  assert.equal(restoreSettledPose(a,invalid,anchor),false);
 }
 const b=actor();b.root.children[0].children[0].name="Different";b.root.position.y=0;b.settled=false;
 assert.equal(restoreSettledPose(b,p,anchor),false);assert.equal(b.root.position.y,0);assert.equal(b.settled,false);
 a.hp=2;assert.equal(captureSettledPose(a),null);assert.equal(restoreSettledPose(a,p,anchor),false);
 a.hp=0;a.settled=false;assert.equal(captureSettledPose(a),null);
});

test("reloaded normalized quaternion roundoff does not replace the immutable settled snapshot",async()=>{
 const {equivalentSettledPose}=await import("../src/v4SettledPose.js"),a=actor(),p=captureSettledPose(a),next=structuredClone(p);
 // Quantization of a normalized restored quaternion may move one component
 // a single last decimal unit; an actual pose edit must still be refused.
 next.bones[1][6]+=.00001;
 assert.ok(equivalentSettledPose(p,next));
 next.bones[1][6]+=.001;assert.equal(equivalentSettledPose(p,next),false);
});
