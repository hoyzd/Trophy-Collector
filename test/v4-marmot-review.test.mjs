import {generate} from "../dev/authoredWildlife.mjs";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
test("original Marmot is an independent connected quadrupedal source within its true small-game scale",()=>{
 const {bytes,stats}=generate("Marmot"),manifest=JSON.parse(readFileSync(new URL("../dev/model-intake/marmot-original-manifest.json",import.meta.url)));
 const digest=raw=>createHash("sha256").update(raw).digest("hex");
 assert.equal(digest(bytes),manifest.sha256);assert.equal(digest(generate("Marmot").bytes),manifest.sha256);
 assert.equal(stats.joints,19);assert.ok(stats.triangles<48000);assert.equal(manifest.reviewOnly,true);assert.equal(manifest.liveRegistration,false);
 const length=stats.bounds[0][1]-stats.bounds[0][0],height=stats.bounds[1][1]-stats.bounds[1][0];
 assert.ok(length>.5&&length<.72&&height<.30&&length>height*2);
 const buf=Buffer.from(bytes),len=buf.readUInt32LE(12),doc=JSON.parse(buf.subarray(20,20+len).toString()),bin=28+len;
 const m=doc.meshes[0].primitives[0],ix=doc.accessors[m.indices],view=doc.bufferViews[ix.bufferView],first=bin+(view.byteOffset??0)+(ix.byteOffset??0);
 const parent=Array.from({length:stats.vertices},(_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i};
 for(let j=0;j<ix.count;j+=3){const a=buf.readUInt16LE(first+j*2),b=buf.readUInt16LE(first+(j+1)*2),c=buf.readUInt16LE(first+(j+2)*2),r=find(a);parent[find(b)]=r;parent[find(c)]=r;}
 const groups=new Map();for(let i=0;i<parent.length;i++)groups.set(find(i),1+(groups.get(find(i))??0));
 const sizes=[...groups.values()].sort((a,b)=>b-a);
 assert.ok(sizes[0]>13000);assert.equal(sizes.length,95);assert.ok(sizes.slice(1).every(n=>n===35)); // 94 authored guard strands only
 for(const leg of ["ForeL","ForeR","HindL","HindR"])assert.ok(doc.nodes.some(n=>n.name===leg+"Foot"));
});
