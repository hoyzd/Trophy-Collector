import test from "node:test";
import assert from "node:assert/strict";
import {species,regions} from "../src/game.js";
let legacy;
try{legacy=await import("../planning/v4LegacyCampaignData.js");}catch(err){if(err.code!=="ERR_MODULE_NOT_FOUND"||!String(err.message).includes("v4LegacyCampaignData.js"))throw err;}
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {draftRegionalCervidPolicies,simulateCervidTagPolicy} from "../planning/v4RegionalTagPolicyPlan.js";
import {habitat,calendar,express} from "../src/population.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {fieldPhenotype} from "../src/v4Phenotype.js";
import {binocularProfile} from "../src/v4Binoculars.js";
import {regionalAdultFloorAllows,buildRegionalTagPolicyBook,preflightRegionalTag,regionalTagInspection,preflightRegionalVolley} from "../planning/v4RegionalHuntingTags.js";
import {ohioTagAllowance} from "../src/v4HuntingTags.js";
const draft=()=>draftRegionalCervidPolicies([...legacy.legacyCampaignCatalog(),...expansionCatalog],species);
const stageTest=(name,fn)=>test(name,t=>{if(!legacy)return t.skip("Independent staged legacy catalog absent");return fn(t);});
stageTest("exact all-20 authored catalogs identify inactive cervid policies, pending species identity and untouched Ohio",()=>{
 const d=draft();assert.equal(d.regions.length,20);assert.equal(d.policies.length,14);
 assert.ok(d.policies.every(p=>p.active===false&&d.book.active(p.region,p.species)===null));
 assert.equal(d.regions.find(r=>r.region==="ohio").status,"existing-ohio-untouched");
 assert.deepEqual(ohioTagAllowance,{trophy:2,management:4,antlerless:5});
 assert.equal(d.regions.find(r=>r.region==="new-zealand").species.find(p=>p.species==="Red deer").status,"pending-exact-canonical-species");
 assert.equal(d.regions.find(r=>r.region==="himalayas").status,"not-applicable"); // musk deer not cervid, no antlerless shortcut
 assert.ok(!d.policies.some(p=>p.allowance.management)); // no actual regional inches notebook yet
 assert.equal(d.releaseAuthorized,false);
 const moose=d.policies.find(p=>p.species==="Moose");
 assert.deepEqual(moose.adultFloor,{Male:1,Female:1});
 assert.equal(moose.minimumAgeMonths,54);
 assert.equal(buildRegionalTagPolicyBook([{...moose,adultFloor:{Male:1,Female:-1}}]),null);
});
stageTest("low-density adult floor is a clear fictional optional harvest safeguard, not a hidden score or blanket tag grant",()=>{
 const p=draft().policies.find(p=>p.species==="Moose"),tick=100;
 const a={seed:"a",born:40,sex:"Female",health:1},b={seed:"b",born:30,sex:"Female",health:1},male={seed:"c",born:20,sex:"Male",health:1};
 assert.equal(regionalAdultFloorAllows(p,tick,a,[a,male]),false);
 assert.equal(regionalAdultFloorAllows(p,tick,a,[a,b,male]),true);
 assert.equal(regionalAdultFloorAllows(p,tick,a,[a,b,male],1),false);
 assert.equal(regionalAdultFloorAllows(p,tick,a,[a,{...b,regionalWound:{}},male]),false);
 assert.equal(regionalAdultFloorAllows(p,tick,male,[a,b,male]),false);
});
stageTest("actual reserve population simulation, canonical binocular age and annual progression, control versus optional full-tag stress",()=>{
 const p=draft().policies.filter(p=>p.region===6),before=regions.map(r=>r.slice());
 const args={slot:6,policies:p,roster:regions[6],canonicalRosters:regions,seeds:4,years:2};
 const maximum=simulateCervidTagPolicy({...args,mode:"maximum"}),control=simulateCervidTagPolicy({...args,mode:"control"});
 assert.equal(maximum.length,4);assert.equal(control.length,4);
 assert.deepEqual(maximum,simulateCervidTagPolicy({...args,mode:"maximum"})); // fixed seeds, exact simulation
 assert.ok(maximum.every(r=>r.years===8&&r.releaseAuthorized===false&&r.minimumAfter>0&&r.harvestedTrophy>0));
 assert.ok(control.every(r=>r.harvestedTrophy===0&&r.harvestedAntlerless===0));
 assert.equal(maximum.find(r=>r.species==="Moose").zeroBreedingFemaleAfter,0);
 assert.deepEqual(regions,before);
 assert.throws(()=>simulateCervidTagPolicy({...args,policies:[{...p[0],active:true}]}),/Invalid staged population/);
});
stageTest("actual candidate-region fixture simulates reused species without registering the region",()=>{
 const p=draft().policies.filter(p=>p.region===8),roster=p.map(p=>species.find(s=>s.name===p.species)),before=regions.length;
 const result=simulateCervidTagPolicy({slot:8,policies:p,roster,canonicalRosters:regions,seeds:4,years:2});
 assert.equal(result.length,2);assert.equal(regions.length,before);assert.ok(result.every(r=>r.years===8&&!r.reviewRequired&&r.releaseAuthorized===false));
});

stageTest("actual field cue explains sparse herd restriction; final remaining adult cannot be removed by a volley",()=>{
 const p=draft().policies.find(p=>p.region===6&&p.species==="Moose"),spec=species.find(s=>s.name==="Moose");
 const account={harvests:[]},w=habitat(account,6,regions[6],"bd".repeat(16)),tick=calendar(w).tick,group=w.regions[6].Moose;
 for(const r of group){r.sex="Male";r.born=tick-84;}
 const [a,b]=group;a.sex="Female";a.born=tick-96;
 const h={free:true,c:6,started:true,species:regions[6],ohio:false};
 // Scoped policy activation and verified-hunt callback are unit fixtures.
 const book=buildRegionalTagPolicyBook([{...p,active:true,allowance:{trophy:1,antlerless:2}}]);
 const args={account,h,book,speciesTable:species,verifyFreeHunt:other=>other===h};
 const actor=r=>{
  const genes=express(w,spec,r,6),bodyVersion=currentBodyVersion(spec),profile=binocularProfile(fieldPhenotype(spec,genes,bodyVersion),{identified:true,visible:["age","sex"],distanceM:30,seconds:5,optics:1,visibility:1});
  return {actor:{spec,record:r,genes,bodyVersion,target:true},observation:{...profile,identity:r.seed,seconds:5,tick,live:true}};
 };
 const one=actor(a);
 assert.equal(preflightRegionalTag({...args,...one}).status,"restricted");
 assert.equal(regionalTagInspection({...args,...one}).detail,"Herd recovery · Protect remaining adults");
 b.sex="Female";b.born=tick-96;
 const two=actor(b);
 assert.equal(preflightRegionalTag({...args,...one}).status,"eligible");
 assert.equal(preflightRegionalTag({...args,...two}).status,"eligible");
 assert.match(preflightRegionalVolley(args,[one,two]).error,/Protect remaining adults/);
 assert.equal(account.harvests.length,0);
});
