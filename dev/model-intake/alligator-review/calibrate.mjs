import {genetics} from '../../../src/genetics.js';
import {expansionSpeciesReview} from '../../../src/v4ExpansionSpeciesReview.js';
import {wildlifeRevision} from '../../../src/v4WildlifeFoundation.js';
const spec=expansionSpeciesReview['American alligator'],samples=65536;
for(const rev of [undefined,wildlifeRevision])for(const sex of ['Male','Female']){
 const scores=[];
 for(let i=0;i<samples;i++){
  const seed=i.toString(16).padStart(32,'0'),g=genetics(spec,seed,1,false,{sex,months:240,year:3,month:7,generatorVersion:rev});
  if(g.maturity>=.95)scores.push(g.score);
 }
 scores.sort((a,b)=>b-a);
 const cuts=[],counts=[];
 for(const rate of [.005,.0005,.0001]){
  const max=Math.max(1,Math.floor(scores.length*rate));let c=scores[max-1];while(scores.filter(x=>x>=c).length>max)c++;if(cuts.length)c=Math.max(c,cuts.at(-1)+1);cuts.push(c);counts.push(scores.filter(x=>x>=c).length);
 }
 const histogram={};for(const score of scores)histogram[score]=(histogram[score]??0)+1;
 console.log(JSON.stringify({species:spec.name,revision:rev??'legacy',sex,samples,adultCount:scores.length,cutoffs:cuts,counts,histogram,min:scores.at(-1),max:scores[0]}));
}
