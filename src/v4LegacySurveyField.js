import {validLegacyAuthoredView} from "./v4LegacySiteField.js";
import {fieldSupplies,matches,scopeFits} from "./supplies.js";
import {archeryAllowed} from "./v4Archery.js";
import {supported} from "./wildlife.js";
// Reuse existing owned gear and compatible field plans. Every required view
// needs an exact reviewed route; old ordinary Free Hunt remains unchanged.
function surveyKit(account,region,roster,ids,gun){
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
 const kit=surveyKit(account,7,roster,ids,gun);if(!kit)return null;
 return {hunt:{free:true,ohio:true,c:7,i:0,kit,species:roster.slice(),gun,time:300,minimum:0,title:job.title,
  legacyRequired:{id:job.id,region:7,site:job.site,routeKind:"ohio-property"}},readSite:site};
}
// Non-Ohio exact authored scene: survey only until shared atomic required
// harvest and site-specific legacy shed provenance are completed. This never
// changes the old ordinary Free Hunt plan or grants a campaign region.
export function prepareRegionalRequiredSurvey(state,job,view,gun,ids,roster,label){
 const account=state?.freeHunt,region=job?.region;
 if(!Number.isSafeInteger(region)||region<0||region>=7||job?.readiness!=="reviewed"||job.survey!==true||
  !account?.gear?.[gun]||!archeryAllowed(gun,region,true)||!Array.isArray(roster)||!roster.length||roster.some(s=>!supported(s))||
  job.objective.requirements.some(r=>r.kind==="harvest"||r.kind==="shed"||!roster.some(s=>s.name===r.where.species)))return null;
 const kit=surveyKit(account,region,roster,ids,gun),cover=kit?.find(a=>a.slot==="cover")?.base;
 if(!kit||!validLegacyAuthoredView(view,region,job.site,label,cover))return null;
 return {hunt:{free:true,ohio:false,c:region,i:view.mission,kit,species:roster.slice(),gun,time:300,minimum:0,title:job.title,
  legacyRequired:{id:job.id,region,site:job.site,routeKind:"legacy-authored",label,viewpointId:view.viewpointId,viewRevision:view.revision}},readSite:()=>job.site};
}
// Actual field callbacks use the exact controller-owned hunt object. Never
// accept a naked UI route, editable objective or copied launch descriptor.
export function legacySurveyField(h,handle){
 const job=handle?.job,session=handle?.session;
 if(!h?.legacyRequired||handle?.hunt!==h||!h.free||h.ohio!==(h.c===7)||job?.region!==h.c||job.survey!==true||job.readiness!=="reviewed"||
  h.legacyRequired.id!==job.id||h.legacyRequired.site!==job.site||h.gun!==handle.gun||
 !["progress","sighting","track","shed","evidence","resetObservation"].every(k=>typeof session?.[k]==="function"))return null;
 if(h.c!==7&&(h.legacyRequired.routeKind!=="legacy-authored"||!validLegacyAuthoredView(handle.view,h.c,job.site,h.legacyRequired.label,h.kit?.find(a=>a.slot==="cover")?.base)))return null;
 return Object.freeze({requirements:job.objective.requirements,progress:session.progress,view:handle.view??null,
  sighting:session.sighting,track:session.track,shed:session.shed,evidence:session.evidence,
  reset:session.resetObservation,clueField:handle.clueField});
}
