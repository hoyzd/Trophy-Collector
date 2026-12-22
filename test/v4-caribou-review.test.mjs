import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {genetics,validGenes,trophyTier,trophyScoreCutoffs} from '../src/genetics.js';
import {formation,measure} from '../src/trophy.js';
import {expansionSpeciesReview} from '../src/v4ExpansionSpeciesReview.js';
import {archivePhenotype,validArchivedPhenotype,packArchivedPhenotype,restoreArchivedPhenotype} from '../src/v4PhenotypeArchive.js';
import {wildlifeFamily,wildlifeRevision} from '../src/v4WildlifeFoundation.js';
import {habitat,expandVisitorCensus,express,herdGoal,validWildlife} from '../src/population.js';
const spec=expansionSpeciesReview.Caribou,seed='ab'.repeat(16);
const gene=(sex,months,month,year=3)=>genetics(spec,seed,0,false,{months,sex,month,year,generatorVersion:wildlifeRevision});
test('Caribou carry distinct inherited antlers of both sexes across their actual seasonal schedules',()=>{
 const male=gene('Male',96,9),female=gene('Female',96,9),oldWinter=gene('Male',96,11),winter=gene('Female',96,0,4),young=gene('Female',9,7),calf=gene('Male',3,8);
 for(const v of [male,female,oldWinter,winter,young,calf])assert.ok(validGenes(v));
 assert.equal(male.stage,'Hard');assert.equal(oldWinter.stage,'Shed');assert.equal(formation(spec,oldWinter).length,0);
 assert.equal(female.stage,'Hard');assert.equal(winter.stage,'Hard');assert.deepEqual(formation(spec,winter),formation(spec,female));
 assert.equal(gene('Female',96,5).stage,'Shed');assert.equal(young.stage,'Velvet');assert.ok(young.length<female.length&&female.length<male.length*.6);assert.equal(calf.stage,'Shed');
 assert.ok(formation(spec,male).some(x=>x.kind==='Brow'&&x.palm));assert.ok(!formation(spec,female).some(x=>x.palm));assert.equal(male.seed,winter.seed);assert.equal(male.dna,winter.dna);
 assert.equal(wildlifeFamily(spec,[158,15,100],'Female').structure,'Antler');assert.ok(trophyTier({spec,g:{...female,tier:4,score:9999}})<=3);assert.ok(trophyTier({spec,g:{...oldWinter,tier:4,score:9999}})<=3);
 assert.deepEqual(measure(formation(spec,male)),male.metrics);assert.ok(!validGenes({...male,score:male.score+1}));assert.ok(!validGenes({...male,stage:'Shed'}));
});
test('Caribou review captures exact rendered path and rejects switched or altered archives',()=>{
 const g=gene('Male',96,9),parts=formation(spec,g),r={genes:g,bodyVersion:'caribou-review-1'},rendered={identity:g.seed,recovered:true,bodyVersion:r.bodyVersion,parts};
 const a=archivePhenotype(r,spec,rendered);assert.ok(a&&validArchivedPhenotype(a,spec));
 assert.deepEqual(restoreArchivedPhenotype(packArchivedPhenotype(a,spec),spec),a);
 assert.equal(archivePhenotype(r,{...spec,name:'Mule'},rendered),null);
 assert.equal(archivePhenotype(r,spec,{...rendered,parts:parts.map((p,i)=>i? p:{...p,radius:p.radius*1.1})}),null);
});
test('Caribou review census and inherited resident identity persist; no live registration',()=>{
 const w=habitat({},8,[spec],seed,false,true);assert.ok(expandVisitorCensus(w,8,[spec]));assert.equal(herdGoal(spec),40);
 const clone=JSON.parse(JSON.stringify(w)),roster=Object.assign(Array(9),{8:[spec]});assert.ok(validWildlife(clone,roster));
 const a=w.regions[8].Caribou[0],b=clone.regions[8].Caribou[0];
 assert.deepEqual(express(w,spec,a,8),express(clone,spec,b,8));assert.equal(spec.reviewOnly,true);
});
test('Exact distinct donor body and all original joints/clips remain after removing 5998 donor antler faces',()=>{
 const f=readFileSync(new URL('../dev/model-intake/caribou-review/caribou-body.glb',import.meta.url)),m=JSON.parse(readFileSync(new URL('../dev/model-intake/caribou-review/caribou-body.glb.json',import.meta.url)));
 assert.equal(createHash('sha256').update(f).digest('hex'),m.derivedHash);
 const j=JSON.parse(f.subarray(20,20+f.readUInt32LE(12))),p=j.meshes[0].primitives[0];
 assert.equal(j.accessors[p.indices].count/3,21000);assert.equal(j.accessors[p.attributes.POSITION].count,13742);assert.equal(j.skins[0].joints.length,29);assert.deepEqual(j.animations.map(a=>a.name),['idle','graze','trot','walk']);
 assert.equal(j.extras.removedAntlerFaces,5998);assert.ok(!j.extensionsRequired?.length);
});

test('exact mature Caribou score cohort keeps male upper tiers genuinely rare without allowing female upper tiers',()=>{
 const rows=JSON.parse(readFileSync(new URL('../dev/model-intake/caribou-review/rarity-report.json',import.meta.url)));
 assert.equal(rows.length,4);
 for(const r of rows){const g=genetics(spec,seed,r.revision==='legacy'?1:0,false,{sex:r.sex,months:96,month:9,generatorVersion:r.revision==='inherited'?wildlifeRevision:null});
 assert.deepEqual(trophyScoreCutoffs(spec,g),r.sex==='Female'?null:r.cutoffs);assert.equal(r.samples,65536);assert.ok(r.counts.every((n,i)=>n>0&&n<=Math.floor(r.samples*[.005,.0005,.0001][i])));assert.equal(Object.values(r.histogram).reduce((a,b)=>a+b,0),r.samples);}
});
