import {capturePhenotype} from "./v4Phenotype.js";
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
 const phenotype=capturePhenotype(spec,report.genes,rendered);
 if(!phenotype)return null;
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
 const expected=capturePhenotype(spec,g,{bodyVersion:p.bodyVersion,parts:p.parts,coat:p.surface?.coat,marks:p.marks});
 return !!expected&&same(p,expected);
}
export function archivedMeasurements(report,spec){
 if(!Object.hasOwn(report??{},"phenotype"))return {source:"legacy",metrics:report?.genes?.metrics??null};
 if(!validArchivedPhenotype(report,spec))return null;
 // Clone this small measurement block for inspection; never mutate an archive.
 return {source:"captured",metrics:JSON.parse(JSON.stringify(report.phenotype.metrics))};
}
