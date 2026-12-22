import {coloradoClueDescriptors,cluePlacementCandidate,createLegacyClueValidator,legacyClueField,recordColoradoClueWitness} from "../planning/v4LegacyClueField.js";
import {expansionSiteForSlot,expansionHeight,expansionWater} from "./v4ExpansionTerrain.js";
import {canonicalExpansionSpecies} from "./v4ExpansionRoster.js";
import {recordExpansionEvidence} from "./v4ExpansionObjectives.js";
const byJob=new Map(coloradoClueDescriptors().map(d=>[d.jobId,d]));
export const isExpansionPhysicalClue=job=>byJob.has(job?.id);
function normalized(job){return {...job,readiness:"reviewed",objective:{...job.objective,protect:job.objective.protect.map(canonicalExpansionSpecies),
 requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))}};}
// Actual runtime uses an explicitly reviewed immutable physical camera pose
// and exact location. Raw descriptor or origin-frame geometry is not approval.
export function bindExpansionPhysicalClue(job,where,runtime){
 const desc=byJob.get(job?.id),site=expansionSiteForSlot(runtime?.region,where?.site),view=runtime?.clueViews?.[where?.site];
 if(!desc||!site||desc.region!==runtime.region||desc.site!==where.site||desc.id!==where.evidenceId||desc.species!==where.species||
  view?.reviewed!==true||view.region!==desc.region||view.site!==desc.site||view.half!==site.half||view.far!==site.far||!view.pose||!view.poseRevision||view.pose.x!==0||view.pose.z!==0||view.pose.yaw!==0)return null;
 const candidate=cluePlacementCandidate(desc,view,{height:(x,z)=>expansionHeight(site,x,z),water:(x,z)=>expansionWater(site,x,z)});
 const approved=view.cluePlacements?.[desc.id];
 if(!candidate||approved?.reviewed!==true||typeof approved.placementRevision!=="string"||!approved.placementRevision||
  Object.entries(candidate).some(([k,v])=>k!=="reviewed"&&approved[k]!==v))return null;
 return {id:desc.id,region:desc.region,site:desc.site,view:JSON.parse(JSON.stringify(view))};
}
export function expansionPhysicalClueField(scene,terrain,job,bindings){
 if(!Array.isArray(bindings)||bindings.length!==1)return null;
 const {view}=bindings[0];return legacyClueField({job,view,scene,terrain,readView:()=>view});
}
export function recordExpansionPhysicalClue(session,proof,job,bindings){
 const view=bindings?.find(b=>b.id===proof?.id)?.view;
 return !!view&&!!recordColoradoClueWitness({session,proof,job,reviewedSite:()=>view,recordEvidence:recordExpansionEvidence});
}
export function validExpansionPhysicalClueArchive(job,event,runtime){
 if(!isExpansionPhysicalClue(job)||event?.kind!=="evidence"||!event.artifact)return false;
 const bound=normalized(job),where=bound.objective.requirements.find(r=>r.kind==="evidence"&&r.where.evidenceId===event.evidenceId)?.where;
 const binding=where&&bindExpansionPhysicalClue(bound,where,runtime);
 return !!binding&&createLegacyClueValidator(()=>binding.view)({},bound,event.artifact)===true;
}
