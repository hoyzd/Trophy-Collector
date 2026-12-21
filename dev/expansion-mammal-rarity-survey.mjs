// Independent deterministic cohorts, using the real game generator. Scores
// and upper-tier boundaries are game calibration, not wildlife world records.
import {expansionMammals} from "../src/v4ExpansionMammals.js";
import {genetics} from "../src/genetics.js";
import {wildlifeRevision} from "../src/v4WildlifeFoundation.js";
const n=Number(process.argv[2]??65536),offset=Number(process.argv[3]??0);
if(!Number.isSafeInteger(n)||n<10000||n>1000000||!Number.isSafeInteger(offset)||offset<0)throw Error("Invalid cohort");
for(const spec of expansionMammals)for(const sex of ["Male","Female"])for(const revision of [1,2]){
 // Maximum prep for legacy; revision 2's physical axes are prep-independent.
 const scores=[],masses=[];
 for(let i=0;i<n;i++){
  const seed=(offset+i+1).toString(16).padStart(32,"0");
  const g=genetics(spec,seed,1,false,{sex,month:9,...(revision===2?{generatorVersion:wildlifeRevision}:{})});
  if(g.maturity<.95)continue;
  scores.push(g.score);masses.push(g.kg);
 }
 scores.sort((a,b)=>a-b);masses.sort((a,b)=>a-b);
 // Strict ascending upper-tail cutoffs; avoid ties that inflate rare rates.
 const q=p=>scores[Math.floor((scores.length-1)*p)];
 const limits=[q(.995)+1,q(.9995)+1,q(.9999)+1];
 for(let i=1;i<3;i++)limits[i]=Math.max(limits[i],limits[i-1]+1);
 const tails=limits.map(v=>scores.filter(s=>s>=v).length);
 console.log(JSON.stringify({species:spec.name,sex,revision,n:scores.length,limits,tails,maxScore:scores.at(-1),maxMassKg:masses.at(-1)}));
}
