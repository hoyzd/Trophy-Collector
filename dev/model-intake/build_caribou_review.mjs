import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS, EXTMeshoptCompression, KHRTextureBasisu, KHRMeshQuantization} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
// Offline developer-only source conversion, no production dependency.
// Pinned install: npm install --no-save @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 meshoptimizer@1.3.0 three@0.188.0
// Copy the official Three basis_transcoder.js to a .cjs file and provide BASIS_CJS plus BASIS_WASM.
const src=process.argv[2],out=process.argv[3];if(!src||!out)throw Error('source and output required');
const sourceHash=createHash('sha256').update(readFileSync(src)).digest('hex');
if(sourceHash!=='790273bb5c7b9204bf9537013c201c2b233e90db2be15e337f2821f083338ce3')throw Error('Unverified source donor');
if(!process.env.BASIS_CJS||!process.env.BASIS_WASM)throw Error('Set exact pinned Three basis transcoder paths');
const BASIS=require(process.env.BASIS_CJS);
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const doc=await io.read(src);
const mod=await BASIS({wasmBinary:readFileSync(process.env.BASIS_WASM)});
mod.initializeBasis();
for(const tex of doc.getRoot().listTextures()){
 if(tex.getMimeType()!=='image/ktx2')continue;
 const k=new mod.KTX2File(tex.getImage());
 if(!k.isValid()||!k.startTranscoding())throw Error('bad KTX2');
 const w=k.getWidth(),h=k.getHeight(),data=new Uint8Array(k.getImageTranscodedSizeInBytes(0,0,0,13));
 if(data.length!==w*h*4||!k.transcodeImage(data,0,0,0,13,0,-1,-1))throw Error('KTX2 RGBA decode');
 k.close();k.delete();
 const png=execFileSync('python',['-c','from PIL import Image; import sys,io; im=Image.frombytes("RGBA",(int(sys.argv[1]),int(sys.argv[2])),sys.stdin.buffer.read()); im.save(sys.stdout.buffer,format="PNG")',String(w),String(h)],{input:data,maxBuffer:32*1024*1024});
 console.log(tex.getName(),w,h,png.length);
 tex.setImage(png).setMimeType('image/png');
}
for(const a of doc.getRoot().listAccessors()){
 const ar=a.getArray();if(a.getNormalized()){
  const v=new Float32Array(ar.length),div=ar instanceof Int8Array?127:ar instanceof Int16Array?32767:ar instanceof Uint8Array?255:ar instanceof Uint16Array?65535:0;
  if(!div)throw Error('unsupported normalized accessor');
  for(let i=0;i<ar.length;i++)v[i]=Math.max(-1,ar[i]/div);
  a.setArray(v).setNormalized(false);
 }
}
for(const ext of doc.getRoot().listExtensionsUsed()){
 if([EXTMeshoptCompression.EXTENSION_NAME,KHRTextureBasisu.EXTENSION_NAME,KHRMeshQuantization.EXTENSION_NAME].includes(ext.extensionName))ext.dispose();
}
// The donor has two disconnected complete antlers, not fused scalp geometry.
// Weld only for connectivity detection; retain exact original per-vertex UVs,
// normals and skin weights. No body vertices or animations are synthesized.
const mesh=doc.getRoot().listMeshes()[0],prim=mesh.listPrimitives()[0],xyz=prim.getAttribute('POSITION').getArray(),indices=prim.getIndices().getArray(),nv=xyz.length/3;
const parent=Int32Array.from({length:nv},(_,i)=>i),lookup=new Map();
function find(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x}
function join(a,b){a=find(a);b=find(b);if(a!==b)parent[b]=a}
for(let i=0;i<nv;i++){const key=Array.from(xyz.slice(i*3,i*3+3),x=>Math.round(x*1e5)).join();if(lookup.has(key))join(i,lookup.get(key));else lookup.set(key,i)}
for(let i=0;i<indices.length;i+=3){join(indices[i],indices[i+1]);join(indices[i],indices[i+2])}
const counts=new Map();for(let i=0;i<nv;i++){const k=find(i);counts.set(k,(counts.get(k)??0)+1)}
const components=[...counts.entries()].sort((a,b)=>b[1]-a[1]);if(components.length!==3)throw Error('Donor topology changed '+JSON.stringify(components));
const body=components[0][0],kept=[];for(let i=0;i<indices.length;i+=3){const a=Array.from(indices.slice(i,i+3));const n=a.filter(v=>find(v)===body).length;if(n===3)kept.push(...a);else if(n!==0)throw Error('cross-component face')}
if(kept.length/3!==21000||indices.length/3-kept.length/3!==5998)throw Error('unexpected body or antler topology');
const use=[...new Set(kept)].sort((a,b)=>a-b),map=new Map(use.map((v,i)=>[v,i]));
for(const attr of prim.listAttributes()){
 const old=attr.getArray(),sz=attr.getElementSize(),next=new old.constructor(use.length*sz);
 for(let i=0;i<use.length;i++)next.set(old.subarray(use[i]*sz,(use[i]+1)*sz),i*sz);
 attr.setArray(next);
}
prim.getIndices().setArray(new Uint16Array(kept.map(v=>map.get(v))));
// Donor animation review exposed severe torso tearing from opposing-leg
// influence. Rebuild continuous anatomical torso-to-leg skin envelopes in
// the donor's neutral source frame, retaining exact geometry and original
// articulated clip amplitudes. Lower feet retain the original bone chain.
if(process.env.CARIBOU_REWEIGHT!=='0'){
 const p=prim.getAttribute('POSITION').getArray(),j=prim.getAttribute('JOINTS_0').getArray(),w=prim.getAttribute('WEIGHTS_0').getArray();
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const axes=[[-.356,0],[-.161,1],[.035,2],[.23,3],[.403,4],[.564,5],[.667,6]];
 const oldToNew=(id,positive)=>{if(id>=10&&id<=19)return (id-10)%5+(positive?10:15);if(id>=21&&id<=28)return (id-21)%4+(positive?21:25);return id};
 let modified=0;
 for(let i=0;i<use.length;i++){
  const x=p[i*3]*1.00375,y=(p[i*3+1]+1)*1.00375,z=p[i*3+2]*1.00375+.1696,abs=Math.abs(x),positive=x>=0;
  const core=1-smooth(.44,.67,z),mid=1-smooth(.50,.84,y),outer=smooth(.065,.145,abs),lower=1-smooth(.49,.69,y),leg=Math.max(lower,mid*outer);
  const neck=smooth(.34,.61,z),tail=1-smooth(-.60,-.48,z);
  const torsoWeight=Math.max(0,Math.min(1,(1-leg)*core*(1-tail)*(.98-.30*neck)));
  if(torsoWeight<.015&&y>.65)continue;
  const target=new Float64Array(29);let lo=0;while(lo<axes.length-2&&z>axes[lo+1][0])lo++;
  const t=smooth(axes[lo][0],axes[lo+1][0],z);
  target[axes[lo][1]]+=torsoWeight*(1-t);target[axes[lo+1][1]]+=torsoWeight*t;
  for(let k=0;k<4;k++){let id=j[i*4+k];if(y<.82&&z<.5)id=oldToNew(id,positive);target[id]+=(1-torsoWeight)*w[i*4+k];}
  const ranked=Array.from(target,(v,k)=>[v,k]).sort((a,b)=>b[0]-a[0]).slice(0,4),sum=ranked.reduce((s,r)=>s+r[0],0);
  if(sum<1e-6)throw Error('skin weight loss');
  for(let k=0;k<4;k++){j[i*4+k]=ranked[k][1];w[i*4+k]=ranked[k][0]/sum;}
  modified++;
 }
 console.log('anatomical source weight corrections',modified);
}

doc.getRoot().setExtras({reviewOnly:true,sourceSha256:sourceHash,sourceLicense:'CC0-1.0',originalSpecies:'Rangifer tarandus',removedAntlerFaces:5998,bodyFaces:21000,bodyVertices:use.length});
await io.write(out,doc);
const report={sourceHash,derivedHash:createHash('sha256').update(readFileSync(out)).digest('hex'),source:'https://tevy.dev/models/reindeer/v1/lod0.glb',license:'CC0-1.0',originalSpecies:'Rangifer tarandus',bodyVertices:use.length,bodyFaces:21000,removedAntlerFaces:5998,skinJoints:doc.getRoot().listSkins()[0].listJoints().length,animations:doc.getRoot().listAnimations().map(a=>a.getName()),reviewOnly:true};
writeFileSync(out+'.json',JSON.stringify(report,null,2)+'\n');console.log(report);

