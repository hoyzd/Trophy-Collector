// Staged correct-sex Eastern adult selector. No substitute for juvenile,
// unvalidated mutation pigment or unsupported field flight; no live score.
import {candidatePhenotype} from "../phase7-nonmammal/phenotype.mjs";
import {easternAdultMale} from "./individual.mjs";
const root="dev/model-intake/phase7-eastern-turkey/candidates/";
export function reviewEasternAdult(identity){
 const p=candidatePhenotype("eastern-wild-turkey",identity);if(!p)return null;
 if(identity.sex==="Male"){const male=easternAdultMale(identity);return male?{...male,sex:"Male",path:root+"eastern-wild-turkey.glb",scale:p.scale}:null;}
 if(identity.sex!=="Female"||identity.months<12)return null;
 return {id:p.identity,dna:p.dna,months:p.months,sex:"Female",path:root+"eastern-turkey-hen.glb",
  // Authored hen has its own adult body size, not a scaled male model.
  scale:p.scale.map(x=>x/p.referenceAdultScale),reviewOnly:true,releaseReady:false,pigment:p.pigment,pigmentVerified:false,
  trophyScore:null,rarity:null,measurementStatus:"male appendages not present"};
}
