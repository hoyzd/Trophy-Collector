import {regionId} from "./v4RegionSlots.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {validObjective,recordExpansionHarvest} from "./v4ExpansionObjectives.js";
// A required harvest or trophy field is tied to one launch, exact animal
// recovery and actual recorded contact. No field access is granted here.
export function expansionHuntField(h,launch){
 const job=launch?.contract,session=launch?.session,field=h?.expansionField,trophy=launch?.trophy;
 if(!h?.free||h.ohio||!field||h.c<8||field.id!==regionId(h.c)||!expansionSiteForSlot(h.c,field.site)||
   job?.region!==h.c||job.site!==field.site||job.readiness!=="reviewed"||job.survey!==false||
   launch.field?.id!==field.id||launch.field?.site!==field.site||launch.equipped!==h.gun||
   !session||!["progress","finish","abandon","completedResult"].every(k=>typeof session[k]==="function")||
   !validObjective(job.objective)||job.objective.requirements.some(r=>r.where.site!==field.site||r.kind!=="harvest"))return null;
 if(trophy){
  if(h.expansionTrophy?.id!==trophy.id||trophy.id!==job.id||trophy.region!==h.c||trophy.site!==field.site||
    !trophy.models.includes(h.gun)||typeof session.recover!=="function")return null;
 }else if(h.expansionTrophy||h.requiredExpansionJob!==job.id||typeof session.record!=="function")return null;
 const site=field.site,region=h.c,weapon=h.gun;
 const targetNames=new Set(job.objective.requirements.map(r=>r.where.species));
 let closed=false;
 const refresh=()=>closed?null:session.progress();
 return Object.freeze({
  requirements:job.objective.requirements,trophy:trophy??null,
  target:spec=>targetNames.has(spec?.name),
  progress:refresh,
  harvest(actor,report,facts){return !closed&&!trophy&&recordExpansionHarvest(session,actor,report,{...facts,site,region,weapon,jobId:job.id});},
  recoverTrophy(actor,facts){return !closed&&!!trophy&&session.recover(actor,{...facts,site,region});},
  finish(){
   if(closed)return null;
   const result=refresh();closed=true;
   if(result?.complete!==true||result.failed!==false){session.abandon();return null;}
   return session.finish();
  },
  abandon(){if(closed)return false;closed=true;return session.abandon();}
 });
}

// Post-campaign exploration uses the same real field and recovery engine,
// but has no objective or award receipt. App entry must own the free handle.
export function expansionFreeField(h,launch){
 const field=h?.expansionField;
 if(!h?.free||!h.expansionFree||h.ohio||!field||h.c<8||field.id!==regionId(h.c)||
   !expansionSiteForSlot(h.c,field.site)||launch?.free!==true||launch.region!==h.c||
   launch.site!==field.site||launch.equipped!==h.gun)return null;
 return Object.freeze({requirements:[],target:()=>true,progress:()=>null,finish:()=>({complete:true}),abandon:()=>true});
}
