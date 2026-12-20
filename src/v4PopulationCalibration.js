import {genetics,traits} from "./genetics.js";
import {formation,measure} from "./trophy.js";
import {randomStream} from "./dna.js";
import {calibrateRarity,classifyRarity} from "./v4Rarity.js";
// Offline analysis of the current actual generator, not live rarity tuning.
// Separate training and held-out populations, no prep boosts or named bosses.
export function populationSamples(spec,{count=2000,seed="training",ageMonths,farmRack=false}={}){
 if(!spec||!traits[spec.name]?.[2]||!Number.isSafeInteger(count)||count<1||count>50000||
    !Number.isSafeInteger(ageMonths)||ageMonths<12||ageMonths>traits[spec.name][1]*12)return null;
 const cohort="male-hard-"+ageMonths+"m"+(farmRack?"-farm":"");
 const random=randomStream(seed+"/"+spec.name),samples=[];
 for(let i=0;i<count;i++){
   const identity=Array.from({length:4},()=>Math.floor(random()*4294967296).toString(16).padStart(8,"0")).join("");
   const genes=genetics(spec,identity,0,false,{months:ageMonths,sex:"Male",month:9,...(farmRack?{farmRack:1}:{})});
   const parts=formation(spec,genes);
   if(!parts.length)continue;
   const m=measure(parts);
   const value=m.total+.42*m.spread+.9*m.mass-.24*m.difference;
   if(!Number.isFinite(value))continue;
   samples.push({species:spec.name,method:"geometry-raw-v1",cohort,value});
 }
 return samples;
}
export function analyzePopulation(spec,options={}){
 const training=populationSamples(spec,{...options,seed:(options.seed??"baseline")+"/training"});
 const holdout=populationSamples(spec,{...options,seed:(options.seed??"baseline")+"/holdout"});
 if(!training?.length||!holdout?.length)return null;
 const {species,method,cohort}=training[0];
 const calibration=calibrateRarity({species,method,cohort,samples:training});
 if(!calibration)return null;
 const counts=Array(7).fill(0);
 for(const animal of holdout)counts[classifyRarity(animal,calibration).tier]++;
 return {species,method,cohort,training:training.length,holdout:holdout.length,
  thresholds:calibration.thresholds,counts,frequencies:counts.map(n=>n/holdout.length),
  highestTierWithheld:calibration.recordFloor===null};
}
