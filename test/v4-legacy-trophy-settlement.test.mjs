import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species} from "../src/game.js";
import {legacyCampaignDrafts,legacyCampaignCatalog,legacySlots} from "../planning/v4LegacyCampaignData.js";
import {createLegacyRequiredCampaignVerifier} from "../planning/v4LegacyEvidenceMigration.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
import {evaluateObjective} from "../src/v4Objectives.js";
import {createLegacyTrophySession,createTrophySession} from "../src/v4ExpansionTrophy.js";
import {commitLegacyRecoveredTrophy,commitLegacyReceipt} from "../src/v4LegacyRequiredReceipt.js";
import {validLegacyRequiredTrophyReport,matchingLegacyTrophyRevision,validLegacyArchiveForAdoption,validRequiredLegacySave,createLegacyRequiredController} from "../src/v4LegacyRequiredRuntime.js";
import {genetics} from "../src/genetics.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {compoundBow} from "../src/v4Archery.js";
import {validStory,collectCase} from "../src/story.js";
import {storeDedicatedTrophyAttempt} from "../src/v4DedicatedTrophyAttempt.js";
import {sameArchivedData} from "../src/v4ExpansionTrophyIdentity.js";

// All archive/contact fixtures here are synthetic unit-test evidence, not
// generated campaign completion, model approval or an actual browser hunt.
// The structural chronology test exercises the real objective evaluator for
// every authored assignment and an isolated fixture-only source verifier.
const drafts=legacyCampaignDrafts(compileDraft),catalog=legacyCampaignCatalog();
const order=drafts.flatMap(d=>d.definition.gates.flatMap(g=>[
 ...g.contracts.map(id=>({region:legacySlots[d.definition.id],id,kind:"contract",job:d.jobs.find(j=>j.id===id)})),
 {region:legacySlots[d.definition.id],id:g.trophy,kind:"trophy"}]));
const classes=["rifle","shotgun","crossbow","bow","double-rifle","muzzleloader","heavy-rifle","spear"];
const contact=()=>({zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]});
function fieldProof(step,index){
 const id=`fixture-session-${index}`,events=[],requirements=step.job.objective.any?step.job.objective.requirements.slice(0,1):step.job.objective.requirements;
 for(const r of requirements)for(let n=0;n<r.count;n++){
  const w=r.where,e={id:`event-${index}-${events.length}`,sessionId:id,region:step.region,kind:r.kind,species:w.species,
   site:w.site??(w.sites?.[n%w.sites.length]??(r.distinctBy==="site"?n:step.job.site)),animalId:`fixture-animal-${index}-${events.length}`};
  for(const k of ["mode","sex","coat","stage","form","weather","evidenceId"])if(w[k]!==undefined)e[k]=w[k];
  for(const [f,min,max] of [["age","minAge","maxAge"],["points","minPoints"],["score","minScore"],["distanceM","minDistanceM","maxDistanceM"],["weightKg","minWeightKg"],["hour","minHour","maxHour"],["hits","hits","maxHits"]])if(w[min]!==undefined||w[max]!==undefined)e[f]=w[min]??w[max];
  if(w.minCameraSites!==undefined)e.cameraSites=Array.from({length:w.minCameraSites},(_,i)=>i);
  if(r.kind==="harvest"){e.weapon=w.weapon??classes.indexOf(step.job.requiredClass??"rifle");e.hits??=1;e.recovered=true;}
  events.push(e);
 }
 const proof={id,region:step.region,events};assert.equal(evaluateObjective(step.job.objective,proof)?.complete,true,step.id);return proof;
}
const receipts=order.map((step,i)=>({region:step.region,id:step.id,kind:step.kind,proof:step.kind==="contract"?fieldProof(step,i):{archive:"required-trophy",record:{requiredLegacyTrophy:step.id,c:step.region,genes:{seed:`fixture-trophy-${i}`}}}}));
const byJob=new Map(receipts.filter(r=>r.kind==="contract").map(r=>[r.id,r.proof.events]));
const byTrophy=new Map(receipts.filter(r=>r.kind==="trophy").map(r=>[r.id,r.proof.record]));
function verifier(live=null){return createLegacyRequiredCampaignVerifier({compileDraft,evaluateObjective,validateLegacyArchive:validLegacyArchiveForAdoption,
 validateContractEvent:(s,j,e)=>byJob.get(j.id)?.some(x=>sameArchivedData(x,e))===true,
 validateRequiredTrophy:(s,step,r)=>live?.step.id===step.id?validLegacyRequiredTrophyReport(s,step,r,species,live.profile,live.authored):sameArchivedData(byTrophy.get(step.id),r),
 weaponClass:(s,n)=>classes[n]??null});}
function withPrefix(n){const s=fresh(),prefix=structuredClone(receipts.slice(0,n));if(n)s.v4RequiredLegacy={version:2,receipts:prefix,completed:{}};
 for(const r of prefix){s.v4RequiredLegacy.completed[r.region]=(s.v4RequiredLegacy.completed[r.region]??0)+1;if(r.kind==="trophy")s.freeHunt.harvests.push(structuredClone(r.proof.record));}return s;}

test("every one of eight regions requires exactly five ordered eight-contract/trophy chapters; no forged skip, count, proof, wealth, alternate region or duplicate",()=>{
 const v=verifier();assert.equal(order.length,360);
 for(let i=0;i<=order.length;i++){
  const s=withPrefix(i),next=order[i];s.freeHunt.credits=9000000;s.next=66;
  assert.deepEqual(v.next(s),next?{region:next.region,id:next.id,kind:next.kind}:null);
  assert.ok(v.inspect(s));
  for(let r=0;r<8;r++){const slot=order[r*45].region;assert.equal(v.verifyRequiredLegacyCampaign(s,slot),i>=(r+1)*45);}
  if(i%9===8){assert.equal(next.kind,"trophy");const forged=withPrefix(i);forged.v4RequiredLegacy.completed[next.region]++;assert.equal(v.inspect(forged),null);}
 }
 // Actual verifier rejects premature later trophies/regions and altered proof
 // even when synthetic private field sources exist for every single job.
 for(const i of [8,17,26,35,44,89,134,179,224,269,314,359]){
  const s=withPrefix(i+1);s.v4RequiredLegacy.receipts[i].proof.record.genes.seed="edited";assert.equal(v.inspect(s),null);
 }
 const skipped=withPrefix(45);skipped.v4RequiredLegacy.receipts.splice(8,1);skipped.v4RequiredLegacy.completed[7]--;assert.equal(v.inspect(skipped),null);
 const repeat=withPrefix(18);repeat.v4RequiredLegacy.receipts[17].proof=structuredClone(repeat.v4RequiredLegacy.receipts[8].proof);assert.equal(v.inspect(repeat),null);
 const foreign=withPrefix(46);foreign.v4RequiredLegacy.receipts[45].region=7;assert.equal(v.inspect(foreign),null);
});
function liveOhio(){
 const step={region:7,id:order[44].id,kind:"trophy"},authored=catalog.find(r=>r.id==="ohio").chapters[4].trophy,spec=species.find(s=>s.name==="Whitetail");
 const profile={id:step.id,region:7,site:0,species:spec.name,revision:"fixture-v1",requiredClass:"bow",bodyVersion:currentBodyVersion(spec),genes:genetics(spec,"ef".repeat(16)),models:[compoundBow],permittedModels:[compoundBow],reward:400,xp:80,hp:80,time:300};
 const actor={requiredLegacyTrophy:step.id,mode:"down",settled:true,spec,genes:profile.genes,bodyVersion:profile.bodyVersion,hp:0,maxHP:80,bleed:0,limp:0,lastDistance:70.25,root:{position:{x:0,z:-40},rotation:{y:0}},zones:["Lungs"],impacts:[contact()]};
 const session=createLegacyTrophySession(profile,compoundBow,species.indexOf(spec));return {step,authored,profile,actor,session};
}
function ownBow(s){s.freeHunt.gear[compoundBow]=[0,0,0,0];return s;}
test("staged exact live trophy uses shared closed session, atomic archive/receipt/reward, rollback, idempotence and no public approval",()=>{
 const live=liveOhio(),v=verifier(live),s=ownBow(withPrefix(44)),{actor,session,profile}=live;
 assert.ok(storeDedicatedTrophyAttempt(s.freeHunt,actor,profile,{kind:"legacy",now:10,gun:compoundBow}));const before=structuredClone(s);
 assert.equal(commitLegacyRecoveredTrophy(s,v,session,()=>true),false);assert.deepEqual(s,before);
 assert.equal(session.recover({...actor,settled:false},{distance:70,site:0,region:7}),false);
 assert.equal(session.recover({...actor,requiredLegacyTrophy:"wrong"},{distance:70,site:0,region:7}),false);
 assert.equal(session.recover(actor,{distance:70,site:1,region:7}),false);
 assert.equal(session.recover({...actor,zones:Array(33).fill("Lungs"),impacts:Array.from({length:33},contact)},{distance:70,site:0,region:7}),false);
 assert.equal(session.recover(actor,{distance:70.25,site:0,region:7,date:123}),true);
 assert.equal(commitLegacyRecoveredTrophy(s,v,session,()=>true),false);assert.ok(session.finish().complete);
 const report=session.completedResult().report;
 assert.equal(validLegacyRequiredTrophyReport(s,live.step,report,species,profile,live.authored),true);
 assert.equal(commitLegacyRecoveredTrophy(s,v,{completedResult:()=>session.completedResult()},()=>true),false);
 const forgedReceipt={region:7,id:profile.id,kind:"trophy",proof:{archive:"required-trophy",record:report}};
 assert.equal(commitLegacyReceipt(s,v,forgedReceipt,()=>true),false);
 assert.equal(commitLegacyRecoveredTrophy(ownBow(withPrefix(43)),v,session,()=>true),false);
 assert.equal(commitLegacyRecoveredTrophy(s,v,session,()=>false),false);assert.deepEqual(s,before);
 assert.equal(commitLegacyRecoveredTrophy(s,v,session,()=>{throw Error("disk");}),false);assert.deepEqual(s,before);
 assert.equal(commitLegacyRecoveredTrophy(s,v,session,()=>{
   assert.equal(s.freeHunt.harvests.length,before.freeHunt.harvests.length+1);
   assert.equal(v.verifyRequiredLegacyCampaign(s,7),true);assert.equal(s.freeHunt.requiredTrophyAttempt,undefined);return true;
 }),true);
 assert.equal(s.freeHunt.credits,before.freeHunt.credits+profile.reward);assert.equal(s.freeHunt.xp,before.freeHunt.xp+profile.xp);
 assert.equal(s.freeHunt.requiredTrophyAttempt,undefined);assert.deepEqual(s.freeHunt.harvests.at(-1),report);assert.deepEqual(s.v4RequiredLegacy.receipts.at(-1).proof.record,report);
 actor.impacts[0].point[0]=100;assert.equal(s.freeHunt.harvests.at(-1).impacts[0].point[0],0);
 assert.equal(v.next(s).region,6);assert.equal(commitLegacyRecoveredTrophy(s,v,session,()=>true),false);
 // Canonical registry still empty; private fixture never unlocks a save.
 assert.equal(validRequiredLegacySave(s,species),false);assert.throws(()=>restore(JSON.stringify(s)),/Invalid save/);
 assert.equal(createLegacyRequiredController(fresh(),species,()=>true).openContract(7,order[0].id,0,()=>0),null);
});

test("unrestricted exact authored trophy accepts approved owned model without enforcing advisory class; mandatory class and forged variants refuse",()=>{
 const s=fresh(),spec=species.find(s=>s.name==="Whitetail"),authored=catalog.find(r=>r.id==="reserve").chapters[0].trophy,step={region:6,id:authored.id,kind:"trophy"};
 const p={id:step.id,region:6,site:0,species:spec.name,revision:"fixture-v2",requiredClass:null,bodyVersion:currentBodyVersion(spec),genes:genetics(spec,"ac".repeat(16)),models:[0],permittedModels:[0],reward:410,xp:81};
 const session=createLegacyTrophySession(p,0,species.indexOf(spec));
 assert.equal(session.recover({requiredLegacyTrophy:step.id,mode:"down",settled:true,spec,genes:p.genes,bodyVersion:p.bodyVersion,zones:["Lungs"],impacts:[contact()]},{distance:25,site:0,region:6,date:123}),true);session.finish();const report=session.completedResult().report;
 assert.equal(validLegacyRequiredTrophyReport(s,step,report,species,p,authored),true);
 const newest={...p,revision:"fixture-v3",bodyVersion:"later-reviewed-model",genes:genetics(spec,"ad".repeat(16))},registry={region:6,trophyProfiles:{[step.id]:newest},trophyHistory:{[step.id]:[p]}};
 assert.equal(matchingLegacyTrophyRevision(registry,step,report),p);
 assert.equal(validLegacyRequiredTrophyReport(s,step,report,species,matchingLegacyTrophyRevision(registry,step,report),authored),true);
 assert.equal(validLegacyRequiredTrophyReport(s,step,report,species,newest,authored),false);
 assert.equal(matchingLegacyTrophyRevision({...registry,trophyHistory:{[step.id]:[p,p]}},step,report),null);
 assert.equal(matchingLegacyTrophyRevision(registry,step,{...report,encounterVersion:"unknown"}),null);
 for(const patch of [{gun:1},{requiredClass:"rifle"},{bodyVersion:"old"},{legend:true},{expansionTrophy:step.id},{site:1},{reward:999},{xp:999},{encounterVersion:"unknown"},{shell:"slug"},{id:"1"},{zones:["Bogus"],impacts:[{...contact(),zone:"Bogus"}]}])assert.equal(validLegacyRequiredTrophyReport(s,step,{...report,...patch},species,p,authored),false);
 assert.equal(validLegacyRequiredTrophyReport(s,step,report,species,{...p,species:"Red deer"},authored),false);
 const forged=fresh();forged.freeHunt.harvests.push(report);assert.throws(()=>restore(JSON.stringify(forged)),/Invalid save/);
 const expansion=createTrophySession({...p,region:8},0,species.indexOf(spec));assert.equal(commitLegacyRecoveredTrophy(s,verifier(),expansion,()=>true),false);
});

test("existing exact historical trophy is entitlement, never a second live payout",()=>{
 const s=withPrefix(8);s.freeHunt.story={7:{stage:3,trophies:[]}};const old=collectCase(s.freeHunt,{regional:true,c:7,slot:0,survey:false,confirmed:true,gun:0},{distance:21,zones:["Heart"]},1700000000000);assert.ok(old&&validStory(s.freeHunt));
 const step=order[8],spec=species.find(s=>s.name==="Whitetail"),p={id:step.id,region:7,site:0,species:spec.name,revision:"fixture-negative-v1",requiredClass:null,bodyVersion:currentBodyVersion(spec),genes:genetics(spec,"bc".repeat(16)),models:[0],reward:500,xp:90};
 // Negative fixture intentionally uses an unrelated resident identity; no
 // authored model registration or substitution is proposed or approved.
 const session=createLegacyTrophySession(p,0,species.indexOf(spec));assert.ok(session.recover({requiredLegacyTrophy:step.id,mode:"down",settled:true,spec,genes:p.genes,bodyVersion:p.bodyVersion,zones:["Lungs"],impacts:[contact()]},{distance:20,region:7,site:0,date:123}));session.finish();
 const v=verifier(),before=structuredClone(s);assert.equal(commitLegacyRecoveredTrophy(s,v,session,()=>true),false);assert.deepEqual(s,before);
 for(const patch of [{reward:999999},{xp:99999},{requiredLegacyTrophy:step.id},{expansionTrophy:step.id},{bodyVersion:""},{impacts:[{zone:"Bogus"}]}]){
  const altered=structuredClone(s);Object.assign(altered.freeHunt.story[7].trophies[0],patch);
  assert.equal(validStory(altered.freeHunt),true); // preserve old-format entitlement, don't reset its save
  assert.equal(v.proposeArchivedTrophy(altered),null); // but do not adopt forged new completion
 }

 const malformed=structuredClone(s);malformed.freeHunt.gear=null;assert.equal(v.proposeArchivedTrophy(malformed),null);
 const {priorReceiptCount,...receipt}=v.proposeArchivedTrophy(s);assert.equal(priorReceiptCount,8);assert.equal(commitLegacyReceipt(s,v,receipt,()=>true),true);assert.equal(s.freeHunt.credits,before.freeHunt.credits);assert.equal(s.freeHunt.xp,before.freeHunt.xp);assert.deepEqual(s.freeHunt.story,before.freeHunt.story);
});
