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
 "eastern-wild-turkey":["Meleagris gallopavo","Eastern wild turkey"],
 "eastern-turkey-hen":["Meleagris gallopavo","Eastern wild turkey"],
 "dusky-grouse-male":["Dendragapus obscurus","Dusky grouse"],
 "dusky-grouse-female":["Dendragapus obscurus","Dusky grouse"],
 "australian-emu":["Dromaius novaehollandiae","Emu"],
 "mallard-hen":["Anas platyrhynchos","Mallard"],
 "mallard-drake":["Anas platyrhynchos","Mallard"],
 "rock-ptarmigan":["Lagopus muta","Rock ptarmigan"],
 "burmese-python":["Python bivittatus","Burmese python"],
 "green-anaconda":["Eunectes murinus","Green anaconda"]
});
const candidateRank={"source-only":1,"review-only":2};
export function collectWildlifeReviewCandidates({mammalSources=[],stagedMammals=[],nonMammals=[],serpents=[],authoredCandidates=[],easternCandidates=[],duskyCandidates=[],flightlessCandidates=[],birdFlightSources=[],birdFlightLods=[]}={}){
 const candidates=new Map(),invalid=[],identitiesByChecksum=new Map();
 function add(name,status,source,sha256,sourceRef,variant=null){
  if(!text(name)||!text(sourceRef)||!hex(sha256)){invalid.push({name,source,reason:"invalid-candidate-manifest"});return;}
  const known=identitiesByChecksum.get(sha256)??new Set();known.add(name);identitiesByChecksum.set(sha256,known);
  const list=candidates.get(name)??[];
  list.push({name,status,source,sha256,sourceRef,...(variant?{variant}:{})});candidates.set(name,list);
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
 for(const [source,rows] of [["nonmammal",nonMammals],["serpent",serpents],["eastern-art",easternCandidates],["dusky-original",duskyCandidates],["flightless",flightlessCandidates]])for(const p of arr(rows)){
  const identity=own(nonMammalNames,p?.id)?nonMammalNames[p.id]:null;
  const eastern=["eastern-wild-turkey","eastern-turkey-hen"].includes(p?.id),dusky=["dusky-grouse-male","dusky-grouse-female"].includes(p?.id),emu=p?.id==="australian-emu";
  const reviewOnly=p?.status==="review-only"&&p.releaseReady===false;
  const exactEasternArt=eastern&&source==="eastern-art"&&reviewOnly&&text(p.provenance)&&text(p.license)&&hex(p.sourceSha256)&&
   (p.id==="eastern-wild-turkey"?p.calibration==="Eastern M. g. silvestris adult male art candidate, source itself unclassified":
    p.sex==="Female"&&p.calibration==="Eastern M. g. silvestris adult female original torso/feathered neck/gray head and tail; unclassified same-species CC0 donor lower legs only; review-only");
  const exactDusky=dusky&&source==="dusky-original"&&reviewOnly&&p.license==="original-project"&&text(p.provenance)&&hex(p.textureFixtureSha256)&&
   p.sex===(p.id==="dusky-grouse-male"?"Male":"Female");
  const exactEmu=emu&&source==="flightless"&&reviewOnly&&text(p.license)&&text(p.provenance)&&hex(p.sourceSha256);
  const flightIds=["mallard-hen","mallard-drake","rock-ptarmigan"];
  if(!identity||eastern&&!exactEasternArt||source==="eastern-art"&&!exactEasternArt||dusky&&!exactDusky||source==="dusky-original"&&!exactDusky||
    emu&&!exactEmu||source==="flightless"&&!exactEmu||flightIds.includes(p.id)||p.species!==identity[0]||!text(p.path)||!hex(p.sha256)||
    !(text(p.license)&&hex(p.sourceSha256)||text(p.provenance))){
   invalid.push({name:p?.species??null,source,reason:"unrecognized-exact-candidate-identity"});continue;
  }
  const variant=exactEasternArt?{sex:p.id==="eastern-wild-turkey"?"Male":"Female",age:"Adult",season:null}:
   exactDusky?{sex:p.sex,age:null,season:null}:null;
  add(identity[1],"review-only",source,p.sha256,p.path,variant);
 }
 // Pair exact licensed adult source with independently generated LOD entry.
 // Do not interpret a winter male Rock ptarmigan as Willow ptarmigan or as
 // complete all-sex/all-season coverage. LOD triangle/clip evidence is not
 // a professional visual review or anatomical acceptance.
 const flightIdentity={
  "mallard-hen":["Anas platyrhynchos","Mallard","Female"],
  "mallard-drake":["Anas platyrhynchos","Mallard","Male"],
  "canada-goose":["Branta canadensis","Canada goose","Unspecified adult"],
  "rock-ptarmigan":["Lagopus muta","Rock ptarmigan","Male","Winter"]
 };
 const acceptedFlight=new Map(),sourceCounts=new Map();
 for(const p of arr(birdFlightSources))sourceCounts.set(p?.id,(sourceCounts.get(p?.id)??0)+1);
 for(const p of arr(birdFlightSources)){
  const expected=own(flightIdentity,p?.id)?flightIdentity[p.id]:null;
  if(!expected||sourceCounts.get(p.id)!==1||p.species!==expected[0]||p.sex!==expected[2]||(p.season??null)!==(expected[3]??null)||
    p.license!=="CC BY 4.0"||p.releaseReady!==false||!hex(p.sha256)||!text(p.url)||!text(p.landing)||!nat(p.joints)||p.joints===0){
   invalid.push({name:p?.species??null,source:"bird-flight-source",reason:"invalid-exact-sex-season-source"});continue;
  }
  const variant={sex:p.sex,age:p.sex==="Unspecified adult"||p.age==="Adult"?"Adult":null,season:p.season??null};
  acceptedFlight.set(p.id,{p,expected,variant});
  add(expected[1],"source-only","bird-flight-source",p.sha256,p.url,variant);
 }
 const lodCounts=new Map();for(const p of arr(birdFlightLods))lodCounts.set(p?.id,(lodCounts.get(p?.id)??0)+1);
 for(const p of arr(birdFlightLods)){
  const entry=acceptedFlight.get(p?.id);
  if(!entry||lodCounts.get(p.id)!==1||p.releaseReady!==false||p.lod!==true||!hex(p.sha256)||p.joints!==entry.p.joints||
    !nat(p.triangles)||p.triangles===0||!text(p.credit)||!p.credit.includes(entry.p.license)||
    !["Call","Fly","Glide","Idle","Peck","Walk"].every(k=>nat(p.clips?.[k])&&p.clips[k]>0)){
   invalid.push({name:p?.id??null,source:"bird-flight-lod",reason:"invalid-exact-paired-lod"});continue;
  }
  add(entry.expected[1],"review-only","bird-flight-lod",p.sha256,p.id+"@"+entry.p.sha256,entry.variant);
 }
 for(const p of arr(authoredCandidates)){
  if(!text(p?.species)||!hex(p.sha256)||p.reviewOnly!==true||p.liveRegistration!==false||
    typeof p.visualAcceptance!=="boolean"||!text(p.provenance)||!text(p.licensing)||!text(p.generator)||!text(p.sourcePath)||
    typeof p.sourceCommit!=="string"||!/^[a-f0-9]{40}$/.test(p.sourceCommit)){
   invalid.push({name:p?.species??null,source:"authored-candidate",reason:"invalid-pinned-authored-candidate"});continue;
  }
  add(p.species,"review-only","authored-candidate",p.sha256,p.generator+"@"+p.sourceCommit);
 }
 for(const [name,entries] of candidates){
  const exact=entries.filter(r=>{if(identitiesByChecksum.get(r.sha256).size===1)return true;invalid.push({name,source:r.source,reason:"conflicting-exact-candidate-checksum"});return false;});
  exact.sort((a,b)=>candidateRank[b.status]-candidateRank[a.status]||a.sha256.localeCompare(b.sha256)||a.sourceRef.localeCompare(b.sourceRef));
  const unique=exact.filter((r,i)=>exact.findIndex(other=>other.sha256===r.sha256)===i);
  if(unique.length)candidates.set(name,unique);else candidates.delete(name);
 }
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
function candidateCohortCoverage(entries){
 const reviewed=entries.filter(x=>x.status==="review-only"),variants=reviewed.map(x=>x.variant).filter(Boolean);
 const unique=a=>[...new Set(a)].sort();
 return {sexes:unique(variants.filter(x=>["Male","Female"].includes(x.sex)).map(x=>x.sex)),
  adultSexes:unique(variants.filter(x=>x.age==="Adult"&&["Male","Female"].includes(x.sex)).map(x=>x.sex)),
  seasonOnly:unique(variants.filter(x=>x.season).map(x=>x.season)),
  juvenileCandidate:variants.some(x=>x.age==="Juvenile"),visualAcceptance:false};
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
  candidate:best??null,candidateAlternatives:index.get(runtime.name)??[],candidateCohorts:candidateCohortCoverage(index.get(runtime.name)??[]),relatedCandidate:related??null,relatedRuntimeName:relatedRuntime?.name??null};
}
// Input is the actual staged legacyViewpointProfile() results from the
// independent physical viewpoint module, not authored campaign labels or a
// generated fallback. A staged pose does NOT prove campaign site identity,
// per-site species eligibility, route launch or rendered sightline.
export function collectStagedLegacyViewpoints(profiles=[]){
 if(!Array.isArray(profiles)||profiles.length>42)throw Error("Invalid staged legacy viewpoint profiles");
 const bySite=new Map(),ids=new Set();
 for(const p of profiles){
  const site=p?.site,slot=site?.region,index=site?.index,key=slot+"/"+index;
  if(!nat(slot)||slot>=7||!nat(index)||index>=6||site.regionId!==regionIds[slot]||
    !text(site.id)||!site.id.startsWith(site.regionId+".")||!text(site.label)||
    !Number.isFinite(p.terrain?.half)||p.terrain.half<=0||!Number.isFinite(p.terrain?.far)||p.terrain.far<=0||
    !Number.isFinite(p.anchor?.x)||!Number.isFinite(p.anchor?.z)||!Number.isFinite(p.focus?.x)||!Number.isFinite(p.focus?.z)||
    Math.abs(p.anchor.x)>p.terrain.half||Math.abs(p.focus.x)>p.terrain.half||p.anchor.z>0||p.focus.z>0||p.anchor.z<-p.terrain.far||p.focus.z<-p.terrain.far||
    ids.has(site.id)||bySite.has(key))throw Error("Invalid or duplicate staged legacy viewpoint");
  ids.add(site.id);
  bySite.set(key,{id:site.id,label:site.label,anchor:{x:p.anchor.x,z:p.anchor.z},focus:{x:p.focus.x,z:p.focus.z}});
 }
 return bySite;
}
function habitatStatus(slot,region,speciesRow,site,legacyProfiles){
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
 const staged=legacyProfiles.get(slot+"/"+site);
 if(staged)return staged.label===region.sites[site]?"staged-legacy-viewpoint-unreviewed":"staged-legacy-viewpoint-awaiting-authored-binding";
 return "legacy-viewpoint-binding-unverified";
}
const habitatOk=status=>status==="configured-compatible"||status==="existing-site-roster-compatible";
function fixtureId(id,seen){
 if(!text(id)||seen.has(id))throw Error("Duplicate or invalid assignment ID: "+id);
 seen.add(id);
}
function auditAssignment({id,kind,slot,region,targets,lookup,siteFallback,legacyProfiles}){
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
  const habitat=sites.map(site=>({site:site??null,status:habitatStatus(slot,region,entry,site,legacyProfiles)}));
  for(const row of habitat)if(!habitatOk(row.status))blockers.push(row.status);
  if(target?.distinctBy==="site"&&nat(target.count)&&habitat.filter(row=>habitatOk(row.status)).length<target.count)blockers.push("insufficient-compatible-distinct-sites");
  checks.push({label:raw,canonicalName:canonical,modelStatus:entry.status,sites:habitat,blockers:[...new Set(blockers)]});
 }
 return {id,kind,region:region.id,slot,checks,blockers:[...new Set(checks.flatMap(c=>c.blockers))]};
}
export function auditRegionalWildlifeReadiness({drafts,catalog,manifests={},visualReviews=[],registry=expansionBuildRegistry(),legacyViewpointProfiles=[]}={}){
 if(!Array.isArray(drafts)||drafts.length!==20||!Array.isArray(catalog)||catalog.length!==20)throw Error("Expected all 20 regions");
 const byDraft=new Map(drafts.map(d=>[d?.definition?.id,d])),byRegion=new Map(catalog.map(r=>[r?.id,r]));
 if(byDraft.size!==20||byRegion.size!==20)throw Error("Duplicate region IDs");
 const {candidates,invalid}=collectWildlifeReviewCandidates(manifests),legacyProfiles=collectStagedLegacyViewpoints(legacyViewpointProfiles);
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
   site,label:region.sites[site],stagedLegacyViewpoint:legacyProfiles.get(slot+"/"+site)??null,
   eligible:roster.filter(row=>habitatOk(habitatStatus(slot,region,row,site,legacyProfiles))).map(row=>row.label),
   modelAvailable:roster.filter(row=>row.modelAvailable&&habitatOk(habitatStatus(slot,region,row,site,legacyProfiles))).map(row=>row.label),
   unverified:roster.filter(row=>!habitatOk(habitatStatus(slot,region,row,site,legacyProfiles))&&habitatStatus(slot,region,row,site,legacyProfiles)!=="configured-incompatible").map(row=>row.label)
  }));
  const habitatUnmapped=roster.filter(row=>!sites.some(s=>s.eligible.includes(row.label))).map(row=>row.label);
  const jobsById=new Map(draft.jobs.map(j=>[j.id,j])),local=[];
  draft.definition.gates.forEach((gate,i)=>{
   if(!Array.isArray(gate.contracts)||gate.contracts.length!==8||jobsById.size!==40)throw Error("Invalid assignment group: "+id);
   for(const key of gate.contracts){
    fixtureId(key,seenAssignments);const job=jobsById.get(key);
    if(!job||job.regionId!==id||job.chapter!==i+1||!Array.isArray(job.objective?.requirements)||!job.objective.requirements.length)throw Error("Invalid contract: "+key);
    const targets=job.objective.requirements.map(r=>({...r.where,proof:r.kind,count:r.count,distinctBy:r.distinctBy}));
    local.push(auditAssignment({id:key,kind:"contract",slot,region,lookup,targets,siteFallback:job.site,legacyProfiles}));
   }
   fixtureId(gate.trophy,seenAssignments);
   const trophy=region.chapters[i]?.trophy;
   if(trophy?.id!==gate.trophy||!text(trophy.species))throw Error("Invalid trophy identity: "+gate.trophy);
   const p=registry instanceof Map?registry.get(slot)?.trophyProfiles?.[gate.trophy]:null;
   // The authored trophy's species is mandatory. Do not derive a trophy
   // site from the chapter title or a nearby contract.
   const site=p?.id===gate.trophy&&p.region===slot&&p.species===canonicalExpansionSpecies(trophy.species)&&nat(p.site)?p.site:trophy.site;
   const trophyRow=auditAssignment({id:gate.trophy,kind:"trophy",slot,region,lookup,targets:[{species:trophy.species,site}],legacyProfiles});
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
  invalidCandidateRecords:invalid,stagedLegacyViewpointCount:legacyProfiles.size,
  // Coverage is never a release authorization: stage models, reviewed gameplay,
  // campaign progression, mobile/offline/save checks remain independent.
  releaseAuthorized:false};
}


// Prioritize exact missing/unfinished model identities by the earliest
// required region and assignment; repeated demand is counted without
// treating related donors or geographic variants as interchangeable assets.
const modelWorkAction=Object.freeze({
 "review-only-candidate":"manual-visual-animation-phenotype-review",
 "source-only-candidate":"exact-source-rig-animation-phenotype",
 "related-candidate-needs-identity-review":"validate-exact-variant-or-obtain-distinct-source",
 "unresolved-runtime-label-variant":"review-canonical-identity-and-runtime-binding",
 "missing-model":"obtain-exact-licensed-or-original-source",
 "registered-unapproved-rig":"review-current-canonical-rig-and-traits"
});
export function prioritizeModelCoverage(audit,{expansionOnly=false}={}){
 if(!Array.isArray(audit?.regions)||audit.regions.length!==20||!Array.isArray(audit.assignments)||audit.assignments.length!==900)
  throw Error("Invalid wildlife readiness audit");
 const queue=new Map();
 for(const [rank,region] of audit.regions.entries()){
  if(region.region!==wildlifeAuditRegionOrder[rank])throw Error("Mismatched wildlife region order");
  if(expansionOnly&&region.slot<8)continue;
  for(const row of region.roster){
   if(row.modelAvailable)continue;
   const action=own(modelWorkAction,row.status)?modelWorkAction[row.status]:null;if(!action)throw Error("Unknown unresolved model status");
   let entry=queue.get(row.canonicalName);
   if(!entry){
    entry={canonicalName:row.canonicalName,status:row.status,action,firstRegion:region.region,
     firstRegionRank:rank,rosterRegions:[],blockedAssignmentIds:new Set(),firstRequiredAssignment:null,firstStep:Infinity};
    queue.set(row.canonicalName,entry);
   }
   if(!entry.rosterRegions.includes(region.region))entry.rosterRegions.push(region.region);
  }
 }
 for(const [step,assignment] of audit.assignments.entries()){
  if(expansionOnly&&assignment.slot<8)continue;
  for(const check of assignment.checks){
   const item=queue.get(check.canonicalName);
   if(!item||!check.blockers.some(reason=>own(modelWorkAction,reason)))continue;
   item.blockedAssignmentIds.add(assignment.id);
   if(item.firstRequiredAssignment===null){item.firstRequiredAssignment=assignment.id;item.firstRequiredRegion=assignment.region;item.firstStep=step;}
  }
 }
 return [...queue.values()].sort((a,b)=>a.firstRegionRank-b.firstRegionRank||
  (a.firstStep===b.firstStep?0:a.firstStep<b.firstStep?-1:1)||
  b.blockedAssignmentIds.size-a.blockedAssignmentIds.size||a.canonicalName.localeCompare(b.canonicalName))
  .map(({blockedAssignmentIds,firstStep,firstRegionRank,...item})=>({...item,directlyBlockedCount:blockedAssignmentIds.size,
    affectedAssignmentIds:[...blockedAssignmentIds],rosterRegionCount:item.rosterRegions.length}));
}
