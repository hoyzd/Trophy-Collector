import {genetics} from "./genetics.js";
import {geometryFirstGenes,GEOMETRY_GENERATOR_VERSION} from "./v4GeometryGenetics.js";
// Generator version is assigned at birth/creation, never by load time or
// current software release. Untagged residents are permanently legacy.
const seed=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
export function tagNewResident(resident,enabled){
 if(!resident||!seed(resident.seed)||Object.hasOwn(resident,"generatorVersion"))return null;
 return enabled===true?{...resident,generatorVersion:GEOMETRY_GENERATOR_VERSION}:{...resident};
}
export function validResidentGenerator(resident){
 return !!resident&&seed(resident.seed)&&(!Object.hasOwn(resident,"generatorVersion")||
  resident.generatorVersion===GEOMETRY_GENERATOR_VERSION);
}
export function expressVersionedResident(spec,resident,life={}){
 if(!validResidentGenerator(resident))return null;
 const combined={...resident,...life,sex:resident.sex??life.sex,dna:resident.dna??life.dna};
 if(resident.generatorVersion===GEOMETRY_GENERATOR_VERSION){
  const result=geometryFirstGenes(spec,resident.seed,combined);
  return result?{...result,source:"geometry-first"}:null;
 }
 return {generatorVersion:0,source:"legacy",genes:genetics(spec,resident.seed,resident.prep??0,false,combined)};
}
