import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {crown} from '../src/anatomy.js';
import {formation,measure} from '../src/trophy.js';
import {genetics,validGenes,trophyScoreCutoffs} from '../src/genetics.js';
import {archivePhenotype,validArchivedPhenotype,packArchivedPhenotype,restoreArchivedPhenotype} from '../src/v4PhenotypeArchive.js';
import {renderedCrown} from '../src/v4RenderedCrown.js';
import {expansionSpeciesReview} from '../src/v4ExpansionSpeciesReview.js';
import {caribouSourceSeatSpacing} from '../src/v4CaribouReview.js';
const old=expansionSpeciesReview.Caribou,newSpec={...old,caribouReviewRevision:2};
function get(spec,sex,months,month){return genetics(spec,'ab'.repeat(16),0,false,{sex,months,month,generatorVersion:2});}
test('source-specific new antler phenotype is explicit and cannot reroll original archived revision',()=>{
 const a=get(old,'Male',96,9),b=get(newSpec,'Male',96,9);
 assert.equal(a.caribouAntlerRevision,1);assert.equal(a.score,116);assert.equal(a.length,104.5);assert.equal(a.metrics.spread,58.2);
 assert.equal(b.caribouAntlerRevision,2);assert.equal(a.seed,b.seed);assert.equal(a.kg,b.kg);assert.equal(a.length,b.length);
 assert.notDeepEqual(a.metrics,b.metrics);assert.ok(validGenes(a));assert.ok(validGenes(b));assert.equal(get(old,'Male',96,9).score,a.score);
 for(const [sex,months,month] of [['Male',96,9],['Female',72,1],['Female',9,7]]){
  const g=get(newSpec,sex,months,month),parts=formation(newSpec,g);assert.ok(validGenes(g));
  const beams=parts.filter(p=>p.kind==='Beam');assert.equal(beams.length,2);
  assert.ok(Math.abs(beams[1].path[0][2]-beams[0].path[0][2]-caribouSourceSeatSpacing(g))<1e-10);
  assert.deepEqual(measure(parts),g.metrics);
 }
 const shed=get(newSpec,'Male',96,1);assert.equal(shed.stage,'Shed');assert.deepEqual(formation(newSpec,shed),[]);assert.ok(validGenes(shed));
});
test('actual shared crown loft stamps exact explicit revision paths and archives without rewriting old records',()=>{
 for(const spec of [old,newSpec]){
  const g=get(spec,'Male',96,9),head=new T.Group(),root=crown(head,spec,g),proof=renderedCrown(root,spec,g);
  assert.ok(proof);assert.deepEqual(proof.parts.map(p=>p.path),formation(spec,g).map(p=>p.path));
  const report={genes:g,bodyVersion:'private-source-review'};
  const archived=archivePhenotype(report,spec,{identity:g.seed,recovered:true,bodyVersion:report.bodyVersion,parts:proof.parts});assert.ok(archived);
  assert.ok(validArchivedPhenotype(archived,spec));const packed=packArchivedPhenotype(archived,spec);assert.ok(packed);assert.deepEqual(restoreArchivedPhenotype(packed,spec),archived);
  const falseGene={...g,caribouAntlerRevision:g.caribouAntlerRevision===1?2:1};
  assert.equal(validGenes(falseGene),false);assert.equal(validArchivedPhenotype({...archived,genes:falseGene},spec),false);
 }
});
import {readFileSync} from 'node:fs';
import {caribouSourceCutoffs} from '../src/v4CaribouReview.js';
test('separate exact hard-antler source revision calibration retains rare mature male tails',()=>{
 const rows=readFileSync(new URL('../dev/model-intake/caribou-grab3d/source-r2-rarity.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);
 assert.equal(rows.length,2);
 for(const row of rows){
  assert.equal(row.adultCount,65536);assert.equal(row.samples,65536);const expected=caribouSourceCutoffs[row.revision==='legacy'?'legacy':'revision'];
  assert.deepEqual(row.cutoffs,expected);
  const exact=expected.map(c=>Object.entries(row.histogram).filter(([score])=>Number(score)>=c).reduce((s,[,n])=>s+n,0));
  assert.deepEqual(row.counts,exact);assert.ok(exact[0]<=327&&exact[1]<=32&&exact[2]<=6);
 }
 const male=get(newSpec,'Male',96,9),female=get(newSpec,'Female',72,1);
 assert.deepEqual(trophyScoreCutoffs(newSpec,male),[165,178,186]);assert.equal(trophyScoreCutoffs(newSpec,female),null);
 assert.deepEqual(trophyScoreCutoffs(old,get(old,'Male',96,9)),[146,156,164]);
});
