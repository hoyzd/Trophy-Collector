import {legacyCampaignCatalog,legacySlots} from "../planning/v4LegacyCampaignData.js";
import {legacyFieldKit} from "./v4LegacySurveyField.js";
import {requiredLegacyWeaponClass} from "./v4LegacyRequiredRuntime.js";
import {canonicalExpansionSpecies} from "./v4ExpansionRoster.js";
import {validEncounterVersion,validTrophyClass} from "./v4ExpansionTrophyIdentity.js";
import {validGenes} from "./genetics.js";
import {supported,currentBodyVersion,knownBodyVersion} from "./wildlife.js";
import {validLegacyAuthoredView} from "./v4LegacySiteField.js";
import {archeryAllowed} from "./v4Archery.js";
import {validDedicatedTrophyAttempt} from "./v4DedicatedTrophyAttempt.js";
import {ownsLegacyTrophySession} from "./v4ExpansionTrophy.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const authoredTrophy=(region,id)=>legacyCampaignCatalog().find(r=>legacySlots[r.id]===region)?.chapters.find(ch=>ch.trophy.id===id)?.trophy;
// Private exact authored-field adapter only. No public controller calls this,
// and no registry/region approval is created by this staged profile binder.
// Ohio's separate farm travel and tags require their own reviewed trophy route.
export function prepareRegionalLegacyTrophy(state,profile,view,gun,ids,roster,species,label){
 const account=state?.freeHunt,region=profile?.region,authored=authoredTrophy(region,profile?.id),weapon=requiredLegacyWeaponClass(state,gun),spec=Array.isArray(roster)?roster.find(s=>s.name===profile?.species):null,speciesId=Array.isArray(species)?species.indexOf(spec):-1;
 if(!nat(region)||region>=7||!authored||!weapon||!account?.gear?.[gun]||!archeryAllowed(gun,region,true)||!Array.isArray(species)||!nat(speciesId)||
  !Array.isArray(roster)||!roster.length||roster.some(s=>!supported(s))||!spec||profile.species!==canonicalExpansionSpecies(authored.species)||
  !validEncounterVersion(profile.revision)||!validTrophyClass(profile.requiredClass)||profile.requiredClass!==(authored.requiredClass??null)||
  (profile.requiredClass!==null&&weapon!==profile.requiredClass)||!Array.isArray(profile.permittedModels)||!profile.permittedModels.includes(gun)||
  !profile.permittedModels.every(nat)||new Set(profile.permittedModels).size!==profile.permittedModels.length||
  !validGenes(profile.genes)||profile.genes.version!==2||(profile.bodyVersion!==currentBodyVersion(spec)&&!(account.requiredTrophyAttempt?.id===profile.id&&account.requiredTrophyAttempt?.encounterVersion===profile.revision&&account.requiredTrophyAttempt?.bodyVersion===profile.bodyVersion&&knownBodyVersion(spec,profile.bodyVersion)))||
  !nat(profile.reward)||!nat(profile.xp)||!Number.isFinite(profile.hp)||profile.hp<1||profile.hp>500||!Number.isFinite(profile.time)||profile.time<30||profile.time>600)return null;
 const kit=legacyFieldKit(account,region,roster,ids,gun),cover=kit?.find(a=>a.slot==="cover")?.base;
 if(!kit||!validLegacyAuthoredView(view,region,profile.site,label,cover))return null;
 const trophy={...profile,genes:JSON.parse(JSON.stringify(profile.genes)),models:profile.permittedModels.slice(),permittedModels:profile.permittedModels.slice()};
 if(account.requiredTrophyAttempt!==undefined&&!validDedicatedTrophyAttempt(account.requiredTrophyAttempt,trophy,{kind:"legacy",now:account.wildlife?.seconds,gun,view}))return null;
 const hunt={free:true,ohio:false,c:region,i:view.mission,kit,species:roster.slice(),gun,time:trophy.time,minimum:0,title:authored.name,contract:true,
  legacyRequired:{id:trophy.id,region,site:trophy.site,routeKind:"legacy-authored",label,viewpointId:view.viewpointId,siteRevision:view.siteRevision,viewRevision:view.revision},requiredLegacyTrophy:trophy};
 return {hunt,trophy,view,speciesId};
}
export function legacyTrophyField(h,handle){
 const {trophy,view,session,speciesId}=handle??{},route=h?.legacyRequired;
 if(!h?.free||h.ohio||!h.contract||h.requiredLegacyJob!==undefined||handle?.hunt!==h||handle.gun!==h.gun||h.requiredLegacyTrophy!==trophy||
  !trophy||!route||route.id!==trophy.id||route.region!==h.c||trophy.region!==h.c||route.site!==trophy.site||route.routeKind!=="legacy-authored"||
  route.viewpointId!==view?.viewpointId||route.siteRevision!==view?.siteRevision||route.viewRevision!==view?.revision||!trophy.models?.includes(h.gun)||
  !validLegacyAuthoredView(view,h.c,route.site,route.label,h.kit?.find(a=>a.slot==="cover")?.base)||!ownsLegacyTrophySession(session,trophy,h.gun,speciesId))return null;
 let closed=false;
 return Object.freeze({trophy,view,progress:()=>closed?null:session.progress(),
  recoverTrophy(actor,facts){return !closed&&session.recover(actor,{...facts,region:h.c,site:route.site});},
  finish(){if(closed)return null;closed=true;if(session.progress()?.complete!==true){session.abandon();return null;}return session.finish();},
  abandon(){if(closed)return false;closed=true;return session.abandon();}});
}
