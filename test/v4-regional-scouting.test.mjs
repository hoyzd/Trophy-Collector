import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species,regions} from "../src/game.js";
import {habitat,express,calendar,advance,monthSeconds} from "../src/population.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {ohioTagAllowance} from "../src/v4HuntingTags.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
import {buildRegionalTagPolicyBook,regionalTagPolicyKey} from "../planning/v4RegionalHuntingTags.js";
import {captureRegionalObservation,commitRegionalObservation,createRegionalScoutingSession} from "../planning/v4RegionalScouting.js";
function fixture(slot=6,name="Whitetail",months=72){
 const state=fresh(),account=state.freeHunt,spec=species.find(s=>s.name===name),roster=slot<8?regions[slot]:[spec],w=habitat(account,slot,roster,"ac".repeat(16),false,true),tick=calendar(w).tick;
 const field=slot>=8?expansionSiteForSlot(slot,0):null;
 const h={free:true,started:true,c:slot,ohio:slot===7,species:roster,...(field?{expansionFree:true,expansionField:{id:field.id,site:0}}:{})};
 function make(index=0,sex="Male",age=months){
  const record=w.regions[slot][spec.name][index];record.sex=sex;record.born=calendar(w).tick-age;
  return {spec,record,genes:express(w,spec,record,slot),bodyVersion:currentBodyVersion(spec),target:true,mode:"watch"};
 }
 const actor=make(),view={distanceM:30,power:12,advanced:true,broadside:1,sky:{hour:12,weather:"Clear"},rangefinder:true};
 const args={account,h,actor,speciesTable:species,verifyFreeHunt:other=>other===h,view,seconds:5,live:true};
 return {state,account,w,actor,h,args,spec,roster,make};
}
test("real visible fieldReadout produces age band and exact confirmed identity/sex only; hidden/stale scans cannot write",()=>{
 const f=fixture(),r=captureRegionalObservation(f.args);
 assert.equal(r.status,"observed");assert.equal(r.observation.identity,f.actor.record.seed);assert.equal(r.observation.sex,"Male");
 assert.ok(r.observation.ageYears.low<=f.actor.genes.age&&r.observation.ageYears.high>=f.actor.genes.age);
 assert.equal(r.estimate.stage,"None");assert.equal(r.estimate.rack,undefined); // non-Ohio true measured inches absent
 assert.equal(r.observation.score,undefined);assert.equal(r.observation.dna,undefined);assert.equal(r.observation.age,undefined);
 assert.ok(r.description.includes("Age "));assert.equal(r.display.identity,f.actor.record.seed.slice(0,8));
 assert.equal(captureRegionalObservation({...f.args,live:false}).status,"unconfirmed");
 assert.equal(captureRegionalObservation({...f.args,seconds:.5}).status,"unconfirmed");
 assert.equal(captureRegionalObservation({...f.args,view:{...f.args.view,distanceM:800,power:2}}).status,"unconfirmed");
 assert.equal(captureRegionalObservation({...f.args,actor:{...f.actor,record:{...f.actor.record}}}).status,"unavailable");
 assert.equal(captureRegionalObservation({...f.args,h:{...f.h,contract:{}},verifyFreeHunt:()=>true}).status,"unavailable");
 const protectedView=captureRegionalObservation({...f.args,actor:{...f.actor,target:false}});
 assert.equal(protectedView.status,"observed"); // visible protected wildlife can be studied, not tagged
 const ohio=fixture(7);assert.equal(captureRegionalObservation(ohio.args).status,"unavailable");
 assert.deepEqual(ohioTagAllowance,{trophy:2,management:4,antlerless:5});
});
test("actual shared study/sighting persistence once, no wallet gain, rollback then retry and save restore",()=>{
 const f=fixture(),r=f.actor.record,before=JSON.stringify(f.state),root=()=>[f.account.credits,f.account.xp,f.account.harvests.length];let writes=0;
 const failed=commitRegionalObservation(f.args,()=>{writes++;return false;});
 assert.equal(failed.changed,false);assert.equal(JSON.stringify(f.state),before);
 assert.equal(commitRegionalObservation(f.args,()=>{writes++;throw Error("save unavailable");}).changed,false);assert.equal(JSON.stringify(f.state),before);
 const ok=commitRegionalObservation(f.args,()=>{writes++;return true;});
 assert.equal(ok.changed,true);assert.equal(ok.studied,true);assert.equal(ok.sighted,true);assert.equal(writes,3);
 assert.equal(r.studies.length,1);assert.equal(r.sightings.length,1);assert.equal(r.studies[0].tick,calendar(f.w).tick);
 assert.equal(r.studies[0].stage,"None");assert.equal(r.studies[0].rack,undefined);assert.equal(r.sightings[0].description,ok.description);
 assert.equal(commitRegionalObservation(f.args,()=>{writes++;return true;}).changed,false);assert.equal(writes,3);
 const saved=JSON.stringify(f.state);
 const loaded=restore(saved),rr=loaded.freeHunt.wildlife.regions[6][f.spec.name].find(x=>x.seed===r.seed);
 assert.deepEqual(rr.studies,r.studies);assert.deepEqual(rr.sightings,r.sightings);assert.deepEqual(root(),[0,0,0]);
 // Next biological month: old expressed actor cannot become a fresh study.
 advance(f.w,monthSeconds,f.roster);
 assert.equal(captureRegionalObservation(f.args).status,"unavailable");
 f.actor.genes=express(f.w,f.spec,r,6);
 const priorStudies=r.studies,priorSightings=r.sightings,priorRecord=JSON.stringify(r);
 const failedNext=commitRegionalObservation(f.args,()=>false);
 assert.equal(failedNext.changed,false);assert.equal(r.studies,priorStudies);assert.equal(r.sightings,priorSightings);assert.equal(JSON.stringify(r),priorRecord);
 const next=commitRegionalObservation(f.args,()=>{writes++;return true;});
 assert.equal(next.status,"observed");assert.equal(next.changed,true);assert.equal(r.sightings.length,2);
 assert.ok(r.studies.length<=2);assert.deepEqual(root(),[0,0,0]);
});
test("pin and loss preserve last observed fields but never refresh stale tag eligibility",()=>{
 const f=fixture(),p={id:regionalTagPolicyKey(6,"Whitetail",1),region:6,species:"Whitetail",revision:1,minimumAgeMonths:12,allowance:{trophy:1,antlerless:2},active:true},book=buildRegionalTagPolicyBook([p]),memory=createRegionalScoutingSession(8),args={...f.args,book};
 // This is a scoped test-only policy/completed handle; no live activation.
 const live=memory.scan(args,10);
 assert.equal(live.live,true);assert.equal(live.cue.status,"eligible");assert.equal(live.cue.detail,"1 left");
 assert.equal(memory.pin(11),true);
 const other=f.make(1,"Female",72);
 const pinned=memory.scan({...args,actor:other},12);
 assert.equal(pinned.status,"last-seen");assert.equal(pinned.identity,f.actor.record.seed);assert.equal(pinned.live,false);assert.equal(pinned.cue.detail,"Re-identify to confirm");
 assert.equal(pinned.observation,undefined);
 memory.unpin(13);
 const second=memory.scan({...args,actor:other},14);
 assert.equal(second.live,true);assert.equal(second.cue.kind,"antlerless");assert.equal(second.cue.detail,"2 left");
 assert.equal(memory.lost(15).cue.status,"last-seen");assert.equal(memory.lost(23),null);
 assert.equal(memory.scan({...args,actor:{...f.actor,target:false}},24).cue.status,"unavailable");
});
test("older non-deer age outside shared bounded study becomes genuine sighting only, no fake hard rack or trimmed age",()=>{
 const f=fixture(0,"Zebra",72);
 const normal=commitRegionalObservation(f.args,()=>true);
 assert.equal(normal.status,"observed");assert.equal(normal.estimate.stage,"None");assert.equal(f.actor.record.studies[0].rack,undefined);
 const elephant=fixture(2,"Elephant",50*12);
 // Existing visitor age schema is species-specific; older age estimate can
 // exceed the shared study bound even if actual individual is valid.
 const actual=commitRegionalObservation(elephant.args,()=>true);
 assert.equal(actual.status,"observed");assert.equal(actual.studyEligible,false);assert.equal(actual.studied,false);assert.equal(actual.sighted,true);
 assert.ok(actual.observation.ageYears.high>40);assert.equal(elephant.actor.record.studies,undefined);assert.equal(elephant.actor.record.sightings.length,1);
});
test("new-region fixture checks exact current site and local calendar, never treats no site as a launch",()=>{
 const f=fixture(8,"Mule"),site=f.h.expansionField;
 assert.equal(captureRegionalObservation({...f.args,h:{...f.h,expansionFree:false},verifyFreeHunt:()=>true}).status,"unavailable");
 const h={...f.h,expansionFree:true},args={...f.args,h,verifyFreeHunt:other=>other===h};
 const r=captureRegionalObservation(args);assert.equal(r.status,"observed");assert.equal(r.local.month,calendar(f.w).month);
 assert.equal(captureRegionalObservation({...args,h:{...h,expansionField:{...site,id:"wrong"}},verifyFreeHunt:()=>true}).status,"unavailable");
});
