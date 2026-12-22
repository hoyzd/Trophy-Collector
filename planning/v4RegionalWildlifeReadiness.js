// Staged wildlife/model coverage audit: consumes real canonical runtime data,
// exact candidate manifests and authored assignments. It NEVER registers a
// model, spawns a resident, grants campaign access or treats CI as visual QA.
import {species,regions} from "../src/game.js";
import {traits} from "../src/genetics.js";
import {supported,currentBodyVersion} from "../src/wildlife.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {expansionSiteWildlifeWeight} from "../src/v4ExpansionEcology.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
import {expansionBuildRegistry} from "../src/v4ExpansionRegistry.js";
import {regionIds,regionSlot} from "../src/v4RegionSlots.js";
import {order as legacyOrder} from "../src/story.js";
import {locations} from "../src/farm.js";

const own=(o,key)=>Object.prototype.hasOwnProperty.call(o??{},key);
const text=s=>typeof s==="string"&&s.length>0;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const hex=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
const arr=v=>Array.isArray(v)?v:[];
const order=[...legacyOrder,...regionIds.map((_,i)=>i).filter(i=>i>=8)];
export const wildlifeAuditRegionOrder=Object.freeze(order.map(i=>regionIds[i]));
// Conservative candidate-review families, not runtime aliases. They group
// labels that need identity/variant review before being counted as independent
// species or sharing a donor. Existing canonicalExpansionSpecies is the ONLY
// spelling alias permitted to resolve a live species. In particular African
// buffalo is not silently resolved to Buffalo, and Forest elephant is not
// grouped with Elephant. Do not use these families for runtime spawning.
const reviewFamilies=Object.freeze([
 ["Wild turkey","Eastern wild turkey","Osceola turkey","Rio Grande turkey"],
 ["Wild boar","Feral hog","Feral pig"],
 ["Brown bear","Grizzly","Kodiak bear","Himalayan brown bear"],
 ["Gray wolf","Tibetan wolf"],
 ["Buffalo","African buffalo","Forest buffalo"]
]);
function family(label){return reviewFamilies.find(f=>f.includes(label))?.[0]??label;}
// Stable nonmammal input records identify species by exact scientific name and
// pinned candidate ID. These common-name associations are explicit evidence
// matching, not alternate released model registrations. Generic Caiman and
// geographic turkey variants require separate identity/visual review.
const nonMammalNames=Object.freeze({
 "american-alligator":["Alligator mississippiensis","American alligator"],
 "green-iguana":["Iguana iguana","Green iguana"],
 "mallard-duck":["Anas platyrhynchos","Mallard"],
 "black-caiman":["Melanosuchus niger","Black caiman"],
 "canada-goose":["Branta canadensis","Canada goose"],
 "wild-turkey":["Meleagris gallopavo","Wild turkey"],
 "burmese-python":["Python bivittatus","Burmese python"],
 "green-anaconda":["Eunectes murinus","Green anaconda"]
});
const candidateRank={"source-only":1,"review-only":2};
export function collectWildlifeReviewCandidates({mammalSources=[],stagedMammals=[],nonMammals=[],serpents=[]}={}){
 const candidates=new Map(),invalid=[];
 function add(name,status,source,sha256,sourceRef){
  if(!text(name)||!text(sourceRef)||!hex(sha256)){invalid.push({name,source,reason:"invalid-candidate-manifest"});return;}
  const list=candidates.get(name)??[];
  list.push({name,status,source,sha256,sourceRef});candidates.set(name,list);
 }
 for(const p of arr(mammalSources)){
  if(!text(p?.species)||!text(p.slug)||!hex(p.sha256)||!text(p.license)||p.status!=="unreviewed-source"){
   invalid.push({name:p?.species??null,source:"mammal-source",reason:"invalid-source-record"});continue;
  }
  add(p.species,"source-only","mammal-source",p.sha256,p.slug);
 }
 for(const p of arr(stagedMammals)){
  if(!text(p?.species)||!text(p.file)||!hex(p.sha256)||!hex(p.sourceSha256)||!text(p.license)){
   invalid.push({name:p?.species??null,source:"staged-mammal",reason:"invalid-staged-model"});continue;
  }
  // Even if a field incorrectly claims approval, this is a candidate manifest.
  // A body is released only by the exact canonical runtime revision registry.
  add(p.species,"review-only","staged-mammal",p.sha256,p.file);
 }
 for(const [source,rows] of [["nonmammal",nonMammals],["serpent",serpents]])for(const p of arr(rows)){
  const identity=own(nonMammalNames,p?.id)?nonMammalNames[p.id]:null;
  if(!identity||p.species!==identity[0]||!text(p.path)||!hex(p.sha256)||
    !(text(p.license)&&hex(p.sourceSha256)||text(p.provenance))){
   invalid.push({name:p?.species??null,source,reason:"unrecognized-exact-candidate-identity"});continue;
  }
  add(identity[1],"review-only",source,p.sha256,p.path);
 }
 for(const entries of candidates.values())entries.sort((a,b)=>candidateRank[b.status]-candidateRank[a.status]);
 return {candidates,invalid};
}
function bestCandidate(index,name){return index.get(name)?.[0]??null;}
function relatedCandidate(index,name){
 // Black caiman is an exact specific donor, but the authored generic
 // "Caiman" must be resolved to its specific intended species before use.
 if(name==="Caiman")return bestCandidate(index,"Black caiman");
 const group=reviewFamilies.find(f=>f.includes(name));
 return group?.filter(label=>label!==name).map(label=>bestCandidate(index,label)).find(Boolean)??null;
}
function exactRuntime(label){
 const name=canonicalExpansionSpecies(label);
 const matches=species.filter(s=>s.name===name);
 if(matches.length!==1)return {name,spec:null,reason:matches.length?"ambiguous-runtime-species":"missing-runtime-species"};
 const spec=matches[0];
 if(!own(traits,name)||!supported(spec)||!text(currentBodyVersion(spec)))return {name,spec,reason:"missing-canonical-traits-or-rig"};
 return {name,spec,bodyVersion:currentBodyVersion(spec),reason:null};
}
function manualEvidence(records,{slot,name,bodyVersion,buildId}){
 // CI pass, manifest "visualBodyApproved", numeric rig checks and generic
 // screenshot artifacts cannot stand in for an explicit human review of
 // this exact body/region/revision. No such acceptance is fabricated.
 return arr(records).some(r=>r?.region===slot&&r.species===name&&r.bodyVersion===bodyVersion&&
  text(buildId)&&r.buildId===buildId&&r.approved===true&&r.manual===true&&text(r.reviewRef));
}
function rosterEntry(label,slot,index,visualReviews,registry){
 const runtime=exactRuntime(label),best=bestCandidate(index,runtime.name),related=relatedCandidate(index,runtime.name);
 const familyLabels=reviewFamilies.find(f=>f.includes(runtime.name))??[];
 const relatedRuntime=familyLabels.filter(n=>n!==runtime.name).map(exactRuntime).find(r=>!r.reason);
 const status=!runtime.reason?"existing-runtime-model":runtime.spec?"registered-unapproved-rig":
  best?(best.status==="review-only"?"review-only-candidate":"source-only-candidate"):
  related?"related-candidate-needs-identity-review":relatedRuntime?"unresolved-runtime-label-variant":"missing-model";
 const registeredHere=!runtime.reason&&arr(regions[slot]).some(s=>s===runtime.spec);
 const alreadyPlayableHere=registeredHere&&slot<8;
 const build=registry instanceof Map?registry.get(slot):null;
 const evidence=build?.speciesEvidence?.[runtime.name];
 const boundReview=build?.region===slot&&build.regionId===regionIds[slot]&&build.species?.[label]===runtime.name&&
  text(build.buildId)&&evidence?.buildId===build.buildId&&evidence.passed===true&&text(evidence.testRef);
 const manualVisualApproved=!runtime.reason&&boundReview&&manualEvidence(visualReviews,{slot,name:runtime.name,bodyVersion:runtime.bodyVersion,buildId:build?.buildId});
 return {label,canonicalName:runtime.name,reviewFamily:family(runtime.name),status,
  existingBodyVersion:runtime.bodyVersion??null,registeredHere,alreadyPlayableHere,
  // A current live exact model may be reused but does not grant release
  // readiness for a new region, nor an accepted new campaign roster.
  modelAvailable:!runtime.reason,manualVisualApproved,
  candidate:best??null,relatedCandidate:related??null,relatedRuntimeName:relatedRuntime?.name??null};
}
function habitatStatus(slot,region,speciesRow,site){
 if(!nat(site)||site>=6)return "invalid-site";
 if(slot>=8){
  const field=expansionSiteForSlot(slot,site);
  if(!field||field.id!==region.id||field.site!==site)return "missing-staged-field";
  return expansionSiteWildlifeWeight(slot,speciesRow.canonicalName,site)>0?"configured-compatible":"configured-incompatible";
 }
 // Ohio has six existing base viewpoints and only its exact available
 // legacy roster; other established regions currently expose a single
 // visitor habitat, not six independently proven routes. Do not infer
 // six site compatibility mappings from a generic region roster.
 if(slot===7){
  if(locations[site]!==region.sites[site])return "legacy-site-identity-unverified";
  if(speciesRow.alreadyPlayableHere)return "existing-site-roster-compatible";
  return "legacy-site-species-unverified";
 }
 return "legacy-viewpoint-binding-unverified";
}
const habitatOk=status=>status==="configured-compatible"||status==="existing-site-roster-compatible";
function fixtureId(id,seen){
 if(!text(id)||seen.has(id))throw Error("Duplicate or invalid assignment ID: "+id);
 seen.add(id);
}
function auditAssignment({id,kind,slot,region,targets,lookup,siteFallback}){
 const checks=[];
 for(const target of targets){
  const raw=target?.species,canonical=canonicalExpansionSpecies(raw);
  const entry=lookup.get(canonical);
  const sites=Array.isArray(target?.sites)?target.sites:target?.distinctBy==="site"&&target.site===undefined?Array.from({length:6},(_,i)=>i):[target?.site??siteFallback];
  const blockers=[];
  if(!entry){checks.push({label:raw??null,sites,blockers:["target-not-in-authored-roster"]});continue;}
  if(!entry.modelAvailable)blockers.push(entry.status);
  if(target?.proof==="shed"&&entry.modelAvailable&&exactRuntime(entry.canonicalName).spec?.type!=="deer")blockers.push("shed-target-not-compatible");
  if(kind==="contract"&&slot>=8&&sites.some(site=>site!==siteFallback))blockers.push("target-site-mismatch");
  if(!sites.length||new Set(sites).size!==sites.length)blockers.push("invalid-target-sites");
  const habitat=sites.map(site=>({site:site??null,status:habitatStatus(slot,region,entry,site)}));
  for(const row of habitat)if(!habitatOk(row.status))blockers.push(row.status);
  if(target?.distinctBy==="site"&&nat(target.count)&&habitat.filter(row=>habitatOk(row.status)).length<target.count)blockers.push("insufficient-compatible-distinct-sites");
  checks.push({label:raw,canonicalName:canonical,modelStatus:entry.status,sites:habitat,blockers:[...new Set(blockers)]});
 }
 return {id,kind,region:region.id,slot,checks,blockers:[...new Set(checks.flatMap(c=>c.blockers))]};
}
export function auditRegionalWildlifeReadiness({drafts,catalog,manifests={},visualReviews=[],registry=expansionBuildRegistry()}={}){
 if(!Array.isArray(drafts)||drafts.length!==20||!Array.isArray(catalog)||catalog.length!==20)throw Error("Expected all 20 regions");
 const byDraft=new Map(drafts.map(d=>[d?.definition?.id,d])),byRegion=new Map(catalog.map(r=>[r?.id,r]));
 if(byDraft.size!==20||byRegion.size!==20)throw Error("Duplicate region IDs");
 const {candidates,invalid}=collectWildlifeReviewCandidates(manifests);
 const seenAssignments=new Set(),assignments=[];
 const report=wildlifeAuditRegionOrder.map(id=>{
  const slot=regionSlot(id),region=byRegion.get(id),draft=byDraft.get(id);
  if(!region||!Array.isArray(region.species)||region.species.some(label=>!text(label))||!Array.isArray(region.sites)||region.sites.length!==6||
    new Set(region.sites).size!==6||!Array.isArray(region.chapters)||region.chapters.length!==5||
    !draft||!Array.isArray(draft.jobs)||draft.jobs.length!==40||!Array.isArray(draft.definition.gates)||draft.definition.gates.length!==5)
   throw Error("Invalid region wildlife audit: "+id);
  const roster=region.species.map(label=>rosterEntry(label,slot,candidates,visualReviews,registry));
  const grouped=new Map(),lookup=new Map();
  for(const row of roster){
   const group=grouped.get(row.reviewFamily)??[];group.push(row.label);grouped.set(row.reviewFamily,group);
   if(!lookup.has(row.canonicalName))lookup.set(row.canonicalName,row);else lookup.set(row.canonicalName,null);
  }
  const duplicateFamilies=[...grouped.entries()].filter(([,labels])=>labels.length>1).map(([key,labels])=>({reviewFamily:key,labels}));
  const sites=Array.from({length:6},(_,site)=>({
   site,label:region.sites[site],
   eligible:roster.filter(row=>habitatOk(habitatStatus(slot,region,row,site))).map(row=>row.label),
   modelAvailable:roster.filter(row=>row.modelAvailable&&habitatOk(habitatStatus(slot,region,row,site))).map(row=>row.label),
   unverified:roster.filter(row=>!habitatOk(habitatStatus(slot,region,row,site))&&habitatStatus(slot,region,row,site)!=="configured-incompatible").map(row=>row.label)
  }));
  const habitatUnmapped=roster.filter(row=>!sites.some(s=>s.eligible.includes(row.label))).map(row=>row.label);
  const jobsById=new Map(draft.jobs.map(j=>[j.id,j])),local=[];
  draft.definition.gates.forEach((gate,i)=>{
   if(!Array.isArray(gate.contracts)||gate.contracts.length!==8||jobsById.size!==40)throw Error("Invalid assignment group: "+id);
   for(const key of gate.contracts){
    fixtureId(key,seenAssignments);const job=jobsById.get(key);
    if(!job||job.regionId!==id||job.chapter!==i+1||!Array.isArray(job.objective?.requirements)||!job.objective.requirements.length)throw Error("Invalid contract: "+key);
    const targets=job.objective.requirements.map(r=>({...r.where,proof:r.kind,count:r.count,distinctBy:r.distinctBy}));
    local.push(auditAssignment({id:key,kind:"contract",slot,region,lookup,targets,siteFallback:job.site}));
   }
   fixtureId(gate.trophy,seenAssignments);
   const trophy=region.chapters[i]?.trophy;
   if(trophy?.id!==gate.trophy||!text(trophy.species))throw Error("Invalid trophy identity: "+gate.trophy);
   const p=registry instanceof Map?registry.get(slot)?.trophyProfiles?.[gate.trophy]:null;
   // The authored trophy's species is mandatory. Do not derive a trophy
   // site from the chapter title or a nearby contract.
   const site=p?.id===gate.trophy&&p.region===slot&&p.species===canonicalExpansionSpecies(trophy.species)&&nat(p.site)?p.site:trophy.site;
   const trophyRow=auditAssignment({id:gate.trophy,kind:"trophy",slot,region,lookup,targets:[{species:trophy.species,site}]});
   if(site===undefined)trophyRow.blockers=[...new Set([...trophyRow.blockers,"unbound-trophy-site"])];
   local.push(trophyRow);
  });
  assignments.push(...local);
  const existingModels=roster.filter(r=>r.modelAvailable).length,manualApprovals=roster.filter(r=>r.manualVisualApproved).length;
  const registeredModels=roster.filter(r=>r.registeredHere).length;
  return {region:id,slot,plannedLabels:roster.length,distinctReviewFamilies:grouped.size,duplicateFamilies,
   rosterTargetMet:grouped.size>=10&&grouped.size<=15&&!duplicateFamilies.length,
   existingModels,registeredModels,manualApprovals,roster,sites,habitatUnmapped,
   modelAndHabitatCoverageComplete:existingModels===roster.length&&!habitatUnmapped.length&&sites.every(site=>site.eligible.length>0),
   visualReviewComplete:manualApprovals===roster.length,
   targetBlockers:local.filter(a=>a.blockers.length).length,
   firstBlockedAssignment:local.find(a=>a.blockers.length)??null};
 });
 if(assignments.length!==900||seenAssignments.size!==900)throw Error("Expected 900 unique required assignments");
 const firstBlockedAssignment=assignments.find(a=>a.blockers.length)??null;
 const firstBlockedRegion=report.find(r=>!r.rosterTargetMet||!r.modelAndHabitatCoverageComplete||!r.visualReviewComplete||r.firstBlockedAssignment!==null)?.region??null;
 return {regions:report,assignments,firstBlockedRegion,firstBlockedAssignment,
  distinctLabels:new Set(report.flatMap(r=>r.roster.map(x=>x.canonicalName))).size,
  distinctReviewFamilies:new Set(report.flatMap(r=>r.roster.map(x=>x.reviewFamily))).size,
  invalidCandidateRecords:invalid,
  // Coverage is never a release authorization: stage models, reviewed gameplay,
  // campaign progression, mobile/offline/save checks remain independent.
  releaseAuthorized:false};
}
