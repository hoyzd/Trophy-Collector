// Review-only rarity calibration. Exact generated physical horn path scores,
// independent 65,536 mature seeds per sex/revision. Not live registration.
import {writeFileSync} from 'node:fs';
import {genetics} from '../../src/genetics.js';
import {expansionSpeciesReview} from '../../src/v4ExpansionSpeciesReview.js';
import {wildlifeRevision} from '../../src/v4WildlifeFoundation.js';
const name=process.argv[2]??'Bighorn sheep',spec=expansionSpeciesReview[name],samples=65536,output=[];if(!['Bighorn sheep','Mountain goat','Snowshoe hare','Caribou'].includes(name))throw Error('Unsupported review species');
for(const revision of ['legacy','inherited'])for(const sex of ['Male','Female']){
 const histogram={},mature=name==='Snowshoe hare'?36:96;
 for(let i=0;i<samples;i++){
  const seed=`${i.toString(16).padStart(8,'0')}abcd01ef${(Math.imul(i+1,0x9e3779b1)>>>0).toString(16).padStart(8,'0')}cd0f9999`;
  const g=genetics(spec,seed,revision==='legacy'?1:0,false,{months:mature,sex,month:name==='Caribou'?9:5,generatorVersion:revision==='legacy'?null:wildlifeRevision});
  histogram[g.score]=(histogram[g.score]??0)+1;
 }
 const scores=Object.keys(histogram).map(Number).sort((a,b)=>a-b),maximum=scores.at(-1),countAt=n=>scores.filter(v=>v>=n).reduce((sum,v)=>sum+histogram[v],0);
 const cutoffs=[];for(const fraction of [.005,.0005,.0001]){let n=Math.max(scores[0],(cutoffs.at(-1)??0)+1);while(countAt(n)>Math.floor(samples*fraction))n++;cutoffs.push(n);}
 output.push({species:spec.name,revision,sex,samples,mature,maximum,cutoffs,counts:cutoffs.map(countAt),histogram});
 console.log(revision,sex,cutoffs,cutoffs.map(countAt));
}
writeFileSync(new URL(name==='Caribou'?'caribou-review/rarity-report.json':name==='Snowshoe hare'?'snowshoe-hare-review/rarity-report.json':name==='Mountain goat'?'mountain-goat-review/rarity-report.json':'bighorn-review/rarity-report.json',import.meta.url),JSON.stringify(output,null,2)+'\n');
