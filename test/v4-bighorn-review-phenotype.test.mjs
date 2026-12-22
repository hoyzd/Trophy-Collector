import {candidateMammalShape} from "../src/v4ExpansionMammalShape.js";
import {archivePhenotype,validArchivedPhenotype,packArchivedPhenotype,restoreArchivedPhenotype} from "../src/v4PhenotypeArchive.js";
import calibration from "../dev/model-intake/bighorn-review/rarity-report.json" with {type:"json"};
import test from 'node:test';import assert from 'node:assert/strict';
import {genetics,validGenes,trophyScoreCutoffs} from '../src/genetics.js';
import {formation,measure,boneRadius} from '../src/trophy.js';
import {capturePhenotype} from '../src/v4Phenotype.js';
import {immutableCrownPaths} from '../src/v4RenderedCrown.js';
import {packCrown,unpackCrown} from '../src/v4PackedCrown.js';
import {expansionSpeciesReview} from '../src/v4ExpansionSpeciesReview.js';
import {habitat,expandVisitorCensus,express,herdGoal,validWildlife} from '../src/population.js';
import {wildlifeRevision} from '../src/v4WildlifeFoundation.js';
import {bighornReviewAxes} from '../src/v4BighornReviewHorn.js';
const spec=expansionSpeciesReview['Bighorn sheep'],seed='ab'.repeat(16),gene=(sex,months,month=5)=>genetics(spec,seed,0,false,{months,sex,month,generatorVersion:wildlifeRevision});
test('Bighorn review horns are permanent, sex specific and grow on the same individual',()=>{
 const young=gene('Male',6),adult=gene('Male',96),ewe=gene('Female',60),winter=gene('Male',96,0);
 for(const g of [young,adult,ewe,winter]){assert.ok(validGenes(g));assert.equal(g.seed,seed);assert.equal(g.dna,adult.dna);assert.equal(g.stage,'Permanent');assert.deepEqual(measure(formation(spec,g)),g.metrics);}
 assert.ok(young.length<ewe.length&&ewe.length<adult.length*.4);
 assert.ok(candidateMammalShape(spec.name,adult).neckWidth>candidateMammalShape(spec.name,ewe).neckWidth);
 assert.deepEqual(formation(spec,adult),formation(spec,winter));
 const m=formation(spec,adult),f=formation(spec,ewe),y=formation(spec,young);
 assert.ok(m[0].turns>.9&&f[0].turns<.3&&y[0].turns<.4);
 assert.ok(m[0].annuli.length>f[0].annuli.length&&f[0].annuli.length>y[0].annuli.length);
 assert.ok(boneRadius(m[0],0)===m[0].radius&&boneRadius(m[0],1)<m[0].radius*.04);
 const axes=bighornReviewAxes(adult); for(const part of m){const bound=part.path[0].map((v,i)=>v/axes[i]);assert.ok(bound[1]>11.8&&Math.abs(bound[2])>6);}
 assert.ok(!validGenes({...adult,score:adult.score+1}));assert.ok(!validGenes({...adult,metrics:{...adult.metrics,total:0}}));
});
test('exact measured horn paths and annuli survive existing render/capture/packed archive adapters',()=>{
 const g=gene('Male',96),parts=formation(spec,g),p=capturePhenotype(spec,g,{bodyVersion:'bighorn-review-2',parts});
 assert.deepEqual(p.metrics,g.metrics);assert.deepEqual(p.parts[0].annuli,parts[0].annuli);
 const immutable=immutableCrownPaths(parts);assert.ok(Object.isFrozen(immutable[0].annuli));
 assert.deepEqual(unpackCrown(packCrown(p.parts)),p.parts);
 assert.equal(immutableCrownPaths([{...parts[0],annuli:[.7,.2]}]),null);
 assert.equal(packCrown([{...parts[0],bighornHornRevision:99}]),null);
});
test('review-only Bighorn population identity remains exact across JSON restore',()=>{
 const w=habitat({},8,[spec],seed,false,true);assert.ok(expandVisitorCensus(w,8,[spec]));assert.equal(herdGoal(spec),12);
 const clone=JSON.parse(JSON.stringify(w)),roster=Object.assign(Array(9),{8:[spec]});assert.ok(validWildlife(clone,roster));
 const a=w.regions[8][spec.name][0],b=clone.regions[8][spec.name][0];assert.deepEqual(express(w,spec,a,8),express(clone,spec,b,8));
 assert.equal(spec.reviewOnly,true);
});

test('Bighorn calibrated geometry-first rarity thresholds stay exceptional by sex/revision',()=>{
 assert.equal(calibration.length,4);
 for(const row of calibration){const g=genetics(spec,seed,row.revision==='legacy'?1:0,false,{months:96,sex:row.sex,month:5,generatorVersion:row.revision==='inherited'?wildlifeRevision:null});assert.deepEqual(trophyScoreCutoffs(spec,g),row.cutoffs);assert.equal(row.samples,65536);assert.ok(row.counts.every((n,i)=>n>0&&n<=Math.floor(row.samples*[.005,.0005,.0001][i])));assert.equal(Object.values(row.histogram).reduce((a,b)=>a+b,0),row.samples);}
});

test('actual review path archive rejects altered Bighorn permanent horn ring or geometry',()=>{
 const g=gene('Male',96),parts=formation(spec,g),report={genes:g,bodyVersion:'bighorn-review-3'};
 const archived=archivePhenotype(report,spec,{bodyVersion:report.bodyVersion,identity:g.seed,recovered:true,parts});
 assert.ok(archived&&validArchivedPhenotype(archived,spec));
 assert.deepEqual(restoreArchivedPhenotype(JSON.parse(JSON.stringify(packArchivedPhenotype(archived,spec))),spec),archived);
 const forged=JSON.parse(JSON.stringify(archived));forged.phenotype.parts[0].annuli[0]+=.001;assert.equal(validArchivedPhenotype(forged,spec),false);
 assert.equal(archivePhenotype(report,spec,{bodyVersion:report.bodyVersion,identity:g.seed,recovered:true,parts:[{...parts[0],turns:parts[0].turns-.03},parts[1]]}),null);
});
