import assert from "node:assert/strict";
import test from "node:test";
import {auditAuthoredAnimations} from "../dev/wildlife-glb-audit.mjs";
function fixture(mode="LINEAR"){
  const doc={nodes:[{}],animations:[{samplers:[{input:0,output:1,interpolation:mode}],channels:[{sampler:0,target:{node:0,path:"rotation"}}]}]};
  const times=[[0],[1]],values=mode==="CUBICSPLINE"?[[0,0,0,0],[0,0,0,1],[0,0,0,0],[0,0,0,0],[0,0,1,0],[0,0,0,0]]:[[0,0,0,1],[0,0,1,0]];
  const read=(i,type)=>{const a=[times,values][i];assert.ok(a);assert.equal(a[0].length,type==="SCALAR"?1:4);return {a:{count:a.length},n:a[0].length,read:(r,c)=>a[r][c]}};
  return {doc,times,values,run:()=>auditAuthoredAnimations(doc,read,new Set([0]))};
}
for(const mode of ["LINEAR","STEP","CUBICSPLINE"])test("valid "+mode+" rotation",()=>assert.deepEqual(fixture(mode).run(),{authoredClips:1,animatedChannels:1}));
const cases=[
["duplicate time",f=>{f.times[1][0]=0},"animation times not strictly increasing"],
["negative time",f=>{f.times[0][0]=-1},"animation times not strictly increasing"],
["nonfinite time",f=>{f.times[1][0]=NaN},"animation times not strictly increasing"],
["nonfinite value",f=>{f.values[0][0]=Infinity},"nonfinite animation value"],
["zero quaternion",f=>{f.values[0][3]=0},"animation quaternion not normalized"],
["count mismatch",f=>{f.values.pop()},"animation keyframe count"],
["missing sampler",f=>{f.doc.animations[0].channels[0].sampler=9},"animation sampler reference"],
["unreachable node",f=>{f.doc.animations[0].channels[0].target.node=1},"animation target node"],
["duplicate target",f=>{f.doc.animations[0].channels.push(f.doc.animations[0].channels[0])},"duplicate animation target"],
["unsupported interpolation",f=>{f.doc.animations[0].samplers[0].interpolation="SPLINE"},"animation interpolation"],
["matrix node",f=>{f.doc.nodes[0].matrix=[]},"animated matrix node"],
["invalid path",f=>{f.doc.animations[0].channels[0].target.path="color"},"animation target path"],
["empty animation",f=>{f.doc.animations[0].channels=[]},"empty animation"]
];
for(const [name,change,expected] of cases)test("reject "+name,()=>{const f=fixture();change(f);assert.throws(f.run,{message:expected});});
test("procedural-only rig accepted without authored clips",()=>assert.deepEqual(auditAuthoredAnimations({nodes:[]},()=>{throw Error("unexpected accessor")},new Set()),{authoredClips:0,animatedChannels:0}));
test("morph target weights validate scalar count",()=>{
  const doc={nodes:[{mesh:0}],meshes:[{primitives:[{targets:[{},{}]}]}],animations:[{samplers:[{input:0,output:1}],channels:[{sampler:0,target:{node:0,path:"weights"}}]}]};
  const values=[[0,1],[0,1,0.5,0.5]];
  const reader=(i,type)=>{assert.equal(type,"SCALAR");return {a:{count:values[i].length},n:1,read:r=>values[i][r]}};
  assert.deepEqual(auditAuthoredAnimations(doc,reader,new Set([0])),{authoredClips:1,animatedChannels:1});
  values[1].pop();assert.throws(()=>auditAuthoredAnimations(doc,reader,new Set([0])),{message:"animation keyframe count"});
});
