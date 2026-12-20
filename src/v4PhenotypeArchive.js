import {capturePhenotype} from "./v4Phenotype.js";
import {captureBodyDimensions} from "./v4TrophyMeasurement.js";
import {packCrown,unpackCrown} from "./v4PackedCrown.js";
// Optional extension on a harvested report. Old reports do not get silently
// regenerated. Only a capture from the actual recovered actor may attach one.
const text=x=>typeof x==="string"&&x.length>0;
const same=(a,b)=>{
 if(a===b)return true;
 if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
};
export function archivePhenotype(report,spec,rendered){
 if(!report?.genes||!text(report.genes.seed)||Object.hasOwn(report,"phenotype"))return null;
 if(rendered?.identity!==report.genes.seed||rendered?.recovered!==true||
    (report.bodyVersion!==undefined&&rendered.bodyVersion!==report.bodyVersion))return null;
 let phenotype=capturePhenotype(spec,report.genes,rendered);
 if(!phenotype)return null;
 if(rendered.body!==undefined){
  phenotype=captureBodyDimensions(phenotype,{...rendered.body,identity:rendered.identity,bodyVersion:rendered.bodyVersion});
  if(!phenotype)return null;
 }
 return {...report,phenotype};
}
// Recompute only on validation/restore, not when glassing or posing a model.
// Unknown snapshots are rejected without changing the old report.
export function validArchivedPhenotype(report,spec){
 if(!report||typeof report!=="object")return false;
 if(!Object.hasOwn(report,"phenotype"))return true;
 const p=report.phenotype,g=report.genes;
 if(!p||!g||p.identity!==g.seed||p.species!==spec?.name||
    (report.bodyVersion!==undefined&&p.bodyVersion!==report.bodyVersion))return false;
 let expected=capturePhenotype(spec,g,{bodyVersion:p.bodyVersion,parts:p.parts,coat:p.surface?.coat,marks:p.marks});
 if(expected&&p.body!==undefined)expected=captureBodyDimensions(expected,{...p.body,identity:p.identity,bodyVersion:p.bodyVersion});
 return !!expected&&same(p,expected);
}
export function archivedMeasurements(report,spec){
 if(!Object.hasOwn(report??{},"phenotype"))return {source:"legacy",metrics:report?.genes?.metrics??null};
 if(!validArchivedPhenotype(report,spec))return null;
 // Clone this small measurement block for inspection; never mutate an archive.
 return {source:"captured",metrics:JSON.parse(JSON.stringify(report.phenotype.metrics))};
}

// Optional compact serialization. Runtime consumers continue to receive the
// same validated snapshot with exact coordinates; no lossy rounding.
export function packArchivedPhenotype(report,spec){
 if(!report?.phenotype||!validArchivedPhenotype(report,spec))return null;
 const {parts,...meta}=report.phenotype,packed=packCrown(parts);
 return packed?{...report,phenotype:{...meta,packed}}:null;
}
export function restoreArchivedPhenotype(report,spec){
 if(!report?.phenotype?.packed)return validArchivedPhenotype(report,spec)?report:null;
 if(Object.hasOwn(report.phenotype,"parts"))return null;
 const {packed,...meta}=report.phenotype,parts=unpackCrown(packed);
 if(!parts)return null;
 const restored={...report,phenotype:{...meta,parts}};
 return validArchivedPhenotype(restored,spec)?restored:null;
}
