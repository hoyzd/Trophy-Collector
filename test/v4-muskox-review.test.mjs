import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {genetics,validGenes,trophyTier} from '../src/genetics.js';
import {formation,measure} from '../src/trophy.js';
import {crown} from '../src/anatomy.js';
import {renderedCrown} from '../src/v4RenderedCrown.js';
import {archivePhenotype,validArchivedPhenotype} from '../src/v4PhenotypeArchive.js';
import {expansionSpeciesReview,expansionSpeciesReviewGroups} from '../src/v4ExpansionSpeciesReview.js';
import {muskoxHornSection} from '../src/v4MuskoxReview.js';
const spec=expansionSpeciesReview['Musk ox'];
function get(sex,months,month){return genetics(spec,'ab'.repeat(16),0,false,{sex,months,month,generatorVersion:2});}
test('Ovibos inherited permanent horn hooks and body sexes are distinct; calf has no fabricated horns',()=>{
 const bull=get('Male',96,6),cow=get('Female',72,6),calf=get('Female',2,6),year=get('Male',12,6),next=get('Male',96,1);
 for(const g of [bull,cow,calf,year,next])assert.ok(validGenes(g));
 assert.equal(spec.reviewOnly,true);assert.equal(expansionSpeciesReviewGroups['Musk ox'],30);
 assert.equal(bull.seed,next.seed);assert.deepEqual(bull.metrics,next.metrics);assert.equal(bull.stage,'Permanent');
 assert.ok(bull.kg>cow.kg&&cow.kg>calf.kg);assert.ok(calf.kg>=8&&calf.kg<45);
 assert.ok(bull.length>cow.length&&cow.length>year.length);assert.equal(calf.development,0);assert.deepEqual(formation(spec,calf),[]);
 for(const g of [bull,cow,year]){
  const parts=formation(spec,g);assert.equal(parts.length,2);assert.ok(parts.every(p=>p.kind==='Horn'&&p.path.at(-1)[1]>Math.min(...p.path.map(v=>v[1]))));assert.deepEqual(measure(parts),g.metrics);
 }
 const mb=formation(spec,bull)[0],fb=formation(spec,cow)[0];assert.ok(mb.radius>fb.radius*1.8);
 const root=muskoxHornSection(mb,0,bull),tip=muskoxHornSection(mb,1,bull);
 assert.ok(root[0]>root[1]&&tip[0]<root[0]*.04);
 assert.ok(trophyTier({spec,g:{...cow,tier:4,score:1000}})<=3);
});
test('actual shared loft stamps measured Ovibos source crown paths and archive rejects forged shape or mixed revisions',()=>{
 const g=get('Male',96,6),head=new T.Group(),root=crown(head,spec,g),proof=renderedCrown(root,spec,g);
 assert.ok(proof);assert.equal(root.children.length,2);assert.deepEqual(proof.parts.map(p=>p.path),formation(spec,g).map(p=>p.path));
 const report={genes:g,bodyVersion:'private-muskox-review'},archived=archivePhenotype(report,spec,{identity:g.seed,recovered:true,bodyVersion:report.bodyVersion,parts:proof.parts});
 assert.ok(archived&&validArchivedPhenotype(archived,spec));
 assert.equal(validGenes({...g,caribouAntlerRevision:1}),false);
 const forged=structuredClone(archived);forged.phenotype.parts[0].path[1][0]+=2;assert.equal(validArchivedPhenotype(forged,spec),false);
});
import {muskoxScoreCutoffs} from '../src/v4MuskoxReview.js';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
test('exact licensed and articulated private Ovibos source, physical age morphs and calibrated high tiers',()=>{
 const path=new URL('../dev/model-intake/muskox-review/muskox-body-rig-v3.glb',import.meta.url),b=readFileSync(path);
 assert.equal(createHash('sha256').update(b).digest('hex'),'ef0fa726adc8e45b1b9890045063f76899173a36f97cbfd24ae324919dc0025e');
 const d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(d.asset.extras.sourceSha256,'7594d959bf3198fde5a62007febee754357d91bc3e57f6b01f127fa1991178ba');
 assert.equal(d.asset.extras.license,'CC0-1.0');assert.equal(d.asset.extras.reviewOnly,true);assert.equal(d.asset.extras.sourceCut.removedFaces,831);assert.equal(d.asset.extras.sourceCut.closedWeldedEdges,true);
 assert.equal(d.skins[0].joints.length,20);assert.deepEqual(d.meshes[0].extras.targetNames,['juvenileShortSkirt','femaleShoulder','juvenileMuzzle']);
 const rows=readFileSync(new URL('../dev/model-intake/muskox-review/rarity-report.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);
 assert.equal(rows.length,2);
 for(const row of rows){assert.equal(row.samples,65536);assert.equal(row.adultCount,64748);assert.deepEqual(row.cutoffs,muskoxScoreCutoffs[row.revision==='legacy'?'legacy':'revision']);assert.deepEqual(row.cutoffs.map(c=>Object.entries(row.histogram).filter(([s])=>Number(s)>=c).reduce((t,[,n])=>t+n,0)),row.counts);assert.ok(row.counts.every((n,i)=>n<=Math.floor(row.adultCount*[.005,.0005,.0001][i])));}
});
test('rendered horn mesh ring centers and base circumferences preserve measured physical lengths and mass',()=>{
 for(const g of [get('Male',96,6),get('Female',72,6),get('Male',12,6)]){
  const head=new T.Group(),root=crown(head,spec,g),parts=formation(spec,g);
  root.children.forEach((mesh,i)=>{
   const [n,last]=mesh.userData.rings,pos=mesh.geometry.attributes.position,centers=[],circ=[];
   for(let row=0;row<=last;row++){
    const p=Array.from({length:n},(_,k)=>new T.Vector3().fromBufferAttribute(pos,row*(n+1)+k));
    const c=p.reduce((a,v)=>a.add(v),new T.Vector3()).multiplyScalar(1/n);centers.push(c);
    circ.push(p.reduce((s,v,k)=>s+v.distanceTo(p[(k+1)%n]),0));
   }
   const length=centers.slice(1).reduce((s,p,i)=>s+p.distanceTo(centers[i]),0);
   const expected=parts[i].path.slice(1).reduce((s,p,j)=>s+Math.hypot(...p.map((x,k)=>x-parts[i].path[j][k])),0);
   assert.ok(Math.abs(length-expected)<.08);
   assert.ok(Math.abs(circ[0]/(2*Math.PI*parts[i].radius)-1)<.05);
  });
 }
});
import {habitat,expandVisitorCensus,express,herdGoal,validWildlife} from '../src/population.js';
import {wildlifeFamily} from '../src/v4WildlifeFoundation.js';
import {expansionMammalModels} from '../src/v4ExpansionMammalModels.js';
import {expansionMammals} from '../src/v4ExpansionMammals.js';
test('private Alaska Ovibos uses shared persistent inheritance and realistic herd census without live registration',()=>{
 const seed='ab'.repeat(16),region=13,w=habitat({},region,[spec],seed,false,true);assert.ok(expandVisitorCensus(w,region,[spec]));assert.equal(herdGoal(spec),30);
 const clone=JSON.parse(JSON.stringify(w)),roster=Object.assign(Array(region+1),{[region]:[spec]});
 assert.ok(validWildlife(clone,roster));const a=w.regions[region][spec.name][0],b=clone.regions[region][spec.name][0];assert.deepEqual(express(w,spec,a,region),express(clone,spec,b,region));
 assert.equal(wildlifeFamily(spec,[360,18,68],'Female').structure,'Horn');assert.ok(!Object.hasOwn(expansionMammalModels,spec.name));assert.ok(!expansionMammals.some(s=>s.name===spec.name));
});
