// Independent deterministic cohorts, using the real game generator. Scores
// and upper-tier boundaries are game calibration, not wildlife world records.
import {expansionMammals} from "../src/v4ExpansionMammals.js";
import {genetics,trophyScoreCutoffs,trophyTier} from "../src/genetics.js";
import {wildlifeRevision} from "../src/v4WildlifeFoundation.js";
const n=Number(process.argv[2]??65536),offset=Number(process.argv[3]??0);
if(!Number.isSafeInteger(n)||n<10000||n>1000000||!Number.isSafeInteger(offset)||offset<0)throw Error("Invalid cohort");
for(const spec of expansionMammals)for(const sex of ["Male","Female"])for(const revision of [1,2]){
 // Maximum prep for legacy; revision 2's physical axes are prep-independent.
 const scores=[],masses=[],tiers=Array(8).fill(0);
 for(let i=0;i<n;i++){
  const seed=(offset+i+1).toString(16).padStart(32,"0");
  const g=genetics(spec,seed,1,false,{sex,month:9,...(revision===2?{generatorVersion:wildlifeRevision}:{})});
  if(g.maturity<.95)continue;
  scores.push(g.score);masses.push(g.kg);tiers[trophyTier({spec,g})]++;
 }
 scores.sort((a,b)=>a-b);masses.sort((a,b)=>a-b);
 // Strict ascending upper-tail cutoffs; avoid ties that inflate rare rates.
 const q=p=>scores[Math.floor((scores.length-1)*p)];
 const limits=[q(.995)+1,q(.9995)+1,q(.9999)+1];
 for(let i=1;i<3;i++)limits[i]=Math.max(limits[i],limits[i-1]+1);
 const tails=limits.map(v=>scores.filter(s=>s>=v).length);
 const applied=trophyScoreCutoffs(spec,{sex,...(revision===2?{generatorVersion:wildlifeRevision}:{})});
 if(!applied||applied.length!==3||tiers[7]===0||tiers[7]/scores.length>.001||tiers[6]/scores.length>.004||tiers[5]/scores.length>.02)throw Error("Upper rarity distribution failed "+spec.name+" "+sex+" "+revision+" "+JSON.stringify(tiers));
 console.log(JSON.stringify({species:spec.name,sex,revision,n:scores.length,limits,tails,applied,tiers,maxScore:scores.at(-1),maxMassKg:masses.at(-1)}));
}
