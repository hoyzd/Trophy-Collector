import test from 'node:test';
import assert from 'node:assert/strict';
import {genetics,validGenes,trophyTier,trophyScoreCutoffs} from '../src/genetics.js';
import {formation,measure} from '../src/trophy.js';
import {capturePhenotype} from '../src/v4Phenotype.js';
import {expansionSpeciesReview} from '../src/v4ExpansionSpeciesReview.js';
import {habitat,expandVisitorCensus,express,herdGoal,validWildlife} from '../src/population.js';
import {wildlifeRevision} from '../src/v4WildlifeFoundation.js';
import calibration from '../dev/model-intake/review-rarity-report.json' with {type:'json'};
const {Pronghorn,Marmot}=expansionSpeciesReview,seed='0123456789abcdef0123456789abcdef';
const gene=(spec,month,sex='Male',months=72,revision=wildlifeRevision)=>genetics(spec,seed,1,false,{month,sex,months,year:3,generatorVersion:revision});
test('annual pronghorn sheaths follow the exact persistent individual and measured geometry',()=>{
 const stages=[0,2,5,8,11].map(month=>gene(Pronghorn,month));
 for(const g of stages){assert.ok(validGenes(g));assert.equal(g.seed,seed);assert.deepEqual(g.dna,stages[0].dna);assert.equal(g.kg,stages[0].kg);assert.equal(g.sheathLength,stages[0].sheathLength);}
 assert.equal(stages[0].stage,'Shed sheath');assert.equal(stages[4].metrics,undefined);
 assert.ok(stages[1].length<stages[2].length&&stages[2].length<stages[3].length);
 const g=stages[3],parts=formation(Pronghorn,g);assert.deepEqual(measure(parts),g.metrics);
 assert.equal(parts.filter(p=>p.kind==='Prong').length,2);
 const archived=capturePhenotype(Pronghorn,g,{bodyVersion:'review',parts});assert.equal(archived.parts.filter(p=>p.kind==='Prong').length,2);
 assert.ok(!validGenes({...g,metrics:{...g.metrics,length:g.length+1}}));
 assert.ok(!validGenes({...g,stage:'Growing sheath'}));
 assert.ok(!validGenes({...g,hasSheaths:false}));
 const reordered=Object.fromEntries(Object.entries(g.metrics).reverse());assert.ok(validGenes({...g,metrics:reordered}));
 assert.ok(trophyTier({spec:Pronghorn,g:{...stages[0],score:999}})<5);
});
test('female pronghorn anatomy is inherited, short and unpronged; young individuals develop over time',()=>{
 for(let i=0;i<100;i++){const g=genetics(Pronghorn,i.toString(16).padStart(32,'0'),1,false,{month:8,year:3,sex:'Female',months:72});assert.ok(validGenes(g));assert.ok(!g.length||g.length<=5);assert.ok(formation(Pronghorn,g).every(p=>p.kind==='Horn'));assert.ok(trophyTier({spec:Pronghorn,g:{...g,tier:4,score:999}})<=3);}
 assert.ok(gene(Pronghorn,8,'Male',3).metrics===undefined);assert.ok(gene(Pronghorn,8,'Male',18).length<gene(Pronghorn,8).length);
});
test('marmot body weights and scores are species-specific; exact saved identity survives JSON reload',()=>{
 const account={},w=habitat(account,8,[Pronghorn,Marmot],seed,false,true);assert.ok(expandVisitorCensus(w,8,[Pronghorn,Marmot]));
 assert.equal(herdGoal(Pronghorn),25);assert.equal(herdGoal(Marmot),6);
 const restored=JSON.parse(JSON.stringify(w)),species=Object.assign(Array(9),{8:[Pronghorn,Marmot]});
 assert.ok(validWildlife(restored,species));
 for(const spec of [Pronghorn,Marmot]){const a=w.regions[8][spec.name][0],b=restored.regions[8][spec.name][0];assert.deepEqual(express(w,spec,a,8),express(restored,spec,b,8));}
 const young=gene(Marmot,8,'Male',3),adult=gene(Marmot,8);
 assert.ok(young.kg<adult.kg);assert.ok(young.kg>=.2);assert.ok(validGenes(adult));assert.ok(validGenes(young));
 assert.ok(adult.metrics===undefined);assert.ok(adult.kg%1!==0);
});
test('species-specific rare score thresholds come from independently sampled mature cohorts',()=>{
 assert.equal(calibration.length,6);
 for(const row of calibration){const spec=expansionSpeciesReview[row.species],g=gene(spec,8,row.sex,72,row.revision==='legacy'?null:wildlifeRevision);assert.deepEqual(trophyScoreCutoffs(spec,g),row.cutoffs);assert.equal(row.samples,65536);assert.ok(row.adultCount>60000);assert.equal(Object.values(row.histogram).reduce((a,b)=>a+b,0),row.adultCount);assert.deepEqual(row.cutoffs.map(n=>Object.entries(row.histogram).filter(([score])=>+score>=n).reduce((a,[,count])=>a+count,0)),row.counts);assert.ok(row.cutoffs.every((n,i)=>i===0||n>row.cutoffs[i-1]));assert.ok(row.counts.every((n,i)=>n<=Math.floor(row.adultCount*[.005,.0005,.0001][i])));}
});
