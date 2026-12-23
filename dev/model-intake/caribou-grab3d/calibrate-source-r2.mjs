import {genetics} from '../../../src/genetics.js';
import {wildlifeRevision} from '../../../src/v4WildlifeFoundation.js';
import {expansionSpeciesReview} from '../../../src/v4ExpansionSpeciesReview.js';
const spec={...expansionSpeciesReview.Caribou,caribouReviewRevision:2};
const samples=65536;
for(const revision of [undefined,wildlifeRevision]){
 const scores=[];
 for(let i=0;i<samples;i++){
  const seed=i.toString(16).padStart(32,'0'),g=genetics(spec,seed,1,false,{sex:'Male',months:96,month:9,year:3,generatorVersion:revision});
  if(g.maturity>=.95)scores.push(g.score);
 }
 scores.sort((a,b)=>b-a);
 const cuts=[],counts=[];
 for(const rate of [.005,.0005,.0001]){
  const max=Math.max(1,Math.floor(scores.length*rate));let cut=scores[max-1];while(scores.filter(x=>x>=cut).length>max)cut++;
  if(cuts.length)cut=Math.max(cut,cuts.at(-1)+1);cuts.push(cut);counts.push(scores.filter(x=>x>=cut).length);
 }
 const histogram={};for(const x of scores)histogram[x]=(histogram[x]??0)+1;
 console.log(JSON.stringify({revision:revision??'legacy',sex:'Male',samples,adultCount:scores.length,cutoffs:cuts,counts,min:scores.at(-1),max:scores[0],histogram}));
}
