// Staged Eastern adult male visual phenotype. No live scoring or launch.
import {candidatePhenotype} from "../phase7-nonmammal/phenotype.mjs";
import {decode,randomStream} from "../../../src/dna.js";
const unit=x=>Math.max(0,Math.min(1,x));
export function easternAdultMale(identity){
 const p=candidatePhenotype("eastern-wild-turkey",identity);
 if(!p||identity.sex!=="Male"||identity.months<24)return null;
 const d=decode(identity.dna),r=randomStream(identity.seed+"/eastern-turkey/appendage");
 const maturity=unit((identity.months-24)/60),beard=.72+.52*maturity+.27*d.tone;
 const spur=.64+.48*maturity+.17*d.mass;
 // Stable independent asymmetry and body size; no whitetail measurement
 // constants, no reroll, and no trophy rarity derived from numbers alone.
 return {id:p.identity,dna:p.dna,months:p.months,bodyScale:p.scale,
   boneScale:{Beard:[1,beard,1],SpurL:[spur*(.94+.12*r()),1,1],SpurR:[spur*(.94+.12*r()),1,1]},
   reviewOnly:true,releaseReady:false,pigment:p.pigment,pigmentVerified:false,score:null,rarity:null};
}
export function measuredEasternAppendages(phenotype,actual){
 if(!phenotype?.reviewOnly||!actual)return null;
 const lengths={};
 for(const key of ["Beard","SpurL","SpurR"]){
  const part=actual[key];
  if(!part||!Array.isArray(part.anchor)||part.anchor.length!==3||!part.anchor.every(Number.isFinite)||!Array.isArray(part.points)||part.points.length<20||part.points.some(p=>p.length!==3||!p.every(Number.isFinite)))return null;
  lengths[key]=Math.round(Math.max(...part.points.map(p=>Math.hypot(...p.map((x,i)=>x-part.anchor[i]))))*1000)/1000;
  if(!Number.isFinite(lengths[key])||lengths[key]<=.001)return null;
 }
 return {identity:phenotype.id,actualModelLengthsM:lengths,reviewOnly:true,trophyScore:null,rarity:null};
}
