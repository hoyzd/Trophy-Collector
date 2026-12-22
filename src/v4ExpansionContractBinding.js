import {isExpansionPhysicalClue,bindExpansionPhysicalClue} from "./v4ExpansionPhysicalClue.js";
import {bindSceneEvent} from "./v4ExpansionSceneEvents.js";
import {bindEvidenceArtifact} from "./v4ExpansionEvidenceData.js";
// Integration candidate: translate a reviewed draft into canonical runtime
// contract data. No synthetic evidence, no save writes, no publishing.
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
const text=x=>typeof x==="string"&&x.length>0;
export function bindReviewedContract(job, runtime, engine) {
  // runtime is a trusted registry built by the integrator, NOT a player save.
  // species maps candidate labels to actual runtime labels; site maps proposed
  // viewpoint indices to actual indices; proofs lists implemented event kinds.
  if(!plain(job)||job.readiness!=="draft"||!plain(runtime)||
      runtime.regionId!==job.regionId||!nat(runtime.region)||
      (job.region!==null&&job.region!==undefined&&job.region!==runtime.region)||
      !plain(runtime.species)||!plain(runtime.sites)||!Array.isArray(runtime.proofs)||
      !Array.isArray(runtime.verifiedContracts)||!runtime.verifiedContracts.includes(job.id)||
      !engine?.validObjective?.(job.objective))return null;
  const species=s=>own(runtime.species,s)&&text(runtime.species[s])?runtime.species[s]:null;
  const site=s=>own(runtime.sites,s)&&nat(runtime.sites[s])?runtime.sites[s]:null;
  const startingSite=site(job.site);
  if(startingSite===null)return null;
  const protect=(job.objective.protect??[]).map(species);
  if(protect.some(s=>s===null))return null;
  const requirements=[],artifacts=[],sceneEvents=[],physicalClues=[];
  for(const r of job.objective.requirements){
    if(!runtime.proofs.includes(r.kind))return null;
    const where={...r.where};
    if(own(where,"species")){
      where.species=species(where.species);
      if(where.species===null)return null;
    }
    if(own(where,"site")){
      where.site=site(where.site);
      if(where.site===null)return null;
    }
    if(own(where,"sites")){
      where.sites=where.sites.map(site);
      if(where.sites.some(s=>s===null))return null;
    }
    if(r.kind==="evidence"){
      if(!text(where.evidenceId)||!runtime.evidenceIds?.includes(where.evidenceId))return null;
      if(job.dependencies?.includes("scripted-interruption")){
        const event=bindSceneEvent(runtime.sceneEvents?.[where.evidenceId],where,runtime.region,Object.values(runtime.species));
        if(!event||!job.survey||event.actors.some(a=>!protect.includes(a.species)))return null;sceneEvents.push(event);
      }else if(isExpansionPhysicalClue(job)){
        const clue=bindExpansionPhysicalClue(job,where,runtime);if(!clue)return null;physicalClues.push(clue);
      }else{
        const artifact=bindEvidenceArtifact(runtime.evidenceArtifacts?.[where.evidenceId],where,runtime.region);
        if(!artifact)return null;artifacts.push(artifact);
      }
    }
    requirements.push({...r,where});
  }
  // Alias collisions must not make a legal harvest count as a protected one.
  if(requirements.some(r=>r.kind==="harvest"&&protect.includes(r.where.species)))return null;
  const objective={...job.objective,protect:[...new Set(protect)],requirements};
  if(!engine.validObjective(objective))return null;
  const weaponClass=job.requiredClass;
  const models=weaponClass&&own(runtime.modelsByClass,weaponClass)?runtime.modelsByClass[weaponClass]:[];
  if(weaponClass&&(!Array.isArray(models)||!models.length||!models.every(nat)))return null;
  const allowedModels=[...new Set(models)];
  // This function is an additional gate; the integrator still validates
  // canonical campaign access, owned inventory, actual impact and recovery.
  function loadoutAllowed(equipped,owned){
    if(job.survey)return true; // the game must separately disable firing
    return !weaponClass||(allowedModels.includes(equipped)&&Array.isArray(owned)&&owned.includes(equipped));
  }
  function assess(session){
    if(!session||session.region!==runtime.region||!Array.isArray(session.events))return null;
    const result=engine.evaluateObjective(objective,session);
    if(!result)return null;
    const relevant=session.events.filter(e=>e?.sessionId===session.id&&e.region===session.region);
    const harvests=relevant.filter(e=>e.kind==="harvest");
    const wrongClass=!!weaponClass&&harvests.some(e=>!allowedModels.includes(e.weapon));
    // A survey cannot pass after any harvest, even an unlisted species.
    // No off-target harvest is ignored or filtered before evaluation.
    const forbidden=job.survey&&harvests.length>0||harvests.some(e=>
      e.protected===true||!requirements.some(r=>r.kind==="harvest"&&r.where.species===e.species));
    return {...result,failed:result.failed||wrongClass||forbidden,
      complete:result.complete&&!wrongClass&&!forbidden,wrongClass,forbidden};
  }
  return {contract:{...job,region:runtime.region,site:startingSite,objective,artifacts,sceneEvents,physicalClues,readiness:"reviewed"},loadoutAllowed,assess};
}
