import test from 'node:test';
import assert from 'node:assert/strict';
import {genetics,validGenes} from '../src/genetics.js';
import {expansionSpeciesReview} from '../src/v4ExpansionSpeciesReview.js';
import {alligatorReviewLength,alligatorJuvenileBandStrength} from '../src/v4AlligatorReview.js';
import {crocodileMotion} from '../src/crocodileMotion.js';
import {expansionMammalModels} from '../src/v4ExpansionMammalModels.js';
const spec=expansionSpeciesReview['American alligator'];
const gene=(sex,months)=>genetics(spec,'ab'.repeat(16),0,false,{sex,months,month:6,generatorVersion:2});
test('distinct source reptile age and adult sex body length grows from true small hatchling; no live registry',()=>{
 const hatch=gene('Female',0),young=gene('Male',24),male=gene('Male',240),female=gene('Female',240);
 for(const g of [hatch,young,male,female])assert.ok(validGenes(g));
 assert.ok(alligatorReviewLength(hatch)<.28&&alligatorReviewLength(young)>.60);
 assert.ok(alligatorReviewLength(male)>3&&alligatorReviewLength(female)>2.3&&alligatorReviewLength(female)<alligatorReviewLength(male));
 assert.ok(hatch.kg<1&&female.kg<male.kg);
 assert.equal(alligatorJuvenileBandStrength(hatch),1);assert.equal(alligatorJuvenileBandStrength(male),0);assert.ok(alligatorJuvenileBandStrength(young)>0);
 assert.ok(spec.reviewOnly&&!Object.hasOwn(expansionMammalModels,spec.name));
});
test('shared closed-source motion preserves controlled jaw and true additional swimming tail envelope',()=>{
 const land=crocodileMotion({closedDonor:true,aquatic:true}),water=crocodileMotion({closedDonor:true,aquatic:true});
 let tailLand=0,tailWater=0;for(let i=0;i<90;i++){const a=land(.05,1.2,'walk'),b=water(.05,1.2,'swim');tailLand=Math.max(tailLand,Math.abs(a.TailMid[1]));tailWater=Math.max(tailWater,Math.abs(b.TailMid[1]));assert.ok(a.Jaw[0]<=0&&a.Jaw[0]>=-.10&&b.Jaw[0]<=0&&b.Jaw[0]>=-.10);}
 assert.ok(tailWater>tailLand*1.2);
});
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
test('corrected 32-bit donor index reading preserves actual nondegenerate indexed source topology',()=>{
 const b=readFileSync(new URL('../dev/model-intake/alligator-review/alligator-body-rig-v3.glb',import.meta.url));
 assert.equal(createHash('sha256').update(b).digest('hex'),'578c6340b3222870548930f06e984be2a54819fb7fab05afbe7459baf523ef4b');
 const n=b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,20+n)),raw=b.subarray(28+n),mesh=d.meshes[0].primitives[0];
 assert.equal(d.asset.extras.candidateRevision,'alligator-rig-3');assert.equal(d.skins[0].joints.length,19);
 const access=id=>{const a=d.accessors[id],v=d.bufferViews[a.bufferView];return {a,offset:v.byteOffset??0};};
 const pi=access(mesh.attributes.POSITION),idx=access(mesh.indices),p=[];
 for(let k=0;k<pi.a.count;k++)p.push([raw.readFloatLE(pi.offset+k*12),raw.readFloatLE(pi.offset+k*12+4),raw.readFloatLE(pi.offset+k*12+8)]);
 const seen=new Map(),weld=p.map(v=>{const k=v.map(x=>Math.round(x*1e5)).join(',');if(!seen.has(k))seen.set(k,seen.size);return seen.get(k);}),edges=new Map();
 assert.equal(idx.a.count,57018);assert.equal(idx.a.componentType,5123);
 for(let j=0;j<idx.a.count;j+=3){
  const tri=[0,1,2].map(k=>raw.readUInt16LE(idx.offset+(j+k)*2));assert.ok(new Set(tri).size===3&&Math.max(...tri)<p.length);
  const [a,b,c]=tri.map(k=>p[k]);const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);assert.ok(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-10);
  for(let k=0;k<3;k++){const e=[weld[tri[k]],weld[tri[(k+1)%3]]].sort((a,b)=>a-b).join(',');edges.set(e,(edges.get(e)??0)+1);}
 }
 assert.ok([...edges.values()].every(n=>n===2));
});
import {alligatorBodyMeasures,alligatorScoreCutoffs} from '../src/v4AlligatorReview.js';
import {trophyScoreCutoffs,describe,inspect} from '../src/genetics.js';
import {speciesRecords} from '../src/v4RecordBooks.js';
test('actual source length and measured closed torso section determine stable physical phenotype and estimated UI',()=>{
 const male=gene('Male',240),female=gene('Female',240),m=alligatorBodyMeasures(male);
 assert.equal(male.bodyLengthCm,m.bodyLengthCm);assert.equal(male.bodyGirthCm,m.bodyGirthCm);assert.ok(male.bodyLengthCm>male.bodyGirthCm);
 assert.equal(validGenes({...male,bodyLengthCm:male.bodyLengthCm+1}),false);assert.equal(validGenes({...male,score:male.score+1}),false);
 assert.match(describe(male,{spec,g:male}),/Length.*Girth/);assert.match(inspect(spec,male,100,true,240),/Length ~.*Girth ~/);
 const books=speciesRecords([{spec,g:male,key:'a'},{spec,g:{...female,seed:'cd'.repeat(16)},key:'b'}]).get(spec.name);
 assert.equal(books.get('Body length').value,male.bodyLengthCm);
 const rows=readFileSync(new URL('../dev/model-intake/alligator-review/rarity-report.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);assert.equal(rows.length,4);
 for(const row of rows){const cut=alligatorScoreCutoffs[row.revision==='legacy'?'legacy':'revision'][row.sex==='Female'?1:0];assert.deepEqual(row.cutoffs,cut);
 assert.deepEqual(cut.map(c=>Object.entries(row.histogram).filter(([s])=>Number(s)>=c).reduce((t,[,n])=>t+n,0)),row.counts);assert.ok(row.counts.every((n,i)=>n<=Math.floor(row.adultCount*[.005,.0005,.0001][i])));}
 assert.deepEqual(trophyScoreCutoffs(spec,male),[133,145,149]);assert.deepEqual(trophyScoreCutoffs(spec,female),[84,91,94]);
});
test('staged V4 skin-only repair preserves original corrected triangles, coordinates and UVs',()=>{
 const read=rev=>{
  const b=readFileSync(new URL('../dev/model-intake/alligator-review/alligator-body-rig-v'+rev+'.glb',import.meta.url));
  const n=b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,20+n)),raw=b.subarray(28+n),mesh=d.meshes[0].primitives[0];
  function access(id){
   const a=d.accessors[id],v=d.bufferViews[a.bufferView],length=a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type])*({5121:1,5123:2,5125:4,5126:4}[a.componentType]);
   const off=(v.byteOffset??0)+(a.byteOffset??0);return raw.subarray(off,off+length);
  }
  return {b,d,mesh,access};
 };
 const a=read(3),b=read(4);
 assert.equal(createHash('sha256').update(b.b).digest('hex'),'01cd7030527c4bebc76dfccf1d269a0afe0dab55f5ff8cf5b9d3b1205c0668bf');
 for(const key of ['POSITION','NORMAL','TEXCOORD_0'])assert.deepEqual(a.access(a.mesh.attributes[key]),b.access(b.mesh.attributes[key]));
 assert.deepEqual(a.access(a.mesh.indices),b.access(b.mesh.indices));
 const j=b.access(b.mesh.attributes.JOINTS_0),w=b.access(b.mesh.attributes.WEIGHTS_0);
 const ja=b.d.accessors[b.mesh.attributes.JOINTS_0],wa=b.d.accessors[b.mesh.attributes.WEIGHTS_0];
 assert.equal(wa.componentType,5126);assert.equal(ja.count,wa.count);
 let changed=0;
 const aw=a.access(a.mesh.attributes.WEIGHTS_0);
 for(let row=0;row<wa.count;row++){
  let sum=0;
  for(let i=0;i<4;i++){
   const k=row*4+i,v=w.readFloatLE(k*4),bone=ja.componentType===5123?j.readUInt16LE(k*2):j[k];
   assert.ok(Number.isFinite(v)&&v>=0&&v<=1&&bone<19);sum+=v;
  }
  if(!w.subarray(row*16,row*16+16).equals(aw.subarray(row*16,row*16+16)))changed++;
  assert.ok(Math.abs(sum-1)<1e-5);
 }
 assert.ok(changed>0&&changed<wa.count);
});
