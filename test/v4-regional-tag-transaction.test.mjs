import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {habitat,calendar,express} from "../src/population.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
import {fieldPhenotype} from "../src/v4Phenotype.js";
import {binocularProfile} from "../src/v4Binoculars.js";
import {buildRegionalTagPolicyBook,regionalTagPolicyKey,preflightRegionalTag,regionalTagBalance,validRegionalTagArchive,verifyRegionalTagReport} from "../planning/v4RegionalHuntingTags.js";
import {commitRegionalTaggedRecovery} from "../planning/v4RegionalTagTransaction.js";
const spec=species.find(s=>s.name==="Mule"),contact=()=>({zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]});
function fixture(){
 const state=fresh(),a=state.freeHunt,w=habitat(a,8,[spec],"ef".repeat(16),true,true),r=w.regions[8][spec.name][0],tick=calendar(w).tick;
 r.sex="Male";r.born=tick-72;
 const field=expansionSiteForSlot(8,0),h={free:true,expansionFree:true,c:8,gun:0,kit:[],species:[spec],expansionField:{id:field.id,site:0},started:true};
 const actor={spec,record:r,genes:express(w,spec,r,8),bodyVersion:currentBodyVersion(spec),mode:"down",settled:true,target:true,zones:["Lungs"],impacts:[contact()]};
 const phenotype=fieldPhenotype(spec,actor.genes,actor.bodyVersion),profile=binocularProfile(phenotype,{identified:true,visible:["age","sex"],distanceM:30,seconds:5,optics:1,visibility:1});
 const observation={...profile,identity:r.seed,tick,seconds:5,live:true};
 const book=buildRegionalTagPolicyBook([{id:regionalTagPolicyKey(8,spec.name,1),region:8,species:spec.name,revision:1,minimumAgeMonths:18,allowance:{trophy:1,antlerless:2},active:true}]);
 // Scoped test-only completed handle. Actual verifier must be canonical
 // controller ownership + verified campaign completion when integrated.
 const args={account:a,h,actor,observation,book,speciesTable:species,verifyFreeHunt:other=>other===h};
 const tag=preflightRegionalTag(args);assert.equal(tag.status,"eligible");args.ticket=tag.ticket;
 return {state,a,w,r,h,actor,args,group:w.regions[8][spec.name],book};
}
test("actual atomic path denies absent canonical registry and campaign bypass; no new policy activated",()=>{
 const f=fixture(),before=JSON.stringify(f.state);let calls=0;
 assert.equal(regions.length,8);
 assert.equal(commitRegionalTaggedRecovery(f.args,82,()=>{calls++;return true;}),null);
 assert.equal(calls,0);assert.equal(JSON.stringify(f.state),before);
 regions.push([spec]);try{
  assert.equal(commitRegionalTaggedRecovery({...f.args,h:{...f.h,expansionFree:false},verifyFreeHunt:()=>true},82,()=>true),null);
  assert.equal(commitRegionalTaggedRecovery({...f.args,ticket:{...f.args.ticket,year:99}},82,()=>true),null);
  assert.equal(commitRegionalTaggedRecovery({...f.args,verifyFreeHunt:()=>false},82,()=>true),null);
  assert.equal(JSON.stringify(f.state),before);
 }finally{regions.pop();}
});
test("actual canonical recovery persists tag atomically with reward, lineage, retirement; fail and throw rollback then retry once",()=>{
 const f=fixture(),before=JSON.stringify(f.state),members=f.group.slice(),rootSnapshot=()=>JSON.stringify(Object.fromEntries(Object.entries(f.state).filter(([k])=>k!=="freeHunt"))),rootBefore=rootSnapshot();
 regions.push([spec]);try{
  let calls=0;
  const rejected=commitRegionalTaggedRecovery(f.args,82,report=>{
   calls++;assert.equal(f.a.harvests.at(-1),report);assert.equal(report.regionalTag.identity,f.r.seed);
   assert.equal(validRegionalTagArchive(f.a,f.book,species),true);
   assert.equal(f.group.includes(f.r),false);assert.ok(f.a.credits>0);assert.ok(f.a.xp>0);return false;
  });
  assert.equal(rejected,null);assert.equal(calls,1);assert.equal(JSON.stringify(f.state),before);
  assert.deepEqual(f.group,members);assert.equal(f.actor.paid,undefined);
  assert.equal(commitRegionalTaggedRecovery(f.args,82,()=>{calls++;throw Error("save unavailable");}),null);
  assert.equal(JSON.stringify(f.state),before);assert.equal(f.actor.paid,undefined);assert.equal(f.group[0],f.r);
  const report=commitRegionalTaggedRecovery(f.args,82,r=>{
   calls++;assert.equal(f.a.harvests[0],r);assert.equal(verifyRegionalTagReport(r,f.book,species),true);return true;
  });
  assert.ok(report);assert.equal(calls,3);assert.equal(f.a.harvests[0],report);assert.equal(f.actor.paid,true);
  assert.equal(report.regionalTag.identity,f.r.seed);assert.equal(report.regionalTag.site,0);
  assert.equal(f.group.includes(f.r),false);assert.equal(f.a.credits,report.reward);assert.equal(f.a.xp,report.xp);assert.equal(rootSnapshot(),rootBefore);
  assert.equal(regionalTagBalance(f.a,f.book,species,8,spec.name).remaining.trophy,0);
  assert.equal(commitRegionalTaggedRecovery(f.args,82,()=>true),null);assert.equal(f.a.harvests.length,1);
  // Existing save format and independent additive validator together. The
  // current production restore itself has not enrolled the staged validator.
  const restored=restore(JSON.stringify(f.state));
  assert.deepEqual(restored.freeHunt.harvests,[report]);assert.equal(validRegionalTagArchive(restored.freeHunt,f.book,species),true);
  const malformed=structuredClone(restored.freeHunt);malformed.harvests[0].regionalTag.identity="ab".repeat(16);
  assert.equal(validRegionalTagArchive(malformed,f.book,species),false);
 }finally{regions.pop();}
});
