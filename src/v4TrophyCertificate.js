import {restoreArchivedPhenotype} from "./v4PhenotypeArchive.js";
import {crownBreakdown} from "./v4CrownMeasure.js";

// A read-only, deterministic presentation of an existing harvest.
// Never settle rewards, modify a report, regenerate geometry, or invent
// an official record-book score. All values keep their original units.
const nonnegative=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
const validId=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
const primary=new Set(["Beam","Horn","Tusk","Ossicone"]);
const row=(id,label,value,unit,indices=[])=>({id,label,value,unit,indices});
export function trophyCertificate(report,spec){
 const g=report?.genes;
 if(!validId(g?.seed)||typeof spec?.name!=="string"||!spec.name||report.side!==undefined)return null;
 const hasArchive=Object.hasOwn(report,"phenotype");
 const restored=hasArchive?restoreArchivedPhenotype(report,spec):null;
 const p=restored?.phenotype;
 const source=p?"archived":hasArchive?"unavailable":"legacy";
 const rows=[];
 const sideName=side=>spec.name==="Rhino"?(side<0?"Rear":"Front"):(side<0?"Left":"Right");
 if(p?.metrics){
  const breakdown=crownBreakdown(p.parts);
  const indicesFor=predicate=>p.parts.flatMap((part,i)=>predicate(part)?[i]:[]);
  // Each length/girth row points to the actual archived segment, not to
  // today's mesh child ordering. UI must map these only onto matching geometry.
  const m=p.metrics;
  if(spec.name!=="Rhino")rows.push(row("spread","Outer spread",m.spread,"cm",indicesFor(()=>true)));
  for(const side of [-1,1]){
   const entries=breakdown.sides.find(s=>s.side===side).primary;
   const indices=indicesFor(part=>part.side===side&&primary.has(part.kind));
   entries.forEach((part,i)=>{
    const index=indices[i],label=sideName(side)+" "+part.kind.toLowerCase()+(entries.length>1?" "+(i+1):"");
    rows.push(row("length-"+index,label+" length",part.lengthCm,"cm",[index]));
    rows.push(row("girth-"+index,label+" base circumference",part.baseCircumferenceCm,"cm",[index]));
   });
  }
  for(const [i,segment] of m.segments.entries()){
   if(primary.has(segment[1])||segment[1]==="Fused")continue;
   rows.push(row("segment-"+i,sideName(segment[0])+" "+segment[1].toLowerCase()+(segment[3]?" (broken)":""),segment[2],"cm",[i]));
  }
  if(p.parts.some(part=>part.kind==="Beam"))rows.push(row("points","Antler points",m.points,"count",indicesFor(()=>true)));
  rows.push(row("total","Total path length",m.total,"cm",indicesFor(()=>true)));
 }
 if(p?.body?.measured){
  for(const [key,label] of [["lengthCm","Body length"],["heightCm","Body height"],["widthCm","Body width"]])
   rows.push(row(key,label,p.body[key],"cm"));
 }
 // Recorded game facts are distinct from renderer-measured geometry.
 const facts=[];
 if(nonnegative(g.age))facts.push(row("age","Recorded age",g.age,"years"));
 if(nonnegative(g.kg))facts.push(row("weight","Recorded weight",g.kg,"kg"));
 const score=nonnegative(g.score)?{label:"Saved game score",value:g.score,unit:"game points"}:null;
 return {version:1,identity:g.seed,species:spec.name,source,
  date:nonnegative(report.date)?report.date:null,
  sex:["Male","Female"].includes(g.sex)?g.sex:null,
  form:typeof g.form==="string"?g.form:null,
  rows,facts,score,
  // Empty measurement rows are honest for old reports and unmeasured bodies.
  measurementMethod:p?.metrics?"crown-geometry-v1":p?.body?"body-dimensions-v1":null};
}
// Sequence is deterministic and skippable. No timer is needed in the data
// layer; a renderer may advance one row at a time or reveal all immediately.
export function certificateFrame(certificate,revealed=0){
 if(!certificate||!Array.isArray(certificate.rows)||!Number.isInteger(revealed)||revealed<0)return null;
 const count=Math.min(revealed,certificate.rows.length),complete=count===certificate.rows.length;
 return {rows:certificate.rows.slice(0,count),active:complete?null:certificate.rows[count],
  complete,score:complete?certificate.score:null};
}
