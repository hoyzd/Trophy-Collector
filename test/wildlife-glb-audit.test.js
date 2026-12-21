import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {auditWildlifeGlb} from "../dev/wildlife-glb-audit.mjs";
function corruptGlb(bytes,change){const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),end=20+v.getUint32(12,true);let str="";for(let i=20;i<end;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,Math.min(end,i+8192)));const doc=JSON.parse(str),binary=Uint8Array.from(bytes.subarray(end+8));change(doc,binary);const json=JSON.stringify(doc),n=(json.length+3)&~3,out=new Uint8Array(28+n+binary.length),o=new DataView(out.buffer);o.setUint32(0,0x46546c67,true);o.setUint32(4,2,true);o.setUint32(8,out.length,true);o.setUint32(12,n,true);o.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+n);for(let i=0;i<json.length;i++)out[20+i]=json.charCodeAt(i);o.setUint32(20+n,binary.length,true);o.setUint32(24+n,0x004e4942,true);out.set(binary,28+n);return out}
const assets=["okapi","elk","giraffe","moose","ostrich"];
const read=name=>readFileSync(new URL("../src/assets/"+name+".glb",import.meta.url));
for(const name of assets)test(name+" imported rig has valid geometry and skin weights",()=>{const stats=auditWildlifeGlb(read(name));assert.ok(stats.weightedJoints>=2);});
const sample=read("moose");
const cases=[
["missing skin",d=>{d.skins=[]}],
["duplicate joint",d=>{d.skins[0].joints[1]=d.skins[0].joints[0]}],
["bad joint node",d=>{d.skins[0].joints[0]=d.nodes.length}],
["external texture",d=>{d.images[0].uri="external.png"}],
["external buffer",d=>{d.buffers[0].uri="external.bin"}],
["unsupported extension",d=>{d.extensionsRequired=["UNKNOWN"]}],
["out of range view",d=>{d.bufferViews[0].byteLength=1e8}],
["invalid scene",d=>{d.scene=d.scenes.length}],
["bad scene root",d=>{d.scenes[d.scene??0].nodes=[d.nodes.length]}],
["node cycle",d=>{d.nodes[0].children=[0]}],
["bad child",d=>{d.nodes[0].children=[d.nodes.length]}],
["nontriangle mode",d=>{d.meshes[0].primitives[0].mode=1}],
["missing positions",d=>{delete d.meshes[0].primitives[0].attributes.POSITION}],
["missing weights",d=>{delete d.meshes[0].primitives[0].attributes.WEIGHTS_0}],
["missing joints",d=>{delete d.meshes[0].primitives[0].attributes.JOINTS_0}],
["missing indices",d=>{delete d.meshes[0].primitives[0].indices}],
["wrong weight type",d=>{d.accessors[d.meshes[0].primitives[0].attributes.WEIGHTS_0].type="VEC3"}],
["wrong vertex count",d=>{d.accessors[d.meshes[0].primitives[0].attributes.WEIGHTS_0].count--}],
["bad accessor offset",d=>{d.accessors[d.meshes[0].primitives[0].attributes.POSITION].byteOffset=1e8}],
["invalid bind count",d=>{d.accessors[d.skins[0].inverseBindMatrices].count--}],
["invalid joint data",(d,b)=>{const a=d.accessors[d.meshes[0].primitives[0].attributes.JOINTS_0],v=d.bufferViews[a.bufferView];b[(v.byteOffset??0)+(a.byteOffset??0)]=255}],
["nonfinite weight",(d,b)=>{const a=d.accessors[d.meshes[0].primitives[0].attributes.WEIGHTS_0],v=d.bufferViews[a.bufferView];new DataView(b.buffer,b.byteOffset,b.byteLength).setFloat32((v.byteOffset??0)+(a.byteOffset??0),NaN,true)}],
["nonfinite position",(d,b)=>{const a=d.accessors[d.meshes[0].primitives[0].attributes.POSITION],v=d.bufferViews[a.bufferView];new DataView(b.buffer,b.byteOffset,b.byteLength).setFloat32((v.byteOffset??0)+(a.byteOffset??0),Infinity,true)}],
["out of range index",(d,b)=>{const a=d.accessors[d.meshes[0].primitives[0].indices],v=d.bufferViews[a.bufferView],o=(v.byteOffset??0)+(a.byteOffset??0);b[o]=255;b[o+1]=255;if(a.componentType===5125){b[o+2]=255;b[o+3]=255}}],
["unnormalized weights",(d,b)=>{const a=d.accessors[d.meshes[0].primitives[0].attributes.WEIGHTS_0],v=d.bufferViews[a.bufferView],o=(v.byteOffset??0)+(a.byteOffset??0);b.fill(0,o,o+16)}]
];
const expected=["rig missing","joint count","joint node","embedded textures","embedded buffer","unsupported asset","buffer view range","scene reference","scene node","duplicate node parent","child reference","nontriangle primitive","accessor reference","accessor reference","accessor reference","accessor reference","accessor format","skin vertex count","accessor range","inverse bind count","joint outside skin","invalid weight","nonfinite position","index outside vertex range","unnormalized weights"];
for(const [i,[name,change]] of cases.entries())test("reject corrupted rig: "+name,()=>{assert.throws(()=>auditWildlifeGlb(corruptGlb(sample,change)),{message:expected[i]});assert.ok(auditWildlifeGlb(sample).weightedJoints>=2,"source fixture must remain pristine");});
