import test from "node:test";
import assert from "node:assert/strict";
import {fresh} from "../src/game.js";
import {validStory,collectCase} from "../src/story.js";
import {legacyExistingDraft,legacySlots} from "../planning/v4LegacyCampaignData.js";
import {exactLegacyBoardRecord,createLegacyRequiredCampaignVerifier} from "../planning/v4LegacyEvidenceMigration.js";

const legacyValidator=s=>validStory(s.freeHunt);
import {compileDraft as compiler} from "../src/v4ExpansionDraftCompiler.js";
import {evaluateObjective as evaluateFixture} from "../src/v4Objectives.js";
const opening=legacyExistingDraft(7).jobs.slice(0,8);
const ids=opening.map(j=>j.id);
const subject=n=>Number(n).toString(16).padStart(32,"0");
const field=(i,kind,site,facts={})=>({id:"event-"+i+"-"+site+"-"+(facts.animalId??i),
 sessionId:"session-"+i,region:7,kind,site,species:"Whitetail",
 animalId:subject(i+1),...facts});
// Deterministic fixture evidence, exclusively test inputs; no synthetic
// completion or history is ever produced by the adapter.
const events=[
 [field(0,"sighting",0)],
 [field(1,"sighting",1,{sex:"Female"})],
 [field(2,"sighting",2,{mode:"feeding"})],
 [field(3,"sighting",1,{animalId:subject(21)}),field(3,"sighting",5,{animalId:subject(22)})],
 [field(4,"harvest",0,{sex:"Female",age:3,recovered:true,hits:1,weapon:0})],
 [field(5,"sighting",4,{distanceM:100})],
 [field(6,"sighting",4,{sex:"Male",points:4})],
 [field(7,"harvest",3,{recovered:true,hits:1,weapon:0})]
];
const proof=i=>({id:"session-"+i,region:7,events:structuredClone(events[i])});
const actualEvents=new Set(events.flat().map(e=>JSON.stringify(e)));
const options={compileDraft:compiler,evaluateObjective:evaluateFixture,
 validateLegacyArchive:legacyValidator,validateRequiredTrophy:()=>false,
 validateContractEvent:(s,job,e)=>actualEvents.has(JSON.stringify(e)),
 weaponClass:(s,n)=>n===0?"rifle":null};
const make=(overrides={})=>createLegacyRequiredCampaignVerifier({...options,...overrides});
function archive(){
 const s=fresh();s.freeHunt.story={7:{stage:3,trophies:[]}};
 const h={regional:true,c:7,slot:0,survey:false,confirmed:true,gun:0};
 const r=collectCase(s.freeHunt,h,{distance:21,zones:["Heart"]},1700000000000);
 assert.ok(r&&validStory(s.freeHunt));return {s,r};
}
function progress(s,n){
 s.v4RequiredLegacy={version:2,receipts:ids.slice(0,n).map((id,i)=>({region:7,id,kind:"contract",proof:proof(i)})),
  completed:n?{7:n}:{}};
 return s;
}

test("actual version-two old file and preexisting board trophy stay untouched; classic or v1 ID-only progress cannot unlock expansion",()=>{
 const {s,r}=archive();
 s.next=66;
 s.v4Campaign={version:1,receipts:{ohio:{version:1,contracts:ids,trophies:["ohio.copper-king"]}},legacyRegions:Object.keys(legacySlots)};
 s.freeHunt.credits=190000;
 const snapshot=structuredClone(s),v=make();
 assert.deepEqual(exactLegacyBoardRecord(s,"ohio.copper-king",legacyValidator),r);
 assert.equal(exactLegacyBoardRecord(s,"ohio.the-survivor",legacyValidator),null);
 assert.equal(exactLegacyBoardRecord(s,"ohio.white-ghost",legacyValidator),null);
 assert.equal(exactLegacyBoardRecord(s,"serengeti.king-of-embers",legacyValidator),null);
 assert.deepEqual(v.inspect(s),{version:2,receipts:[],completed:{}});
 assert.equal(v.verifyRequiredLegacyCampaign(s,7),false);
 assert.equal(v.verifyRequiredLegacyCampaign(s,6),false);
 assert.equal(v.proposeArchivedTrophy(s),null);
 assert.deepEqual(s,snapshot);
});

test("exact old trophy record can be proposed only after eight verified jobs, without repayment or mutation",()=>{
 const {s,r}=archive();const v=make();progress(s,8);
 const snapshot=structuredClone(s);
 assert.deepEqual(v.next(s),{region:7,id:"ohio.copper-king",kind:"trophy"});
 const candidate=v.proposeArchivedTrophy(s);
 assert.equal(candidate.priorReceiptCount,8);
 assert.deepEqual(candidate.proof,{archive:"legacy-board",record:r});
 assert.deepEqual(s,snapshot);
 const {priorReceiptCount,...receipt}=candidate;
 s.v4RequiredLegacy.receipts.push(receipt);s.v4RequiredLegacy.completed[7]=9;
 assert.equal(v.inspect(s).completed[7],9);
 assert.equal(v.verifyRequiredLegacyCampaign(s,7),false);
 assert.equal(v.next(s).id,"ohio.fence-check");
 assert.equal(s.freeHunt.credits,snapshot.freeHunt.credits);
});

test("wrong archived trophy, edited count, skipped step, duplicate proof and unknown event cannot advance",()=>{
 const {s}=archive();const v=make();progress(s,8);
 const {priorReceiptCount,...old}=v.proposeArchivedTrophy(s);
 const bad=structuredClone(s);bad.v4RequiredLegacy.receipts.push({...old,proof:{...old.proof,record:{...old.proof.record,date:1}}});bad.v4RequiredLegacy.completed[7]=9;
 assert.equal(v.inspect(bad),null);
 const fake=structuredClone(s);fake.v4RequiredLegacy.completed[7]=45;assert.equal(v.inspect(fake),null);
 const skipped=structuredClone(s);skipped.v4RequiredLegacy.receipts[0].id=ids[1];assert.equal(v.inspect(skipped),null);
 const repeated=structuredClone(s);repeated.v4RequiredLegacy.receipts[1].proof=proof(0);assert.equal(v.inspect(repeated),null);
 const foreign=structuredClone(s);foreign.v4RequiredLegacy.receipts[0].proof.events[0].region=6;assert.equal(v.inspect(foreign),null);
 const wrongSite=structuredClone(s);wrongSite.v4RequiredLegacy.receipts[0].proof.events[0].site=5;assert.equal(v.inspect(wrongSite),null);
 const duplicated=structuredClone(s);duplicated.v4RequiredLegacy.receipts[0].proof.events.push(duplicated.v4RequiredLegacy.receipts[0].proof.events[0]);assert.equal(v.inspect(duplicated),null);
 const malformed=structuredClone(s);malformed.freeHunt.story[7].trophies[0].zones=["Bogus"];assert.equal(v.proposeArchivedTrophy(malformed),null);
});

test("all runtime validator dependencies are mandatory; protected and wrong-equipment events fail before objective evaluation",()=>{
 assert.equal(createLegacyRequiredCampaignVerifier({}),null);
 assert.equal(make({validateContractEvent:null}),null);
 const {s}=archive();progress(s,5);
 const protectedEvent=structuredClone(s);protectedEvent.v4RequiredLegacy.receipts[4].proof.events[0].protected=true;
 assert.equal(make({validateContractEvent:()=>true}).inspect(protectedEvent),null);
 const illegal=structuredClone(s);illegal.v4RequiredLegacy.receipts[0].proof.events[0].kind="harvest";illegal.v4RequiredLegacy.receipts[0].proof.events[0].recovered=true;
 assert.equal(make({validateContractEvent:()=>true}).inspect(illegal),null);
 const invalid=structuredClone(s);invalid.v4RequiredLegacy.receipts[4].proof.events[0].recovered=false;
 assert.equal(make({validateContractEvent:()=>true}).inspect(invalid),null);
});

// Exercise the real chronological receipt transaction against the existing
// exact old story record and private fixture proof, with no production grant.
import {commitLegacyReceipt} from "../src/v4LegacyRequiredReceipt.js";
test("legacy required contract pays authored reward exactly once and rolls back a failed profile write",()=>{
 const {s}=archive(),v=make(),job=opening[0];
 const receipt={region:7,id:job.id,kind:"contract",proof:proof(0)};
 const prior=structuredClone(s);assert.equal(commitLegacyReceipt(s,v,receipt,()=>false),false);assert.deepEqual(s,prior);
 assert.equal(commitLegacyReceipt(s,v,receipt,()=>true),true);
 assert.equal(s.freeHunt.credits,prior.freeHunt.credits+job.reward);assert.equal(s.freeHunt.xp,prior.freeHunt.xp+job.xp);
 assert.equal(commitLegacyReceipt(s,v,receipt,()=>true),false);
});
test("legacy old-board adoption is atomic, exact and never pays again",()=>{
 const {s}=archive(),v=make();progress(s,8);const prior=structuredClone(s);
 const {priorReceiptCount,...record}=v.proposeArchivedTrophy(s);
 assert.equal(commitLegacyReceipt(s,v,record,()=>false),false);assert.deepEqual(s,prior);
 assert.equal(commitLegacyReceipt(s,v,record,()=>true),true);
 assert.equal(s.freeHunt.credits,prior.freeHunt.credits);assert.equal(s.freeHunt.xp,prior.freeHunt.xp);
 assert.equal(commitLegacyReceipt(s,v,record,()=>true),false);
});
