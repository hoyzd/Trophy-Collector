import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';
import {genetics,validGenes,trophyScoreCutoffs} from '../src/genetics.js';import {expansionSpeciesReview} from '../src/v4ExpansionSpeciesReview.js';import {habitat,express,expandVisitorCensus,validWildlife,herdGoal} from '../src/population.js';import {snowshoeSeasonalCoat} from '../src/v4SnowshoeHareReview.js';import {wildlifeRevision} from '../src/v4WildlifeFoundation.js';
import calibration from '../dev/model-intake/snowshoe-hare-review/rarity-report.json' with {type:'json'};
import manifest from '../dev/model-intake/snowshoe-hare-review/snowshoe-hare-original.json' with {type:'json'};
const spec=expansionSpeciesReview['Snowshoe hare'],seed='ab'.repeat(16),gene=(sex,months,month)=>genetics(spec,seed,0,false,{sex,months,month,generatorVersion:wildlifeRevision});
test('original distinct Snowshoe hare mesh is review-only with physical size and articulation',()=>{
 const bytes=readFileSync(new URL('../dev/model-intake/snowshoe-hare-review/snowshoe-hare-original.glb',import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest.sha256);assert.equal(manifest.joints,19);assert.ok(manifest.triangles<48000);assert.ok(manifest.bounds[0][1]-manifest.bounds[0][0]>.44&&manifest.bounds[0][1]-manifest.bounds[0][0]<.58);assert.equal(manifest.reviewOnly,true);assert.equal(manifest.liveRegistration,false);assert.equal(spec.reviewOnly,true);
});
test('same hare retains DNA, weight, size, score and rarity coat through natural seasonal molt',()=>{
 const summer=gene('Male',30,6),winter=gene('Male',30,1),female=gene('Female',30,6),young=gene('Male',3,6);for(const g of [summer,winter,female,young])assert.ok(validGenes(g));
 for(const key of ['seed','dna','kg','size','score','coat','frame','chest'])assert.deepEqual(summer[key],winter[key]);assert.equal(snowshoeSeasonalCoat(6),0);assert.equal(snowshoeSeasonalCoat(1),1);assert.ok(snowshoeSeasonalCoat(9)>0&&snowshoeSeasonalCoat(9)<1);assert.ok(female.kg>summer.kg);assert.ok(young.kg<summer.kg);assert.ok(young.kg%1!==0);assert.equal(summer.metrics,undefined);
});
test('original hare shared population retains real individual identity across JSON restore',()=>{
 const w=habitat({},8,[spec],seed,false,true);assert.ok(expandVisitorCensus(w,8,[spec]));assert.equal(herdGoal(spec),1);const clone=JSON.parse(JSON.stringify(w)),roster=Object.assign(Array(9),{8:[spec]});assert.ok(validWildlife(clone,roster));const a=w.regions[8][spec.name][0],b=clone.regions[8][spec.name][0];assert.deepEqual(express(w,spec,a,8),express(clone,spec,b,8));
});
test('hare body shape rarity is calibrated for its own sex and generator revision',()=>{
 assert.equal(calibration.length,4);for(const r of calibration){const g=genetics(spec,seed,r.revision==='legacy'?1:0,false,{months:36,sex:r.sex,month:5,generatorVersion:r.revision==='inherited'?wildlifeRevision:null});assert.deepEqual(trophyScoreCutoffs(spec,g),r.cutoffs);assert.equal(r.samples,65536);assert.ok(r.counts.every((n,i)=>n>0&&n<=Math.floor(r.samples*[.005,.0005,.0001][i])));}
});

test('author-source body is one connected anatomy, hair blades and eye shells are separately rigid',()=>{
 const bytes=readFileSync(new URL('../dev/model-intake/snowshoe-hare-review/snowshoe-hare-original.glb',import.meta.url)),size=bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,20+size)),start=28+size;
 const m=doc.meshes[0].primitives[0],a=m.attributes,p=doc.accessors[a.POSITION];
 const raw=(index,components)=>{const a=doc.accessors[index],v=doc.bufferViews[a.bufferView],offset=start+(v.byteOffset??0)+(a.byteOffset??0),out=[];for(let i=0;i<a.count*components;i++)out.push(a.componentType===5121?bytes.readUInt8(offset+i):a.componentType===5123?bytes.readUInt16LE(offset+2*i):a.componentType===5125?bytes.readUInt32LE(offset+4*i):bytes.readFloatLE(offset+4*i));return out;};
 const indices=raw(m.indices,1),joints=raw(a.JOINTS_0,4),weights=raw(a.WEIGHTS_0,4),parent=Array.from({length:p.count},(_,i)=>i);
 const find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x};
 for(let k=0;k<indices.length;k+=3){const a=find(indices[k]),b=find(indices[k+1]),c=find(indices[k+2]);parent[b]=a;parent[c]=a;}
 const comps=new Map();for(let i=0;i<p.count;i++){const id=find(i);if(!comps.has(id))comps.set(id,[]);comps.get(id).push(i);}
 const volumes=[...comps.values()].sort((a,b)=>b.length-a.length);assert.ok(volumes[0].length>14000);
 const blades=volumes.filter(v=>v.length===35),eyes=volumes.filter(v=>v.length===146);assert.equal(blades.length,manifest.guardHairAndWhiskerBlades);assert.equal(eyes.length,2);assert.equal(volumes.length,1+blades.length+eyes.length);
 const headIndex=doc.skins[0].joints.findIndex(k=>doc.nodes[k].name==='Head');for(const component of eyes)for(const i of component){assert.equal(joints[4*i],headIndex);assert.ok(Math.abs(weights[4*i]-1)<1e-6);}
});
