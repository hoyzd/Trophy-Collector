import assert from "node:assert/strict";
import test from "node:test";
import {pronghornSheathStage,pronghornSheathPair} from "../src/v4ExpansionPronghorn.js";
import {measure} from "../src/trophy.js";
const roots={[-1]:[-3,6,-5],[1]:[-3,6,5]},g={month:8,sex:"Male",development:37,girth:1,curve:1,symmetry:.93,maturity:1};
test("pronghorn annual sheath uses measured main horn and distinct true forward prongs",()=>{
 const p=pronghornSheathPair(g,roots);assert.equal(p.length,4);
 assert.equal(measure(p).length,37);assert.equal(measure(p).points,2);
 for(const side of [-1,1]){
  const horn=p.find(x=>x.side===side&&x.kind==="Horn"),prong=p.find(x=>x.side===side&&x.kind==="Prong");
  assert.deepEqual(horn.path[0],roots[side]);assert.deepEqual(prong.path[0],horn.path[24]);
  assert.ok(prong.path.at(-1)[0]>prong.path[0][0]);
 }
 assert.deepEqual(pronghornSheathPair({...g,month:11},roots),[]);
 assert.ok(measure(pronghornSheathPair({...g,month:3},roots)).length<37);
});
test("female sheath respects distinct size and absent expression; juveniles do not grow adult prongs",()=>{
 assert.deepEqual(pronghornSheathPair({...g,sex:"Female",hasSheaths:false},roots),[]);
 const p=pronghornSheathPair({...g,sex:"Female",hasSheaths:true},roots);
 assert.equal(p.length,2);assert.ok(measure(p).length<=5);
 assert.equal(pronghornSheathPair({...g,maturity:.2},roots).length,2);
 assert.equal(pronghornSheathStage(12,"Male"),null);
});
import {generate} from "../dev/authoredWildlife.mjs";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
test("authored Pronghorn has one connected hornless anatomical surface and an articulated review skeleton",()=>{
 const {bytes,stats}=generate("Pronghorn"),again=generate("Pronghorn");
 const digest=b=>createHash("sha256").update(b).digest("hex");
 assert.equal(digest(bytes),digest(again.bytes));
 const manifest=JSON.parse(readFileSync(new URL("../dev/model-intake/pronghorn-original-manifest.json",import.meta.url)));
 assert.equal(digest(bytes),manifest.sha256);assert.equal(manifest.reviewOnly,true);assert.equal(manifest.liveRegistration,false);
 assert.equal(stats.joints,19);assert.ok(stats.triangles>=20000&&stats.triangles<=48000);
 const buf=Buffer.from(bytes),len=buf.readUInt32LE(12),doc=JSON.parse(buf.subarray(20,20+len).toString()),bin=28+len;
 const m=doc.meshes[0].primitives[0],ix=doc.accessors[m.indices],view=doc.bufferViews[ix.bufferView],first=bin+(view.byteOffset??0)+(ix.byteOffset??0);
 const parent=Array.from({length:stats.vertices},(_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i};
 for(let j=0;j<ix.count;j+=3){const a=buf.readUInt16LE(first+j*2),b=buf.readUInt16LE(first+(j+1)*2),c=buf.readUInt16LE(first+(j+2)*2),r=find(a);parent[find(b)]=r;parent[find(c)]=r;}
 assert.equal(new Set(parent.map((_,i)=>find(i))).size,1,"ears and face must connect to source body");
 assert.ok(doc.nodes.some(n=>n.name==="EarL")&&doc.nodes.some(n=>n.name==="ForeRFoot"));
 assert.equal(doc.asset.extras.species,"Pronghorn");
 assert.ok(stats.bounds[1][1]<1.26,"source body must not contain fixed trophy sheaths");
});
