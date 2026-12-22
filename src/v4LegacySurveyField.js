import {fieldSupplies,matches,scopeFits} from "./supplies.js";
import {archeryAllowed} from "./v4Archery.js";
import {supported} from "./wildlife.js";
// Only Ohio's existing physical property-site router is integrated here.
// Seven other legacy slots must supply the reviewed authored-site mapping,
// collision, actual terrain ray and camera adapter before they may launch.
export function prepareOhioRequiredSurvey(state,job,view,gun,ids,roster){
 const account=state?.freeHunt;
 if(job?.region!==7||job.readiness!=="reviewed"||job.survey!==true||view?.region!==7||view.site!==job.site||
  view.reviewed!==true||view.routeKind!=="ohio-property"||!account?.gear?.[gun]||!archeryAllowed(gun,7,true)||
  !Array.isArray(ids)||!Array.isArray(roster)||!roster.length||roster.some(s=>!supported(s))||
  job.objective.requirements.some(r=>r.kind==="harvest"||!roster.some(s=>s.name===r.where.species)))return null;
 const site=()=>account.wildlife?.farm?.site??0;
 if(site()!==job.site)return null;
 const kit=ids.map(id=>fieldSupplies.find(a=>a.id===id));
 if(kit.some(a=>!a||!account.stock?.[a.id]||!roster.some(s=>matches(a,7,s))||a.slot==="scope"&&!scopeFits(gun,a.id))||
 new Set(kit.map(a=>a.slot)).size!==kit.length)return null;
 return {hunt:{free:true,ohio:true,c:7,i:0,kit,species:roster.slice(),gun,time:300,minimum:0,title:job.title,
  legacyRequired:{id:job.id,region:7,site:job.site}},readSite:site};
}
// Actual field callbacks use the exact controller-owned hunt object. Never
// accept a naked UI route, editable objective or copied launch descriptor.
export function legacySurveyField(h,handle){
 const job=handle?.job,session=handle?.session;
 if(!h?.legacyRequired||handle?.hunt!==h||!h.free||!h.ohio||h.c!==7||job?.region!==h.c||job.survey!==true||job.readiness!=="reviewed"||
  h.legacyRequired.id!==job.id||h.legacyRequired.site!==job.site||h.gun!==handle.gun||
 !["progress","sighting","track","shed","evidence","resetObservation"].every(k=>typeof session?.[k]==="function"))return null;
 return Object.freeze({requirements:job.objective.requirements,progress:session.progress,
  sighting:session.sighting,track:session.track,shed:session.shed,evidence:session.evidence,
  reset:session.resetObservation,clueField:handle.clueField});
}
