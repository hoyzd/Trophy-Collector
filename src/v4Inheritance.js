import {genome,validDNA,randomStream} from "./dna.js";
import {GEOMETRY_GENERATOR_VERSION} from "./v4GeometryGenetics.js";
// New-generation births inherit one allele at each locus from each parent
// (plus the existing rare mutation model). No score-based paternal bias.
const seedId=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
export function geometryOffspring({seed,species,mother,father,born}={}){
 if(!seedId(seed)||typeof species!=="string"||!species||!Number.isSafeInteger(born)||
    !seedId(mother?.seed)||!seedId(father?.seed)||mother.seed===father.seed||
    [mother.seed,father.seed].includes(seed)||mother.species!==species||father.species!==species||
    mother.sex!=="Female"||father.sex!=="Male"||!validDNA(mother.dna)||!validDNA(father.dna))return null;
 const sex=randomStream(seed+"/sex")()<.5?"Female":"Male";
 return {seed,dna:genome(seed,mother.dna,father.dna,0),sex,born,parents:[mother.seed,father.seed],
  generatorVersion:GEOMETRY_GENERATOR_VERSION};
}
