import {measureCrownV1} from "./v4CrownMeasure.js";
// Capture the actual geometry handed to the renderer. Do not generate a new
// animal from a seed when archiving a trophy. Legacy genes/score stay separate.
export const PHENOTYPE_VERSION=1;
const finite=x=>typeof x==="number"&&Number.isFinite(x);
const text=x=>typeof x==="string"&&x.length>0;
const kinds=new Set(["Beam","Horn","Tusk","Ossicone","Tine","Fused","Brow","Drop","Split","Extra","Kicker","Sticker"]);
const primary=new Set(["Beam","Horn","Tusk","Ossicone"]);
function copyPart(p){
 if(!p||![-1,1].includes(p.side)||!kinds.has(p.kind)||!finite(p.radius)||p.radius<=0||
    (p.tip!==undefined&&(!finite(p.tip)||p.tip<0||p.tip>1))||
    (p.palm!==undefined&&typeof p.palm!=="boolean")||
    !Array.isArray(p.path)||p.path.length<2||p.path.length>512||!Array.from(p.path).every(v=>Array.isArray(v)&&v.length===3&&Array.from(v).every(finite)))return null;
 return {side:p.side,kind:p.kind,radius:p.radius,path:p.path.map(v=>[...v]),broken:p.broken===true,
   ...(p.tip!==undefined?{tip:p.tip}:{}),...(p.palm!==undefined?{palm:p.palm}:{})};
}
export function capturePhenotype(spec,genes,rendered){
 if(!text(spec?.name)||!text(genes?.seed)||!text(rendered?.bodyVersion)||!Array.isArray(rendered.parts)||rendered.parts.length>100)return null;
 const parts=Array.from(rendered.parts,copyPart);
 if(parts.some(p=>!p)||parts.length&&!parts.some(p=>primary.has(p.kind)))return null;
 const metrics=parts.length?measureCrownV1(parts):null;
 if(metrics&&!Object.values(metrics).filter(v=>typeof v==="number").every(finite))return null;
 // Surface and damage only appear when the renderer explicitly supplies them.
 const surface=text(rendered.coat)?{coat:rendered.coat}:{};
 const marks=Array.isArray(rendered.marks)?rendered.marks.filter(text):[];
 return {version:PHENOTYPE_VERSION,identity:genes.seed,species:spec.name,bodyVersion:rendered.bodyVersion,
   sex:["Male","Female"].includes(genes.sex)?genes.sex:null,age:finite(genes.age)&&genes.age>=0?genes.age:null,storedWeightKg:finite(genes.kg)&&genes.kg>0?genes.kg:null,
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
