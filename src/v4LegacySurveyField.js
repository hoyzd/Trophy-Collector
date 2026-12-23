import {regionId} from "./v4RegionSlots.js";
import {validLegacyAuthoredView} from "./v4LegacySiteField.js";
import {fieldSupplies,matches,scopeFits} from "./supplies.js";
import {archeryAllowed} from "./v4Archery.js";
import {supported} from "./wildlife.js";
// Reuse existing owned gear and compatible field plans. Every required view
// needs an exact reviewed route; old ordinary Free Hunt remains unchanged.
export function legacyFieldKit(account,region,roster,ids,gun){
 if(!Array.isArray(ids))return null;
 const kit=ids.map(id=>fieldSupplies.find(a=>a.id===id));
 if(kit.some(a=>!a||!account.stock?.[a.id]||!roster.some(s=>matches(a,region,s))||a.slot==="scope"&&!scopeFits(gun,a.id))||
 new Set(kit.map(a=>a.slot)).size!==kit.length)return null;
 return kit;
}
export function prepareOhioRequiredSurvey(state,job,view,gun,ids,roster){
 const account=state?.freeHunt;
 if(job?.region!==7||job.readiness!=="reviewed"||job.survey!==true||view?.region!==7||view.site!==job.site||
  view.reviewed!==true||view.routeKind!=="ohio-property"||!account?.gear?.[gun]||!archeryAllowed(gun,7,true)||
  !Array.isArray(ids)||!Array.isArray(roster)||!roster.length||roster.some(s=>!supported(s))||
  job.objective.requirements.some(r=>r.kind==="harvest"||!roster.some(s=>s.name===r.where.species)))return null;
 const site=()=>account.wildlife?.farm?.site??0;
 if(site()!==job.site)return null;
 const kit=legacyFieldKit(account,7,roster,ids,gun);if(!kit)return null;
 return {hunt:{free:true,ohio:true,c:7,i:0,kit,species:roster.slice(),gun,time:300,minimum:0,title:job.title,
  legacyRequired:{id:job.id,region:7,site:job.site,routeKind:"ohio-property"}},readSite:site};
}
// A pure shed assignment without a fixed site may be staged at another
// exact reviewed authored view, never a generic route or unrelated contract.
export function legacySurveySiteAllowed(job,site){
 if(site===job?.site)return true;
 return job?.region===6&&Number.isSafeInteger(site)&&site>=0&&site<6&&job.survey===true&&
  job.objective?.requirements?.length>0&&job.objective.requirements.every(r=>r.kind==="shed"&&
    (r.where.site===undefined||r.where.site===site)&&(!Array.isArray(r.where.sites)||r.where.sites.includes(site)));
}
// Non-Ohio exact authored scene: survey only until shared atomic required
// harvest and site-specific legacy shed provenance are completed. This never
// changes the old ordinary Free Hunt plan or grants a campaign region.
export function prepareRegionalRequiredSurvey(state,job,view,gun,ids,roster,label){
 const account=state?.freeHunt,region=job?.region;
 if(!Number.isSafeInteger(region)||region<0||region>=7||job?.readiness!=="reviewed"||job.survey!==true||
  !account?.gear?.[gun]||!archeryAllowed(gun,region,true)||!Array.isArray(roster)||!roster.length||roster.some(s=>!supported(s))||
  job.objective.requirements.some(r=>r.kind==="harvest"||r.kind==="shed"&&(region!==6||account.wildlife?.legacyShedSites?.[6]!==1)||!roster.some(s=>s.name===r.where.species)))return null;
 const kit=legacyFieldKit(account,region,roster,ids,gun),cover=kit?.find(a=>a.slot==="cover")?.base;
 const site=view?.site;if(!kit||!legacySurveySiteAllowed(job,site)||!validLegacyAuthoredView(view,region,site,label,cover))return null;
 return {hunt:{free:true,ohio:false,c:region,i:view.mission,kit,species:roster.slice(),gun,time:300,minimum:0,title:job.title,
  legacyRequired:{id:job.id,region,site,routeKind:"legacy-authored",label,viewpointId:view.viewpointId,siteRevision:view.siteRevision,viewRevision:view.revision}},readSite:()=>site};
}
// Actual field callbacks use the exact controller-owned hunt object. Never
// accept a naked UI route, editable objective or copied launch descriptor.
export function legacySurveyField(h,handle){
 const job=handle?.job,session=handle?.session;
 if(!h?.legacyRequired||h.requiredLegacyJob!==undefined||handle?.hunt!==h||!h.free||h.ohio!==(h.c===7)||job?.region!==h.c||job.survey!==true||job.readiness!=="reviewed"||
  h.legacyRequired.id!==job.id||h.legacyRequired.region!==h.c||!legacySurveySiteAllowed(job,h.legacyRequired.site)||h.gun!==handle.gun||
 !["progress","sighting","track","shed","evidence","resetObservation"].every(k=>typeof session?.[k]==="function"))return null;
 if(h.c!==7&&(h.legacyRequired.routeKind!=="legacy-authored"||h.legacyRequired.viewpointId!==handle.view?.viewpointId||h.legacyRequired.siteRevision!==handle.view?.siteRevision||h.legacyRequired.viewRevision!==handle.view?.revision||!validLegacyAuthoredView(handle.view,h.c,h.legacyRequired.site,h.legacyRequired.label,h.kit?.find(a=>a.slot==="cover")?.base)))return null;
 return Object.freeze({requirements:job.objective.requirements,progress:session.progress,view:handle.view??null,
  sighting:session.sighting,track:session.track,shed:session.shed,evidence:session.evidence,
  reset:session.resetObservation,clueField:handle.clueField});
}

// Staged Ohio harvest route. No public controller calls this adapter until
// the exact campaign/site and wildlife release reviews pass. Required regular
// assignments are separate from ordinary annual Free Hunt, and never consume
// or reclassify an already-tagged pending resident.
export function prepareOhioRequiredHarvest(state,job,view,gun,ids,roster){
 const account=state?.freeHunt;
 if(job?.region!==7||job.readiness!=="reviewed"||job.survey!==false||view?.region!==7||view.site!==job.site||
  typeof job.id!=="string"||!/^ohio\.[a-z0-9.-]+$/.test(job.id)||view.reviewed!==true||view.routeKind!=="ohio-property"||
  !account?.gear?.[gun]||!archeryAllowed(gun,7,true)||!Array.isArray(roster)||!roster.length||roster.some(s=>!supported(s))||
  !job.objective?.requirements?.length||job.objective.requirements.some(r=>r.kind!=="harvest"||!roster.some(s=>s.name===r.where.species)))return null;
 const site=()=>account.wildlife?.farm?.site??0;
 if(site()!==job.site)return null;
 const kit=legacyFieldKit(account,7,roster,ids,gun);if(!kit)return null;
 return {hunt:{free:true,ohio:true,c:7,i:0,kit,species:roster.slice(),gun,time:300,minimum:0,title:job.title,contract:true,
  legacyRequired:{id:job.id,region:7,site:job.site,routeKind:"ohio-property"},requiredLegacyJob:job.id},readSite:site};
}
// Staged non-Ohio required regular recovery at a specific authored physical
// view, using exactly the same owned kit and roster as the survey adapter.
// Kept separate from the public survey-only controller until build review.
export function prepareRegionalRequiredHarvest(state,job,view,gun,ids,roster,label){
 const account=state?.freeHunt,region=job?.region;
 if(!Number.isSafeInteger(region)||region<0||region>=7||job.readiness!=="reviewed"||job.survey!==false||
  typeof job.id!=="string"||!job.id.startsWith(regionId(region)+".")||!/^[a-z0-9.-]+$/.test(job.id)||
  !account?.gear?.[gun]||!archeryAllowed(gun,region,true)||!Array.isArray(roster)||!roster.length||roster.some(s=>!supported(s))||
  !job.objective?.requirements?.some(r=>r.kind==="harvest")||job.objective.requirements.some(r=>(r.kind!=="harvest"&&(r.kind!=="shed"||region!==6||account.wildlife?.legacyShedSites?.[6]!==1))||!roster.some(s=>s.name===r.where.species)))return null;
 const kit=legacyFieldKit(account,region,roster,ids,gun),cover=kit?.find(a=>a.slot==="cover")?.base;
 if(!kit||!validLegacyAuthoredView(view,region,job.site,label,cover))return null;
 return {hunt:{free:true,ohio:false,c:region,i:view.mission,kit,species:roster.slice(),gun,time:300,minimum:0,title:job.title,contract:true,
  legacyRequired:{id:job.id,region,site:job.site,routeKind:"legacy-authored",label,viewpointId:view.viewpointId,siteRevision:view.siteRevision,viewRevision:view.revision},requiredLegacyJob:job.id},readSite:()=>job.site};
}
export function legacyHarvestField(h,handle){
 const job=handle?.job,session=handle?.session,view=handle?.view;
 if(!h?.legacyRequired||!h.contract||handle?.hunt!==h||!h.free||h.c<0||h.c>=8||h.ohio!==(h.c===7)||job?.region!==h.c||job.survey!==false||job.readiness!=="reviewed"||
  h.requiredLegacyJob!==job.id||h.legacyRequired.id!==job.id||h.legacyRequired.region!==h.c||h.legacyRequired.site!==job.site||h.gun!==handle.gun||
  view?.region!==h.c||view.site!==job.site||view.reviewed!==true||
  !job.objective?.requirements?.some(r=>r.kind==="harvest")||job.objective.requirements.some(r=>r.kind!=="harvest"&&(r.kind!=="shed"||h.c!==6))||
  (job.objective.requirements.some(r=>r.kind==="shed")&&typeof session?.shed!=="function")||
  !["progress","harvest","sighting","resetObservation"].every(k=>typeof session?.[k]==="function"))return null;
 if(h.c===7){if(view.routeKind!=="ohio-property"||h.legacyRequired.routeKind!=="ohio-property")return null;}
 else if(h.legacyRequired.routeKind!=="legacy-authored"||h.legacyRequired.viewpointId!==view.viewpointId||h.legacyRequired.siteRevision!==view.siteRevision||h.legacyRequired.viewRevision!==view.revision||
  !validLegacyAuthoredView(view,h.c,job.site,h.legacyRequired.label,h.kit?.find(a=>a.slot==="cover")?.base))return null;
 const targetNames=new Set(job.objective.requirements.filter(r=>r.kind==="harvest").map(r=>r.where.species));
 return Object.freeze({requirements:job.objective.requirements,target:spec=>targetNames.has(spec?.name)&&!job.objective.protect?.includes(spec?.name),
  progress:session.progress,harvest:session.harvest,shed:session.shed,view,sighting:session.sighting,reset:session.resetObservation});
}
