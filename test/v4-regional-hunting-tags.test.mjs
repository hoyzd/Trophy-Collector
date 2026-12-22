import test from "node:test";
import assert from "node:assert/strict";
import {species,regions} from "../src/game.js";
import {habitat,calendar,express,retire,monthSeconds} from "../src/population.js";
import {fieldPhenotype} from "../src/v4Phenotype.js";
import {binocularProfile} from "../src/v4Binoculars.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {ohioTagAllowance,tagBalance} from "../src/v4HuntingTags.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
import {storeRegionalWound,validRegionalWound} from "../src/v4RegionalWound.js";
import {buildRegionalTagPolicyBook,regionalTagPolicyKey,regionalHuntingYear,regionalTagBalance,preflightRegionalTag,regionalTagInspection,preflightRegionalVolley,settleRegionalTag,prepareRegionalTagHold,verifyRegionalTagReport,validRegionalTagArchive} from "../planning/v4RegionalHuntingTags.js";
const key="12".repeat(16),spec=species.find(s=>s.name==="Whitetail"),elk=species.find(s=>s.name==="Elk");
const policy=(region,sp=spec,revision=1,active=true,allowance={trophy:1,antlerless:2,...(sp.name==="Whitetail"?{management:1}:{})})=>({id:regionalTagPolicyKey(region,sp.name,revision),region,species:sp.name,revision,minimumAgeMonths:12,active,allowance});
const contact={path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0],zone:"Body"};
function scenario(slot=6,sp=spec,tick=9,book=buildRegionalTagPolicyBook([policy(slot,sp)])){
 const account={harvests:[],credits:200,xp:100,trophyCredits:17},roster=slot===6?regions[6]:[sp],w=habitat(account,slot,roster,key);
 w.seconds=tick*monthSeconds;
 const field=slot>=8?expansionSiteForSlot(slot,0):null;
 const h={free:true,started:true,c:slot,species:roster,ohio:false,...(field?{expansionFree:true,expansionField:{id:field.id,site:0}}:{i:9})};
 function make(index=0,sex="Male",months=72){
  const record=w.regions[slot][sp.name][index];record.sex=sex;record.born=tick-months;
  const genes=express(w,sp,record,slot);
  const actor={record,spec:sp,genes,bodyVersion:currentBodyVersion(sp),target:true,mode:"down",settled:true,paid:false,impacts:[contact],zones:["Body"],
   root:{position:{x:0,z:-10},rotation:{y:0}},hp:0,maxHP:100,bleed:0,limp:0,lastDistance:40};
  const observation={identity:record.seed,species:sp.name,sex,ageYears:{low:Math.floor(months/12),high:Math.ceil(months/12)},seconds:2,live:true,tick};
  return {actor,observation};
 }
 const a=make(),args={account,h,...a,book,speciesTable:species,
  // This is an explicit test fixture bound to one actual h object, not an
  // assertion that production's required campaign has been completed.
  verifyFreeHunt:candidate=>candidate===h};
 const report=actor=>({id:species.indexOf(sp),c:slot,...(field?{site:0}:{}),genes:actor.genes,bodyVersion:actor.bodyVersion,
  impacts:actor.impacts,zones:actor.zones,reward:45,xp:12,distance:40,gun:0,date:1});
 return {account,w,h,args,make,report,book,slot,sp};
}
test("Ohio unchanged; exact regional local hunting year and explicit cervid-only policy, no default",()=>{
 assert.deepEqual(ohioTagAllowance,{trophy:2,management:4,antlerless:5});
 assert.equal(tagBalance([],7).year,0);assert.equal(tagBalance([],8).year,1);
 assert.equal(regionalHuntingYear(8,6),1);assert.equal(regionalHuntingYear(8,7),null);
 assert.equal(regionalHuntingYear(1,18),0);assert.equal(regionalHuntingYear(2,18),1);
 assert.equal(regionalHuntingYear(2,8),0);
 assert.equal(buildRegionalTagPolicyBook([policy(7)]),null);
 const bear=species.find(s=>s.name==="Black bear")??{name:"Black bear"};
 assert.equal(buildRegionalTagPolicyBook([policy(9,bear)]),null);
 assert.equal(buildRegionalTagPolicyBook([policy(6,elk,1,true,{trophy:1,management:1,antlerless:1})]),null);
 assert.equal(buildRegionalTagPolicyBook([policy(6),policy(6,spec,2)]),null);
 const c=scenario();assert.equal(preflightRegionalTag({...c.args,book:buildRegionalTagPolicyBook()}).status,"not-applicable");
});
test("actual existing reserve resident identity, mature sighting and completed-region launch witness required",()=>{
 const c=scenario();const x=preflightRegionalTag(c.args);
 assert.equal(x.status,"eligible");assert.equal(x.ticket.regionId,"reserve");assert.equal(x.ticket.site,null);
 assert.equal(x.ticket.kind,"trophy");assert.equal(x.ticket.identity,c.args.actor.record.seed);assert.equal(x.ticket.ageMonths,72);
 assert.deepEqual(regionalTagInspection(c.args),{status:"eligible",label:"Trophy buck tag",detail:"1 left",kind:"trophy",remaining:1});
 assert.equal(preflightRegionalTag({...c.args,verifyFreeHunt:()=>false}).status,"unavailable");
 assert.equal(preflightRegionalTag({...c.args,h:{...c.h,contract:{id:"fixture"}},verifyFreeHunt:()=>true}).status,"unavailable");
 assert.equal(preflightRegionalTag({...c.args,observation:{...c.args.observation,identity:key}}).status,"unconfirmed");
 assert.equal(preflightRegionalTag({...c.args,observation:{...c.args.observation,seconds:1}}).status,"unconfirmed");
 assert.equal(preflightRegionalTag({...c.args,observation:{...c.args.observation,live:false}}).status,"unconfirmed");
 assert.equal(preflightRegionalTag({...c.args,...c.make(1,"Male",4)}).status,"restricted");
 assert.equal(preflightRegionalTag({...c.args,...c.make(2,"Female",24)}).ticket.kind,"antlerless");
});
test("only repeated canonical Whitetail hard-rack notebook history yields management; no male shed shortcut",()=>{
 const c=scenario(6,spec,20),r=c.args.actor.record;
 r.studies=[{tick:8,stage:"Hard",age:[5,5],rack:[85,100]},{tick:20,stage:"Hard",age:[6,6],rack:[90,105]}];
 const x=preflightRegionalTag(c.args);assert.equal(x.ticket.kind,"management");assert.equal(x.ticket.managementEvidence.length,2);
 r.studies[1].rack=[90,112];assert.equal(preflightRegionalTag(c.args).ticket.kind,"trophy");
 r.studies[1].stage="Shed";assert.equal(preflightRegionalTag(c.args).ticket.kind,"trophy");
 const e=scenario(6,elk);assert.equal(regionalTagInspection(e.args).label,"Trophy tag");
});
test("pure atomic harvest receipt, existing wallets/roster untouched and duplicate/invalid archive rejected",()=>{
 const c=scenario(),p=preflightRegionalTag(c.args),before=JSON.stringify(c.account),a=c.args.actor;
 const plan=settleRegionalTag({...c.args,ticket:p.ticket,report:c.report(a)});
 assert.ok(plan);assert.equal(plan.priorHarvestCount,0);assert.equal(JSON.stringify(c.account),before);
 assert.ok(verifyRegionalTagReport(plan.report,c.book,species));assert.equal(plan.report.genes.seed,a.record.seed);
 assert.equal(settleRegionalTag({...c.args,ticket:p.ticket,report:{...c.report(a),genes:{...a.genes,sex:"Female"}}}),null);
 assert.equal(settleRegionalTag({...c.args,ticket:p.ticket,report:{...c.report(a),legend:"fixture"}}),null);
 assert.equal(verifyRegionalTagReport({...plan.report,regionalTag:{...plan.receipt,year:plan.receipt.year+1}},c.book,species),false);
 assert.ok(retire(c.w,6,spec,a.record.seed));c.account.harvests.push(plan.report);
 assert.equal(validRegionalTagArchive(c.account,c.book,species),true);
 assert.equal(regionalTagBalance(c.account,c.book,species,6,spec.name).remaining.trophy,0);
 assert.equal(preflightRegionalTag({...c.args,...c.make(1)}).status,"exhausted");
 assert.equal(settleRegionalTag({...c.args,ticket:p.ticket,report:c.report(a)}),null);
 c.account.harvests.push(structuredClone(plan.report));assert.equal(validRegionalTagArchive(c.account,c.book,species),false);
 c.account.harvests.pop();assert.equal(validRegionalTagArchive(JSON.parse(JSON.stringify(c.account)),c.book,species),true);
 assert.deepEqual([c.account.credits,c.account.xp,c.account.trophyCredits],[200,100,17]);
});
test("last regional ticket cannot be double-issued in a volley; policy revisions do not reset annual usage",()=>{
 const c=scenario(),b=c.make(1);
 assert.ok(preflightRegionalVolley(c.args,[{actor:c.args.actor,observation:c.args.observation},b]).error);
 const p=preflightRegionalTag(c.args),plan=settleRegionalTag({...c.args,ticket:p.ticket,report:c.report(c.args.actor)});
 assert.ok(retire(c.w,6,spec,c.args.actor.record.seed));c.account.harvests.push(plan.report);
 const newer=buildRegionalTagPolicyBook([policy(6,spec,1,false),policy(6,spec,2,true)]);
 assert.equal(regionalTagBalance(c.account,newer,species,6,spec.name).remaining.trophy,0);
 assert.equal(validRegionalTagArchive(c.account,newer,species),true);
 c.w.seconds=20*monthSeconds;assert.equal(regionalTagBalance(c.account,newer,species,6,spec.name).remaining.trophy,1);
});
test("exact expansion fatal wound hold consumes original year's tag and preserves untagged legacy saves",()=>{
 // This is a staged unregistered region fixture with real canonical species,
 // field geometry and wound validator. It does NOT establish a live region.
 const c=scenario(8,spec,7),a=c.args.actor,p=preflightRegionalTag(c.args);
 assert.equal(p.ticket.year,0);assert.equal(p.ticket.site,0);
 assert.ok(storeRegionalWound(a,{region:8,site:0,now:c.w.seconds,ageMonths:72,gun:0}));
 const fresh=prepareRegionalTagHold(c.args,p.ticket);assert.ok(fresh);assert.equal(a.record.regionalWound.regionalTag,undefined);
 // Current production canonical schema rejects the additive hold until wired.
 assert.equal(validRegionalWound(fresh,a.record,8,c.w.seconds,7),false);
 a.record.regionalWound=fresh;assert.equal(validRegionalTagArchive(c.account,c.book,species),true);
 assert.equal(regionalTagBalance(c.account,c.book,species,8,spec.name).remaining.trophy,0);
 c.w.seconds=8*monthSeconds;assert.equal(regionalTagBalance(c.account,c.book,species,8,spec.name).remaining.trophy,1);
 const plan=settleRegionalTag({...c.args,ticket:p.ticket,observation:null,report:c.report(a)});
 assert.ok(plan);assert.equal(plan.receipt.year,0);assert.equal(plan.receipt.issueTick,7);
 assert.ok(retire(c.w,8,spec,a.record.seed));c.account.harvests.push(plan.report);
 assert.equal(validRegionalTagArchive(c.account,c.book,species),true);
 assert.equal(regionalTagBalance(c.account,c.book,species,8,spec.name).remaining.trophy,1);
 assert.equal(validRegionalTagArchive({harvests:[{genes:{seed:key}}]},null,[]),true);
});

test("historical valid old quota survives a later lower policy without granting fresh tags",()=>{
 const initial=buildRegionalTagPolicyBook([policy(6,spec,1,true,{trophy:2,antlerless:2,management:1})]),c=scenario(6,spec,9,initial);
 for(let i=0;i<2;i++){
  const a=c.make(0),args={...c.args,...a},p=preflightRegionalTag(args);
  const plan=settleRegionalTag({...args,ticket:p.ticket,report:c.report(a.actor)});
  assert.ok(plan);assert.ok(retire(c.w,6,spec,a.actor.record.seed));c.account.harvests.push(plan.report);
 }
 const lower=buildRegionalTagPolicyBook([policy(6,spec,1,false,{trophy:2,antlerless:2,management:1}),policy(6,spec,2,true,{trophy:1,antlerless:2,management:1})]);
 assert.equal(validRegionalTagArchive(c.account,lower,species),true);
 assert.equal(regionalTagBalance(c.account,lower,species,6,spec.name).remaining.trophy,0);
 assert.equal(preflightRegionalTag({...c.args,...c.make(0),book:lower}).status,"exhausted");
});
test("legacy archive cannot be harvested again; nonfatal wound never reserves and stale preflight cannot settle",()=>{
 const c=scenario(),a=c.args.actor;
 c.account.harvests.push({genes:{seed:a.record.seed}});
 assert.equal(preflightRegionalTag(c.args).status,"restricted");assert.equal(validRegionalTagArchive(c.account,c.book,species),true);
 c.account.harvests.pop();
 const p=preflightRegionalTag(c.args);c.w.seconds+=monthSeconds;
 assert.equal(settleRegionalTag({...c.args,ticket:p.ticket,report:c.report(a)}),null);
 const e=scenario(8,spec,7),animal=e.args.actor,ticket=preflightRegionalTag(e.args).ticket;
 animal.hp=100;animal.bleed=1;animal.mode="wounded";animal.settled=false;
 assert.ok(storeRegionalWound(animal,{region:8,site:0,now:e.w.seconds,ageMonths:72,gun:0}));
 assert.equal(prepareRegionalTagHold(e.args,ticket),null);
 assert.equal(regionalTagBalance(e.account,e.book,species,8,spec.name).remaining.trophy,1);
});

test("canonical binocular age interval actually contains resident age; hidden, stale or forged field band fails closed",()=>{
 const c=scenario(),a=c.args.actor;
 const phenotype=fieldPhenotype(a.spec,a.genes,a.bodyVersion);
 const profile=binocularProfile(phenotype,{identified:true,distanceM:30,seconds:5,optics:1,visibility:1,visible:["age","sex"]});
 const observation={...profile,identity:a.record.seed,seconds:5,live:true,tick:calendar(c.w).tick};
 assert.equal(preflightRegionalTag({...c.args,observation}).status,"eligible");
 assert.equal(preflightRegionalTag({...c.args,observation:{...observation,ageYears:{low:100,high:120}}}).status,"unconfirmed");
 assert.equal(preflightRegionalTag({...c.args,observation:{...observation,sex:undefined}}).status,"unconfirmed");
 assert.equal(preflightRegionalTag({...c.args,verifyFreeHunt:()=>{throw Error("stale handle")}}).status,"unavailable");
 assert.equal(preflightRegionalTag({...c.args,actor:{...a,target:false}}).status,"unavailable");
});
