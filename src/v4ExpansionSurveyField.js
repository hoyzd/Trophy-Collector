import {recordExpansionPhysicalClue} from "./v4ExpansionPhysicalClue.js";
import {consumeSceneWitness} from "./v4ExpansionSceneEvents.js";
import {regionId} from "./v4RegionSlots.js";
import {validObjective,recordExpansionSighting,recordExpansionTrack,recordExpansionEvidence,recordExpansionShed} from "./v4ExpansionObjectives.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
// Bridges the live, rendered survey field to runtime-owned proof. It never
// accepts a profile/save object as evidence and never grants campaign access.
export function expansionSurveyField(h,launch){
 const job=launch?.contract,session=launch?.session,field=h?.expansionField;
 if(!h?.free||h.ohio||!field||h.c<8||field.id!==regionId(h.c)||!expansionSiteForSlot(h.c,field.site)||
   job?.region!==h.c||job.site!==field.site||job.readiness!=="reviewed"||job.survey!==true||
   launch.field?.id!==field.id||launch.field?.site!==field.site||launch.equipped!==h.gun||
   !session||!["progress","record","finish","abandon"].every(k=>typeof session[k]==="function")||
   !validObjective(job.objective)||job.objective.requirements.some(r=>r.where.site!==field.site||
    !["sighting","track","evidence","shed"].includes(r.kind)))return null;
 const site=field.site,region=h.c;
 let closed=false;
 const refresh=()=>closed?null:session.progress();
 return Object.freeze({
  requirements:job.objective.requirements,
  progress:refresh,
  sighting(actor,facts){return !closed&&recordExpansionSighting(session,actor,{...facts,site});},
  track(mark,facts){return !closed&&recordExpansionTrack(session,mark,{...facts,site});},
  evidence(artifact){return !closed&&recordExpansionEvidence(session,artifact,{site,region});},
  physicalEvidence(proof){return !closed&&recordExpansionPhysicalClue(session,proof,job,job.physicalClues);},
  sceneEvidence(proof){
   const profile=job.sceneEvents?.find(a=>a.id===proof?.id);
   return !closed&&!!profile&&consumeSceneWitness(proof,profile)&&session.record({kind:"evidence",evidenceId:proof.id,species:proof.species,site,sceneKind:proof.kind,sceneRevision:proof.revision});
  },
  shed(item,saved){return !closed&&recordExpansionShed(session,item,saved,{site,region});},
  finish(){
   if(closed)return null;
   const result=refresh();closed=true;
   if(result?.complete!==true||result.failed!==false){session.abandon();return null;}
   return session.finish();
  },
  abandon(){if(closed)return false;closed=true;return session.abandon();}
 });
}
