// Original adult Dusky grouse sex-specific candidate resolver; no substitutes,
// live registration, rarity, juvenile or unverified pigment rendering.
import {candidateSpecies,candidatePhenotype} from "../phase7-nonmammal/phenotype.mjs";
export function reviewDuskyAdult(identity){
 const p=candidatePhenotype("dusky-grouse",identity);
 if(!p||identity.months<candidateSpecies["dusky-grouse"].matureMonths)return null;
 const id=identity.sex==="Male"?"dusky-grouse-male":"dusky-grouse-female";
 return {id,identity:p.identity,dna:p.dna,sex:p.sex,months:p.months,path:"dev/model-intake/phase7-dusky-grouse/candidates/"+id+".glb",
  // Original models already embody sex-specific size. Apply only relative
  // inherited scaling, not second multiplication of the sex dimorphism.
  scale:p.scale.map(x=>x/p.referenceAdultScale),reviewOnly:true,releaseReady:false,
  pigment:p.pigment,pigmentVerified:false,rarity:null,score:null};
}
