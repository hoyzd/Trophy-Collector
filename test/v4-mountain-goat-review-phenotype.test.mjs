import calibration from "../dev/model-intake/mountain-goat-review/rarity-report.json" with {type:"json"};
import test from 'node:test';import assert from 'node:assert/strict';
import {genetics,validGenes,trophyScoreCutoffs} from '../src/genetics.js';import {formation,measure,boneRadius} from '../src/trophy.js';
import {capturePhenotype} from '../src/v4Phenotype.js';import {packCrown,unpackCrown} from '../src/v4PackedCrown.js';import {immutableCrownPaths} from '../src/v4RenderedCrown.js';
import {archivePhenotype,packArchivedPhenotype,restoreArchivedPhenotype,validArchivedPhenotype} from '../src/v4PhenotypeArchive.js';
import {expansionSpeciesReview} from '../src/v4ExpansionSpeciesReview.js';import {habitat,express,expandVisitorCensus,validWildlife,herdGoal} from '../src/population.js';
import {mountainGoatReviewAxes} from '../src/v4MountainGoatReviewHorn.js';import {wildlifeRevision} from '../src/v4WildlifeFoundation.js';
const spec=expansionSpeciesReview['Mountain goat'],seed='ab'.repeat(16),gene=(sex,months,month=5)=>genetics(spec,seed,0,false,{sex,months,month,generatorVersion:wildlifeRevision});
test('distinct mountain goat horns grow permanently, sex affects girth more than length',()=>{
 const adult=gene('Male',96),female=gene('Female',96),young=gene('Male',6),winter=gene('Male',96,0);
 for(const g of [adult,female,young,winter]){assert.ok(validGenes(g));assert.equal(g.seed,seed);assert.equal(g.stage,'Permanent');assert.deepEqual(measure(formation(spec,g)),g.metrics);}
 const a=formation(spec,adult),f=formation(spec,female),y=formation(spec,young);
 assert.ok(Math.abs(adult.length-female.length)<1);assert.ok(a[0].radius>f[0].radius*1.25);assert.ok(y[0].radius<a[0].radius*.35);
 assert.deepEqual(a,formation(spec,winter));assert.ok(a[0].annuli.length>y[0].annuli.length);
 const axes=mountainGoatReviewAxes(adult);for(const p of a){const root=p.path[0].map((v,i)=>v/axes[i]);assert.ok(root[0]>3.9&&root[1]>13.4&&Math.abs(root[2])>3.8);assert.equal(p.turns,undefined);assert.ok(boneRadius(p,0)>boneRadius(p,1));}
 assert.equal(validGenes({...adult,score:adult.score+1}),false);
});
test('actual permanent goat shape/annuli archive remains exact and rejects tampering',()=>{
 const g=gene('Male',96),parts=formation(spec,g),report={genes:g,bodyVersion:'mountain-goat-review-2'};
 assert.ok(Object.isFrozen(immutableCrownPaths(parts)[0].annuli));assert.deepEqual(capturePhenotype(spec,g,{bodyVersion:report.bodyVersion,parts}).metrics,g.metrics);
 const archived=archivePhenotype(report,spec,{bodyVersion:report.bodyVersion,identity:g.seed,recovered:true,parts});assert.ok(validArchivedPhenotype(archived,spec));
 assert.deepEqual(unpackCrown(packCrown(archived.phenotype.parts)),archived.phenotype.parts);
 assert.deepEqual(restoreArchivedPhenotype(JSON.parse(JSON.stringify(packArchivedPhenotype(archived,spec))),spec),archived);
 const forged=JSON.parse(JSON.stringify(archived));forged.phenotype.parts[0].annuli[0]+=.003;assert.equal(validArchivedPhenotype(forged,spec),false);
});
test('staged goat shares persistent census and exact identity across save restore',()=>{
 const w=habitat({},8,[spec],seed,false,true);assert.ok(expandVisitorCensus(w,8,[spec]));assert.equal(herdGoal(spec),12);const clone=JSON.parse(JSON.stringify(w)),roster=Object.assign(Array(9),{8:[spec]});assert.ok(validWildlife(clone,roster));const a=w.regions[8][spec.name][0],b=clone.regions[8][spec.name][0];assert.deepEqual(express(w,spec,a,8),express(clone,spec,b,8));assert.equal(spec.reviewOnly,true);
});

test('goat measured geometry rarity calibration remains genuinely rare separately by sex/revision',()=>{
 assert.equal(calibration.length,4);
 for(const r of calibration){const g=genetics(spec,seed,r.revision==='legacy'?1:0,false,{months:96,sex:r.sex,month:5,generatorVersion:r.revision==='inherited'?wildlifeRevision:null});assert.deepEqual(trophyScoreCutoffs(spec,g),r.cutoffs);assert.ok(r.counts.every((n,i)=>n>0&&n<=Math.floor(r.samples*[.005,.0005,.0001][i])));assert.equal(Object.values(r.histogram).reduce((a,b)=>a+b,0),65536);}
});
