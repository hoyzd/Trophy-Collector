// Review-only adapter. Reuse canonical saved identity/DNA; never register, launch
// or substitute a drake for a missing hen or a scaled adult for a juvenile.
import {candidateSpecies,candidatePhenotype} from "../phase7-nonmammal/phenotype.mjs";
import {seasonName} from "../../../src/population.js";
const rows=Object.freeze({
 "mallard-hen":{species:"mallard-duck",id:"mallard-hen",sex:"Female"},
 "mallard-drake":{species:"mallard-duck",id:"mallard-drake",sex:"Male"},
 "canada-goose":{species:"canada-goose",id:"canada-goose",sex:null},
 "rock-ptarmigan":{species:"rock-ptarmigan",id:"rock-ptarmigan",sex:"Male",season:"Winter"}
});
const root="dev/model-intake/phase7-bird-flight/candidates/";
export function reviewAdultFlightVariant(species,identity,month){
 const config=candidateSpecies[species], p=candidatePhenotype(species,identity);
 if(!p||!config||identity.months<config.matureMonths)return null;
 const row=Object.values(rows).find(r=>r.species===species&&(r.sex===null||r.sex===identity.sex));
 if(!row)return null;
 if(row.season&&(!Number.isInteger(month)||month<0||month>11||seasonName(month)!==row.season))return null;
 // Source rig +Z is forward, not previous candidate's +X. The source already
 // represents adult reference anatomy and sex; apply only relative inherited
 // per-individual size, so female size isn't inadvertently halved twice.
 const ratio=p.scale.map(s=>s/p.referenceAdultScale);
 return {id:row.id,species,sex:identity.sex,identity:p.identity,dna:p.dna,
  path:root+row.id+".glb",scale:[ratio[2],ratio[1],ratio[0]],forward:"+Z",season:row.season??null,
  reviewOnly:true,releaseReady:false,
  // Distinct source textures preserve the hen's mottled plumage. The earlier
  // +X mutation shader is not validated against a +Z folded-wing multi-material
  // rig; preserve intended trait without falsely depicting it.
  pigment:p.pigment,pigmentVerified:false,trophyScore:null,rarity:null};
}
