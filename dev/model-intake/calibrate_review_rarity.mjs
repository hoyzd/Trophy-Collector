// Deterministic staged maturation/score survey; game index, not a hunting
// organization scoring method. Regeneration requires no live registration.
import {genetics} from "../../src/genetics.js";
import {wildlifeRevision} from "../../src/v4WildlifeFoundation.js";
import {expansionSpeciesReview} from "../../src/v4ExpansionSpeciesReview.js";
const samples=Number(process.argv[2]??65536);
if(!Number.isSafeInteger(samples)||samples<1000)throw Error("Insufficient calibration");
const rows=[];
for(const spec of [expansionSpeciesReview.Pronghorn,expansionSpeciesReview.Marmot])for(const revision of [undefined,wildlifeRevision])for(const sex of ["Male","Female"]){
 if(spec.name==="Pronghorn"&&sex==="Female")continue; // approved doe high-tier cap
 const scores=[];
 for(let i=0;i<samples;i++){
  const seed=i.toString(16).padStart(32,"0"),g=genetics(spec,seed,1,false,{sex,months:72,month:8,year:3,generatorVersion:revision});
  if(g.maturity>=.95)scores.push(g.score);
 }
 scores.sort((a,b)=>b-a);
 const rates=[.005,.0005,.0001],cutoffs=[],counts=[];
 for(const rate of rates){
  const target=Math.max(1,Math.floor(scores.length*rate));let n=scores[target-1];
  while(scores.filter(v=>v>=n).length>target)n++;
  if(cutoffs.length)n=Math.max(n,cutoffs.at(-1)+1);
  cutoffs.push(n);counts.push(scores.filter(v=>v>=n).length);
 }
 const histogram=Object.fromEntries([...new Set(scores)].sort((a,b)=>a-b).map(n=>[n,scores.filter(x=>x===n).length]));
 rows.push({species:spec.name,revision:revision??"legacy",sex,samples,adultCount:scores.length,cutoffs,counts,histogram,min:scores.at(-1),max:scores[0]});
 console.log(JSON.stringify(rows.at(-1)));
}
