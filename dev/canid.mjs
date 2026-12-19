// node dev/canid.mjs path/to/5d55506494e5460eaadf04370e07cd5c.glb
// Repack Roo's specific CC BY 4.0 asset. See src/story/README.md.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const b=readFileSync(process.argv[2]);
assert.equal(createHash("sha256").update(b).digest("hex"),"ca246b922b4f3ffed0a67b8a9e44126e37859c5ab5e3f85d31d5ea8aca10b232");
const n=b.readUInt32LE(12),doc=JSON.parse(b.toString("utf8",20,20+n)),bin=b.subarray(28+n);
assert.equal(doc.materials.pop().name,"Wolf_Fur");
doc.images.pop();doc.textures.pop();doc.meshes.pop();
delete doc.nodes.find(o=>o.mesh===4).mesh;
delete doc.nodes.find(o=>o.name==="Wolf_obj_body_0").skin;
doc.animations=doc.animations.filter(a=>/Idle|Walk|Run|creep/.test(a.name));
const views=[],accessors=[],chunks=[],seen=new Map();
let bytes=0;
function slice(index,start,length){
  const view=doc.bufferViews[index],offset=(view.byteOffset||0)+start;
  const size=length??view.byteLength;
  assert.ok(size+start<=view.byteLength);
  const key=offset+"/"+size;
  if(seen.has(key))return seen.get(key);
  const pad=(4-size%4)%4;
  chunks.push(bin.subarray(offset,offset+size),Buffer.alloc(pad));
  views.push({...view,byteOffset:bytes,byteLength:size});
  bytes+=size+pad;
  seen.set(key,views.length-1);
  return views.length-1;
}
const saved=new Map();
function keep(i){
  if(saved.has(i))return saved.get(i);
  const a=doc.accessors[i];
  const length=({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type]*({5123:2,5125:4,5126:4})[a.componentType];
  assert.equal(doc.bufferViews[a.bufferView].byteStride??length,length);
  const v=slice(a.bufferView,a.byteOffset??0,length*a.count);
  accessors.push({...a,bufferView:v,byteOffset:0});
  saved.set(i,accessors.length-1);
  return accessors.length-1;
}
for(const m of doc.meshes)for(const p of m.primitives){
  for(const attr in p.attributes)p.attributes[attr]=keep(p.attributes[attr]);
  p.indices=keep(p.indices);
}
for(const skin of doc.skins)skin.inverseBindMatrices=keep(skin.inverseBindMatrices);
for(const a of doc.animations)for(const s of a.samplers){
  s.input=keep(s.input);s.output=keep(s.output);
}
for(const img of doc.images)img.bufferView=slice(img.bufferView,0);
doc.accessors=accessors;doc.bufferViews=views;doc.buffers=[{byteLength:bytes}];
const json=JSON.stringify(doc),data=Buffer.from(json+" ".repeat((4-Buffer.byteLength(json)%4)%4));
const u32=i=>{const s=Buffer.alloc(4);s.writeUInt32LE(i);return s};
const out=Buffer.concat([b.subarray(0,8),u32(28+data.length+bytes),u32(data.length),Buffer.from("JSON"),data,u32(bytes),Buffer.from("BIN\0"),...chunks]);
writeFileSync(new URL("../src/story/canis.glb",import.meta.url),out);
console.log(out.length,doc.meshes.reduce((n,m)=>n+accessors[m.primitives[0].indices].count/3,0),"triangles");
