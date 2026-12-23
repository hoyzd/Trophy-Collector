import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species} from "../src/game.js";
import {genetics} from "../src/genetics.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {legacyCampaignCatalog} from "../planning/v4LegacyCampaignData.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {legacyAuthoredSiteIdentity} from "../src/v4LegacyAuthoredSites.js";
import {validDedicatedTrophyAttempt,storeDedicatedTrophyAttempt,matchesDedicatedTrophyReport,dedicatedTrophyMarker} from "../src/v4DedicatedTrophyAttempt.js";
import {validDedicatedTrophySave} from "../src/v4DedicatedTrophySave.js";
import {createLegacyTrophySession,createTrophySession,bindExpansionTrophy} from "../src/v4ExpansionTrophy.js";
import {nextRequiredSessionId} from "../src/v4RequiredFieldEvidence.js";
const shot=()=>({zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]});
function fixture(kind){
 const legacy=kind==="legacy",region=legacy?6:8,site=0,spec=species.find(s=>s.name===(legacy?"Whitetail":"Mule")),authored=(legacy?legacyCampaignCatalog().find(r=>r.id==="reserve"):expansionCatalog[0]).chapters[0].trophy;
 const profile={id:authored.id,region,site,species:spec.name,revision:"private-fixture-v1",requiredClass:null,bodyVersion:currentBodyVersion(spec),genes:genetics(spec,(legacy?"a1":"a2").repeat(16)),models:[0],permittedModels:[0],reward:250,xp:60,hp:80,time:300};
 const identity=legacy?legacyAuthoredSiteIdentity(region,site):null,view=legacy?{viewpointId:identity.viewpointId,siteRevision:identity.revision,revision:"private-view",poseRevision:"private-pose"}:undefined;
 const actor={[dedicatedTrophyMarker(kind)]:profile.id,mode:"flee",settled:false,spec,genes:profile.genes,bodyVersion:profile.bodyVersion,hp:40,maxHP:80,bleed:3,limp:.2,lastDistance:41.7,root:{position:{x:0,z:-40},rotation:{y:0}},zones:["Lungs"],impacts:[shot()]};
 return {legacy,spec,profile,view,actor};
}
for(const kind of ["legacy","expansion"])test(`${kind} dedicated wound snapshot retains exact immutable attempt through JSON, rejects wrong identity and cannot create a canonical unreviewed save`,()=>{
 const {legacy,spec,profile,view,actor}=fixture(kind),s=fresh(),a=s.freeHunt,context={kind,now:10,gun:0,view};
 assert.equal(validDedicatedTrophySave(s,species,new Map()),true);assert.deepEqual(restore(JSON.stringify(s)),s);
 assert.equal(storeDedicatedTrophyAttempt(a,actor,profile,context),true);
 let saved=JSON.parse(JSON.stringify(a.requiredTrophyAttempt));assert.equal(saved.hp,40);assert.equal(saved.firstAt,10);assert.equal(saved.downAt,undefined);assert.ok(validDedicatedTrophyAttempt(saved,profile,context));
 const first=structuredClone(saved.impacts);actor.hp=-15;actor.mode="down";actor.settled=true;actor.root.position.x=2;actor.zones.push("Lungs");actor.impacts.push(shot());actor.lastDistance=42.4;
 assert.equal(storeDedicatedTrophyAttempt(a,actor,profile,{...context,now:12}),true);
 saved=JSON.parse(JSON.stringify(a.requiredTrophyAttempt));assert.equal(saved.hp,0);assert.equal(saved.bleed,0);assert.equal(saved.downAt,12);assert.equal(saved.firstAt,10);assert.deepEqual(saved.impacts.slice(0,1),first);assert.ok(validDedicatedTrophyAttempt(saved,profile,{...context,now:1000}));
 for(const patch of [{id:"wrong"},{region:9},{site:1},{encounterVersion:"wrong"},{bodyVersion:"wrong"},{gun:1},{hp:1},{position:{x:99999,z:0,yaw:0}},{genes:genetics(spec,"b1".repeat(16))}])assert.equal(validDedicatedTrophyAttempt({...saved,...patch},profile,{...context,now:12}),false);
 if(legacy)assert.equal(validDedicatedTrophyAttempt(saved,profile,{...context,now:12,view:{...view,revision:"wrong"}}),false);
 actor.impacts[0].point[0]=9;assert.equal(storeDedicatedTrophyAttempt(a,actor,profile,{...context,now:13}),false);assert.deepEqual(a.requiredTrophyAttempt,saved);actor.impacts[0].point[0]=0;
 actor.hp=20;assert.equal(storeDedicatedTrophyAttempt(a,actor,profile,{...context,now:13}),false);actor.hp=0;
 const session=(legacy?createLegacyTrophySession:createTrophySession)(profile,0,species.indexOf(spec));assert.ok(session.recover(actor,{site:0,region:profile.region,distance:saved.distance,date:123}));session.finish();const report=session.completedResult().report;
 assert.ok(matchesDedicatedTrophyReport(saved,report,kind));assert.equal(matchesDedicatedTrophyReport(saved,{...report,distance:99},kind),false);
 // The private fixture knows the exact staged profile; canonical registry does
 // not. No unreviewed snapshot, synthetic progress or payout can restore.
 assert.equal(validDedicatedTrophySave(s,species,new Map()),false);assert.throws(()=>restore(JSON.stringify(s)),/Invalid save/);
 delete a.requiredTrophyAttempt;assert.ok(restore(JSON.stringify(s)));
});
test("required launch session IDs remain new after controller recreation and reject persisted collisions",()=>{
 const receipts=[{proof:{id:"expansion-old"}},{proof:{id:"legacy-saved"}}];let n=0;
 assert.equal(nextRequiredSessionId("expansion",receipts,()=>++n===1?"old":"new"),"expansion-new");
 assert.equal(nextRequiredSessionId("legacy",receipts,()=>"saved"),null);
 assert.notEqual(nextRequiredSessionId("expansion",receipts),nextRequiredSessionId("expansion",receipts));
});
