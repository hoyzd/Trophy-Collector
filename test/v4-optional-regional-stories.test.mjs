import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {fresh,species} from "../src/game.js";
import {collectCase,validStory} from "../src/story.js";
import {genetics} from "../src/genetics.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {compileOptionalRegionalStories} from "../planning/v4OptionalRegionalStoryData.js";
import {createOptionalRegionalStoryController} from "../planning/v4OptionalRegionalStories.js";

const dependencies=["../src/v4ExpansionCampaignData.js","../src/v4ExpansionDrafts.js","../src/v4ExpansionObjectives.js","../src/v4ExpansionTrophy.js"];
const integrated=dependencies.every(p=>existsSync(new URL(p,import.meta.url)));
const source=async()=>{
 const {expansionCatalog}=await import("../src/v4ExpansionCampaignData.js");
 const {expansionDrafts}=await import("../src/v4ExpansionDrafts.js");
 const {validObjective,evaluateObjective}=await import("../src/v4ExpansionObjectives.js");
 const {bindExpansionTrophy,createTrophySession}=await import("../src/v4ExpansionTrophy.js");
 const required=expansionDrafts(),stories=compileOptionalRegionalStories(expansionCatalog,required,validObjective);
 return {expansionCatalog,required,stories,validObjective,evaluateObjective,bindExpansionTrophy,createTrophySession};
};
test("12 optional stories add 36 authored investigations and separate named encounters, never collide with 480+60 required IDs", {skip:!integrated},async()=>{
 const {required,stories,expansionCatalog,validObjective}=await source();
 assert.equal(required.flatMap(d=>d.jobs).length,480);
 assert.equal(required.flatMap(d=>d.definition.gates).length,60);
 const regular=new Set(required.flatMap(d=>d.jobs.map(j=>j.id)));
 const trophies=new Set(required.flatMap(d=>d.definition.gates.map(g=>g.trophy)));
 assert.equal(stories.length,12);
 assert.equal(stories.flatMap(s=>s.jobs).length,36);
 const all=new Set();
 for(const [i,s] of stories.entries()){
  assert.equal(s.region,8+i);assert.equal(s.progression,"optional-only");
  assert.equal(s.intro.protected,true);assert.equal(s.intro.preserveResources,true);
  assert.equal(s.unlock.permitCost,0);
  assert.ok(expansionCatalog[i].species.includes(s.species));
  assert.equal(expansionCatalog[i].chapters.some(c=>c.trophy.species===s.species),false);
  for(const id of [s.id,s.introContractId,s.introClueId,s.actorId,s.huntId,...s.jobs.flatMap(j=>[j.id,...j.objective.requirements.filter(r=>r.kind==="evidence").map(r=>r.where.evidenceId)])]){
   assert.ok(id.includes(".optional."));assert.equal(all.has(id),false);assert.equal(regular.has(id),false);assert.equal(trophies.has(id),false);all.add(id);
  }
  assert.ok(s.jobs.every(j=>j.readiness==="draft"&&j.progression==="optional-only"&&validObjective(j.objective)));
 }
 assert.equal(trophies.has("brazil.river-devil"),true);
 assert.equal(stories.some(s=>s.huntId==="brazil.river-devil"),false);
});

test("optional controller requires all actual proof authorities, not a count or an unchecked caller",()=>{
 assert.equal(createOptionalRegionalStoryController({}),null);
});
async function fixture(){
 const state=fresh();
 state.freeHunt.story={7:{stage:3,trophies:[]}};
 assert.ok(collectCase(state.freeHunt,{regional:true,c:7,slot:0,survey:false,confirmed:true,gun:0},{distance:21,zones:["Heart"]},1700000000000));
 assert.equal(validStory(state.freeHunt),true);
 state.freeHunt.gear[9]=[0,0,0,0]; // fixture-only preowned compound for the optional prototype
 const {stories,evaluateObjective,bindExpansionTrophy,createTrophySession}=await source();
 const story=stories.find(s=>s.regionId==="louisiana"),spec=species.find(s=>s.name===story.species),identity="cf".repeat(16);
 const profile={id:story.huntId,region:story.region,site:story.huntSite,species:spec.name,bodyVersion:currentBodyVersion(spec),
  genes:genetics(spec,identity,0,true,{sex:"Male",months:80}),revision:"fixture-optional-v1",requiredClass:story.trophy.requiredClass,
  permittedModels:[9],reward:100,xp:20,hp:80,time:90};
 let ready=true,access=true,chapter=2;
 const runtime={region:story.region,storyId:story.id,protectedIntro:true,reviewed:true,optionalOnly:true,
  verifiedIntro:story.introContractId,verifiedTrophy:story.huntId,verifiedClues:story.jobs.map(j=>j.id),sites:[0,1,2,3,4,5],
  species:{[story.species]:spec.name},modelsByClass:{[profile.requiredClass]:[9]},trophyProfiles:{[story.huntId]:profile}};
 const introToken=new WeakSet(),clueToken=new WeakSet(),witnesses=new Set();
 const controller=createOptionalRegionalStoryController({stories,readState:()=>state,
  regionAccess:()=>({available:access,completedChapters:chapter}),reviewedRuntime:s=>ready&&s.id===story.id?runtime:null,
  consumeIntroWitness:(s,p)=>introToken.has(p)&&introToken.delete(p),
  validateIntroReceipt:(_state,s,p)=>p.revision==="fixture-protected-v1"&&p.actorSeed===identity,
  consumeClueWitness:(s,j,p)=>clueToken.has(p)&&clueToken.delete(p),evaluateObjective,
  validateContractEvent:(_state,j,e)=>witnesses.has(JSON.stringify(e)),
  bindTrophy:bindExpansionTrophy,createTrophySession,
  validateOptionalArchive:(_state,s,r)=>r.optionalLegendTrophy===s.huntId&&r.genes.seed===identity&&r.optionalEncounterVersion===profile.revision&&r.optionalRequiredClass===profile.requiredClass&&r.gun===9});
 function issueIntro(sessionId){
  const proof={kind:"protected-intro",sceneCompleted:true,storyId:story.id,regionId:story.regionId,region:story.region,site:story.introSite,
   species:story.species,actorId:story.actorId,evidenceId:story.introClueId,sessionId,actorSeed:identity,revision:"fixture-protected-v1"};
  introToken.add(proof);return proof;
 }
 function issueClue(job,sessionId){
  const events=job.objective.requirements.flatMap(r=>Array.from({length:r.count},(_,i)=>{
   const e={sessionId,region:story.region,kind:r.kind,site:r.where.site,species:r.where.species,animalId:(i+1).toString(16).padStart(32,"0")};
   if(r.where.sex)e.sex=r.where.sex;
   if(r.where.evidenceId)e.evidenceId=r.where.evidenceId;
   witnesses.add(JSON.stringify(e));return e;
  }));
  const proof={id:sessionId,region:story.region,events};clueToken.add(proof);return proof;
 }
 function persist(candidate){
  assert.ok(candidate);
  if(candidate.optionalArchive)state.freeHunt.harvests.push(candidate.optionalArchive);
  state.v4OptionalRegional=candidate.nextOptional;
 }
 return {state,story,spec,identity,profile,controller,issueIntro,issueClue,persist,
  ready:v=>{ready=v;},access:v=>{access=v;},chapter:v=>{chapter=v;}};
}

test("protected introduction never opens a hunt; exact distinct clue chain and actual shared trophy session produce only optional receipt", {skip:!integrated},async()=>{
 const f=await fixture(),{state,story,spec,identity,profile,controller}=f;
 const old=structuredClone(state),id=story.id;
 assert.equal(controller.beginHunt(id,"premature",9,species.indexOf(spec)),null);
 assert.equal(controller.canAffectNamedActor(story.actorId),false);
 f.access(false);assert.equal(controller.beginIntro(id,"locked"),null);f.access(true);
 f.ready(false);assert.equal(controller.beginIntro(id,"unreviewed"),null);f.ready(true);
 f.chapter(1);assert.equal(controller.beginIntro(id,"too-early"),null);f.chapter(2);
 const cancelled=controller.beginIntro(id,"intro-retry");assert.ok(cancelled.cancel());
 const intro=controller.beginIntro(id,"intro-real");assert.ok(intro.protected);
 assert.equal(controller.beginHunt(id,"during-intro",9,species.indexOf(spec)),null);
 const witness=f.issueIntro("intro-real");
 assert.equal(intro.finish({...witness}),null);
 assert.equal(intro.finish({...witness,actorSeed:"aa".repeat(16)}),null);
 const introCandidate=intro.finish(witness);assert.ok(introCandidate);assert.deepEqual(state,old);
 f.persist(introCandidate);assert.equal(controller.status(id).journal.phase,"revealed");
 assert.equal(controller.beginIntro(id,"repeat"),null);
 assert.equal(controller.beginHunt(id,"without-clues",9,species.indexOf(spec)),null);
 assert.equal(controller.beginClue(id,story.jobs[1].id,"skip"),null);
 for(const [i,j] of story.jobs.entries()){
  const sessionId="clue-"+i,clue=controller.beginClue(id,j.id,sessionId);assert.ok(clue?.protected);
  const proof=f.issueClue(j,sessionId);
  assert.equal(clue.finish({...proof}),null);
  f.persist(clue.finish(proof));
 }
 assert.equal(controller.status(id).journal.phase,"hunt-ready");
 assert.equal(controller.beginHunt(id,"wrong-gear",0,species.indexOf(spec)),null);
 const hunt=controller.beginHunt(id,"dedicated",9,species.indexOf(spec));assert.ok(hunt);
 assert.equal(hunt.canAffectActor("unrelated"),false);assert.equal(hunt.canAffectActor(story.actorId),true);
 const actor={optionalActorId:story.actorId,expansionTrophy:story.huntId,mode:"down",settled:true,
  genes:profile.genes,spec,bodyVersion:profile.bodyVersion,zones:["Heart"],impacts:[{zone:"Heart",path:[1],point:[1,2,3],direction:[0,0,-1],contact:[.1,.2,.3]}]};
 assert.equal(hunt.recover({...actor,optionalActorId:"fake"},{distance:42,site:story.huntSite,region:story.region,date:1234}),false);
 assert.equal(hunt.recover({...actor,genes:{...actor.genes,seed:"a".repeat(32)}},{distance:42,site:story.huntSite,region:story.region,date:1234}),false);
 assert.equal(hunt.recover(actor,{distance:42,site:story.huntSite,region:story.region,date:1234}),true);
 const done=hunt.finish();assert.ok(done);
 assert.equal(done.optionalArchive.optionalLegendTrophy,story.huntId);
 assert.equal(Object.hasOwn(done.optionalArchive,"expansionTrophy"),false);
 assert.equal(Object.hasOwn(done.optionalArchive,"legend"),false);
 f.persist(done);
 assert.equal(controller.status(id).journal.phase,"resolved");
 assert.equal(controller.beginHunt(id,"repeat-hunt",9,species.indexOf(spec)),null);
 assert.equal(state.next,old.next);assert.deepEqual(state.freeHunt.story,old.freeHunt.story);
 assert.equal(state.freeHunt.credits,old.freeHunt.credits);assert.equal(state.freeHunt.xp,old.freeHunt.xp);
 assert.equal(Object.hasOwn(state,"v4RequiredLegacy"),false);
 assert.equal(Object.hasOwn(state,"v4Expansion"),false);
 state.freeHunt.harvests[0].optionalLegendTrophy="fake";
 assert.equal(controller.inspect(state),null);
});

test("interrupted and stale optional attempts cannot forge or duplicate progress", {skip:!integrated},async()=>{
 const f=await fixture(),{state,story,controller}=f,id=story.id;
 const intro=controller.beginIntro(id,"intro-1");assert.ok(intro);
 const proof=f.issueIntro("intro-1");
 state.v4OptionalRegional={version:1,stories:{[id]:[]}};
 assert.equal(intro.finish(proof),null);
 assert.equal(intro.cancel(),true);
 delete state.v4OptionalRegional;
 const again=controller.beginIntro(id,"intro-2");assert.ok(again);
 f.persist(again.finish(f.issueIntro("intro-2")));
 const saved=structuredClone(state.v4OptionalRegional);
 const bad=structuredClone(state);bad.v4OptionalRegional.stories[id][0].proof.sceneCompleted=false;
 assert.equal(controller.inspect(bad),null);
 const other=structuredClone(state);other.v4OptionalRegional.stories[id].push({...other.v4OptionalRegional.stories[id][0]});
 assert.equal(controller.inspect(other),null);
 const nullLedger={...state,v4OptionalRegional:null};assert.equal(controller.inspect(nullLedger),null);
 assert.deepEqual(state.v4OptionalRegional,saved);
});
