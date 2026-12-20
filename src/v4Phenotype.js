import {measure} from "./trophy.js";
// Capture the actual geometry handed to the renderer. Do not generate a new
// animal from a seed when archiving a trophy. Legacy genes/score stay separate.
export const PHENOTYPE_VERSION=1;
const finite=x=>typeof x==="number"&&Number.isFinite(x);
const text=x=>typeof x==="string"&&x.length>0;
const kinds=new Set(["Beam","Horn","Tusk","Ossicone","Tine","Fused","Brow","Branch","Palm"]);
const primary=new Set(["Beam","Horn","Tusk","Ossicone"]);
function copyPart(p){
 if(!p||![-1,1].includes(p.side)||!text(p.kind)||!finite(p.radius)||p.radius<0||
    !Array.isArray(p.path)||p.path.length<2||!Array.from(p.path).every(v=>Array.isArray(v)&&v.length===3&&Array.from(v).every(finite)))return null;
 return {side:p.side,kind:p.kind,radius:p.radius,path:p.path.map(v=>[...v]),broken:p.broken===true};
}
export function capturePhenotype(spec,genes,rendered){
 if(!text(spec?.name)||!text(genes?.seed)||!text(rendered?.bodyVersion)||!Array.isArray(rendered.parts))return null;
 const parts=Array.from(rendered.parts,copyPart);
 if(parts.some(p=>!p)||parts.length&&!parts.some(p=>primary.has(p.kind)))return null;
 const metrics=parts.length?measure(parts):null;
 if(metrics&&!Object.values(metrics).filter(v=>typeof v==="number").every(finite))return null;
 // Surface and damage only appear when the renderer explicitly supplies them.
 const surface=text(rendered.coat)?{coat:rendered.coat}:{};
 const marks=Array.isArray(rendered.marks)?rendered.marks.filter(text):[];
 return {version:PHENOTYPE_VERSION,identity:genes.seed,species:spec.name,bodyVersion:rendered.bodyVersion,
   sex:genes.sex,age:finite(genes.age)?genes.age:null,storedWeightKg:finite(genes.kg)?genes.kg:null,
   surface,marks:[...new Set(marks)],parts,metrics};
}
// Separate game index from legacy scores and official record-book methods.
// Reference values must be calibrated per species before enabling this.
export function measuredIndex(phenotype,reference){
 const m=phenotype?.metrics;
 if(!m||!reference||reference.species!==phenotype.species||
    reference.method!=="geometry-index-v1"||!finite(reference.normalizerCm)||reference.normalizerCm<=0)return null;
 const value=m.total+.42*m.spread+.9*m.mass-.24*m.difference;
 return {species:phenotype.species,method:reference.method,value:Math.round(16+96*value/reference.normalizerCm)};
}
