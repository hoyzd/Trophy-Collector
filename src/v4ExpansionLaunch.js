import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {validObjective} from "./v4ExpansionObjectives.js";
import {fieldSupplies,matches,scopeFits} from "./supplies.js";
import {archeryAllowed} from "./v4Archery.js";
import {expansionSiteWildlifeWeight} from "./v4ExpansionEcology.js";
import {expansionGearMatches} from "./v4ExpansionGear.js";
import {marsh} from "./specialists.js";
import {sceneEventDriver} from "./v4ExpansionSceneEvents.js";
import {supported,currentBodyVersion} from "./wildlife.js";
import {regions} from "./game.js";
import {validDedicatedTrophyAttempt} from "./v4DedicatedTrophyAttempt.js";
export function expansionFieldKit(account,region,roster,ids,gun,site){
 if(!account||!Array.isArray(ids)||!Array.isArray(roster)||!roster.length)return null;
 const kit=ids.map(id=>fieldSupplies.find(item=>item.id===id));
 if(kit.some(item=>!item||!account.stock?.[item.id]||!roster.some(spec=>expansionGearMatches(item,region,site,spec))||item.slot==="scope"&&!scopeFits(gun,item.id))||
 new Set(kit.map(item=>item.slot)).size!==kit.length)return null;
 return kit;
}
// A reviewed launch also requires real registered wildlife and owned gear.
export function prepareExpansionHunt(state,launch,ids=[]){
 const job=launch?.contract,field=launch?.field,account=state?.freeHunt;
 if(!job||job.readiness!=="reviewed"||!account||!Array.isArray(ids)||
 !Array.isArray(launch.roster)||!launch.roster.length||typeof launch.session?.completedResult!=="function"||
 !Number.isSafeInteger(launch.equipped)||!account.gear?.[launch.equipped]||!archeryAllowed(launch.equipped,job.region,true,true)||
 !validObjective(job.objective))return null;
 const site=expansionSiteForSlot(job.region,job.site);
 if(job.region<8||!site||field?.site!==job.site||field.id!==site.id)return null;
 const roster=regions[job.region];
 if(!Array.isArray(roster)||!roster.length||roster.some(spec=>!supported(spec))||
 new Set(launch.roster).size!==launch.roster.length||roster.length!==launch.roster.length||
 !roster.every(spec=>launch.roster.includes(spec.name)))return null;
 if(job.objective.requirements.some(r=>!roster.some(spec=>spec.name===r.where.species&&expansionSiteWildlifeWeight(job.region,spec,job.site)>0&&(r.kind!=="shed"||spec.type==="deer"))))return null;
 if(job.objective.requirements.some(r=>r.where.site!==job.site||
 !(job.survey?["sighting","track","shed","evidence"].includes(r.kind):r.kind==="harvest")))return null;
 const trophy=launch.trophy;
 if(account.requiredTrophyAttempt!==undefined&&(!trophy||!validDedicatedTrophyAttempt(account.requiredTrophyAttempt,trophy,{kind:"expansion",now:account.wildlife?.seconds,gun:launch.equipped})))return null;
 if(trophy&&(!roster.some(spec=>spec.name===trophy.species&&expansionSiteWildlifeWeight(job.region,spec,job.site)>0)||trophy.region!==job.region||trophy.site!==job.site||trophy.id!==job.id||!trophy.models.includes(launch.equipped)))return null;
 const artifacts=job.artifacts??[],sceneEvents=job.sceneEvents??[],physicalClues=job.physicalClues??[];
 if(sceneEvents.some(e=>!sceneEventDriver(e.driver)||e.region!==job.region||e.site!==job.site||e.actors.some(a=>!roster.some(s=>s.name===a.species&&currentBodyVersion(s)===a.bodyVersion))))return null;
 if(job.objective.requirements.some(r=>r.kind==="evidence"&&![...artifacts,...sceneEvents,...physicalClues].some(a=>a.id===r.where.evidenceId&&a.site===job.site)))return null;
 const kit=expansionFieldKit(account,job.region,roster,ids,launch.equipped,job.site);if(!kit)return null;
 return {free:true,c:job.region,expansionField:{...field},i:job.site,ohio:false,kit,species:roster.slice(),gun:launch.equipped,
 ...(launch.equipped===marsh?{shell:account.shell??"slug"}:{}),minimum:0,time:trophy?.time??300,title:job.title,...(trophy?{expansionTrophy:trophy,boss:true}:job.survey?{}:{requiredExpansionJob:job.id}),
 expansionPhysicalClues:physicalClues.slice(),expansionSceneEvents:sceneEvents.slice(),expansionArtifacts:artifacts.map(a=>({...a})),expansionLeads:[...new Set(job.objective.requirements.map(r=>r.where.species))]};
}

// Free exploration uses the same real six sites and roster, but no campaign
// mission session or progression proof. The controller checks access first.
export function prepareExpansionFreeHunt(state,slot,site,gun,ids,access){
 if(access?.available!==true||access.complete!==true||slot<8||!Number.isSafeInteger(gun)||!state?.freeHunt?.gear?.[gun]||!archeryAllowed(gun,slot,true))return null;
 const field=expansionSiteForSlot(slot,site),roster=regions[slot];
 if(!field||!roster?.length||roster.some(spec=>!supported(spec)))return null;
 const kit=expansionFieldKit(state.freeHunt,slot,roster,ids,gun,site);if(!kit)return null;
 return {free:true,c:slot,expansionField:{id:field.id,site},expansionFree:true,i:site,ohio:false,kit,species:roster.slice(),gun,
 ...(gun===marsh?{shell:state.freeHunt.shell??"slug"}:{}),minimum:0,time:Infinity,title:field.name};
}
