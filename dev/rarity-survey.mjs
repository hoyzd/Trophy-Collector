// Reproduce candidate score calibration using actual generation, not a rarity roll.
import {species} from "../src/game.js";
import {genetics,trophyScoreCutoffs,trophyTier} from "../src/genetics.js";
const count=Number(process.argv[2]??16384),offset=Number(process.argv[3]??0);
if(!Number.isSafeInteger(count)||count<1||count>1000000||!Number.isSafeInteger(offset)||offset<0)throw Error("Invalid sample");
for(const prep of [0,.5,1]){
 for(const spec of species)for(const sex of ["Male","Female"]){
  const scores=[],tiers=Array(8).fill(0);
  for(let i=0;i<count;i++){
   const seed=(offset+i+1).toString(16).padStart(32,"0");
   const g=genetics(spec,seed,prep,false,{sex,month:9});
   if(g.maturity<.95)continue;
   scores.push(g.score);tiers[trophyTier({spec,g,mode:"Free Hunt"})]++;
  }
  scores.sort((a,b)=>a-b);
  const q=p=>scores[Math.floor((scores.length-1)*p)];
  console.log(JSON.stringify({species:spec.name,sex,prep,n:scores.length,cutoffs:trophyScoreCutoffs(spec,{sex}),quantiles:[q(.995),q(.9995),q(.9999)],max:scores.at(-1),tiers}));
 }
}
// Candidate limits were derived from 16,384 seeds per eligible sex/species at
// prep=1, September, maturity >=.95, using ascending integer upper-tail cutoffs.
// This intentionally stress-tests the highest prep boost in the legacy generator;
// it is not an estimate of encounters in persistent populations. Ohio farm-rack
// inches are excluded here and retain their separately calibrated boundaries.
// Independent offsets and persistent age/nutrition/prep mixes are release gates.
