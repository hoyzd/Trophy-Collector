import {formation} from "./trophy.js";
import {crownBreakdown} from "./v4CrownMeasure.js";
import {renderedCrown} from "./v4RenderedCrown.js";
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
 // Staged permanent Bighorn geometry cannot silently change its age-linked
 // annuli, measured roots, or path between encounter and restored archive.
 // Future recorded damage will require its own validated additive revision.
 if(report.genes.bighornHornRevision!==undefined||report.genes.mountainGoatHornRevision!==undefined||report.genes.caribouAntlerRevision!==undefined||report.genes.muskoxHornRevision!==undefined){
  const expectedSpecies=report.genes.muskoxHornRevision===1?"Musk ox":report.genes.bighornHornRevision===1?"Bighorn sheep":report.genes.mountainGoatHornRevision===1?"Mountain goat":[1,2].includes(report.genes.caribouAntlerRevision)?"Caribou":null;
  if(spec?.name!==expectedSpecies)return null;
  const expected=capturePhenotype(spec,report.genes,{bodyVersion:rendered.bodyVersion,parts:formation(spec,report.genes)});
  if(!expected||!same(phenotype.parts,expected.parts))return null;
 }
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
 if(g.bighornHornRevision!==undefined||g.mountainGoatHornRevision!==undefined||g.caribouAntlerRevision!==undefined||g.muskoxHornRevision!==undefined){
  const expectedSpecies=g.muskoxHornRevision===1?"Musk ox":g.bighornHornRevision===1?"Bighorn sheep":g.mountainGoatHornRevision===1?"Mountain goat":[1,2].includes(g.caribouAntlerRevision)?"Caribou":null;
  if(spec.name!==expectedSpecies)return false;
  const canonical=capturePhenotype(spec,g,{bodyVersion:p.bodyVersion,parts:formation(spec,g)});
  if(!canonical||!same(canonical.parts,p.parts))return false;
 }
 if(expected&&p.body!==undefined)expected=captureBodyDimensions(expected,{...p.body,identity:p.identity,bodyVersion:p.bodyVersion});
 return !!expected&&same(p,expected);
}
export function archivedMeasurements(report,spec){
 if(!Object.hasOwn(report??{},"phenotype"))return {source:"legacy",metrics:report?.genes?.metrics??null};
 const restored=restoreArchivedPhenotype(report,spec);
 if(!restored)return null;
 // Clone this small measurement block for inspection; never mutate an archive.
 return {source:"captured",metrics:JSON.parse(JSON.stringify(restored.phenotype.metrics))};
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

// Add optional, compact evidence only at the real Free Hunt settlement.
// A missing/stale renderer proof must never prevent the ordinary reward.
const archiveBudget=256*1024;
const snapshotLimit=32*1024;
export function archiveRecoveredCrown(report,actor,priorReports=[]){
 if(!report||actor?.mode!=="down"||actor.paid!==true||report.genes!==actor.genes||
    !text(actor.bodyVersion)||report.bodyVersion!==actor.bodyVersion||
    !Array.isArray(priorReports))return report;
 const proof=renderedCrown(actor.crownRoot,actor.spec,actor.genes);
 if(!proof?.parts.length)return report;
 const captured=archivePhenotype(report,actor.spec,{
  identity:proof.identity,recovered:true,bodyVersion:actor.bodyVersion,parts:proof.parts
 });
 if(!captured)return report;
 const packed=packArchivedPhenotype(captured,actor.spec);
 if(!packed)return report;
 const size=JSON.stringify(packed.phenotype).length;
 if(size>snapshotLimit)return report;
 let used=size;
 for(const old of priorReports){
  if(old?.phenotype)used+=JSON.stringify(old.phenotype).length;
  if(used>archiveBudget)return report;
 }
 return packed;
}

// Lodge reads never derive an archived measurement from today's generator.
// Focus markers are usable only when the displayed crown matches every saved path.
export function archivedCrownInspection(report,spec,root,genes){
 if(!Object.hasOwn(report??{},"phenotype"))
  return {source:"legacy",metrics:report?.genes?.metrics??null,breakdown:null,focus:true};
 const restored=restoreArchivedPhenotype(report,spec);
 if(!restored)return {source:"unavailable",metrics:null,breakdown:null,focus:false};
 const p=restored.phenotype,proof=renderedCrown(root,spec,genes);
 // Identical paths alone do not establish that the displayed animal is the
 // harvested animal or that its crown comes from the recorded season.
 const current=proof&&proof.identity===p.identity&&
  proof.stage===(report.genes.stage??null)&&proof.year===(report.genes.year??null)&&
  capturePhenotype(spec,genes,{bodyVersion:p.bodyVersion,parts:proof.parts});
 return {source:"captured",metrics:JSON.parse(JSON.stringify(p.metrics)),
  breakdown:crownBreakdown(p.parts),focus:!!current&&same(current.parts,p.parts)};
}
