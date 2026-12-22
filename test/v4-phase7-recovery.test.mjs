import test from "node:test";
import assert from "node:assert/strict";
import {fresh,regions,species} from "../src/game.js";
import {habitat,express} from "../src/population.js";
import {deployVerified,harvest,harvestExpansionVerified} from "../src/free.js";
import {createFieldRecovery} from "../src/v4FieldRecovery.js";
import {createTrophySession} from "../src/v4ExpansionTrophy.js";
import {expansionHuntField,expansionFreeField} from "../src/v4ExpansionHuntField.js";
import {expansionSurveyMenu,expansionAtlasRows} from "../src/v4ExpansionSurveyMenu.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {expansionDraft} from "../src/v4ExpansionDrafts.js";
import {registeredExpansionRosters,canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {genetics} from "../src/genetics.js";
import {createExpansionSessionBook,evaluateObjective} from "../src/v4ExpansionObjectives.js";

const contact=()=>({zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]});
test("recovery requires exact settled visible actor and can retry persistence without duplicate payout",()=>{
 const r=createFieldRecovery(),a={mode:"down",settled:false,impacts:[contact()]};
 assert.ok(r.mark(a,{distance:82,hour:7}));
 assert.equal(r.claim({...a,settled:true},true),null);
 assert.equal(r.claim(a,true),null);a.settled=true;
 assert.equal(r.claim(a,false),null);
 assert.equal(r.claim(a,true).distance,82);
 assert.equal(r.claim(a,true),null);
 assert.equal(r.resolve(a,false),true);
 assert.equal(r.claim(a,true).distance,82);
 assert.equal(r.resolve(a,true),true);
 assert.equal(r.claim(a,true),null);assert.equal(r.outstanding().length,0);
});
test("verified expansion deployment rolls back equipment on failed profile save",()=>{
 const a=fresh().freeHunt,h={free:true,c:8,gun:0,kit:[]};
 assert.equal(deployVerified(a,h,()=>false),false);assert.equal(h.started,undefined);
 assert.equal(deployVerified(a,h,()=>true),true);assert.equal(h.started,true);
 assert.equal(deployVerified(a,h,()=>true),false);
});
test("atomic expansion harvest uses exact resident and report and does not expose an unfinished roster",()=>{
 const state=fresh(),a=state.freeHunt,spec=species.find(s=>s.name==="Mule");
 const w=habitat(a,8,[spec],"a".repeat(32),true,true),group=w.regions[8][spec.name],member=group[0];
 const h={free:true,c:8,gun:0,kit:[],species:[spec],expansionField:{id:"colorado",site:0},started:true};
 const actor={spec,record:member,mode:"down",settled:true,genes:express(w,spec,member,8),bodyVersion:"mule-1",zones:["Lungs"],impacts:[contact()]};
 const before=group.slice(),credits=a.credits,xp=a.xp;
 assert.equal(harvest(a,h,actor,82),undefined);
 assert.equal(harvestExpansionVerified(a,h,actor,82,()=>true),null);assert.deepEqual(group,before);
 // Scoped test-only registry fixture; no production region registration or
 // gameplay approval is manufactured.
 assert.equal(regions.length,8);regions.push([spec]);
 try{
  assert.equal(harvestExpansionVerified(a,h,{...actor,record:{...member}},82,()=>true),null);
  assert.equal(harvestExpansionVerified(a,h,{...actor,settled:false},82,()=>true),null);
  assert.equal(harvestExpansionVerified(a,h,actor,82,()=>false),null);
  assert.equal(a.credits,credits);assert.equal(a.xp,xp);assert.equal(a.harvests.length,0);
  assert.deepEqual(group,before);assert.equal(group[0],member);assert.equal(actor.paid,undefined);
  const report=harvestExpansionVerified(a,h,actor,82,()=>true);
  assert.ok(report);assert.equal(report.c,8);assert.equal(report.site,0);assert.equal(report.genes.seed,member.seed);
  assert.equal(a.harvests[0],report);assert.equal(group.includes(member),false);assert.equal(actor.paid,true);
  actor.impacts[0].point[0]=99;assert.equal(report.impacts[0].point[0],0);
  assert.equal(harvestExpansionVerified(a,h,actor,82,()=>true),null);
 }finally{regions.pop();}
});
test("named trophy session binds actual profile, site and captured settled contact",()=>{
 const spec=species.find(s=>s.name==="Mule"),id=expansionDraft(8).definition.gates[0].trophy;
 const profile={id,region:8,site:0,species:spec.name,revision:"fixture-v1",requiredClass:"rifle",bodyVersion:"mule-1",genes:genetics(spec,"cd".repeat(16)),models:[0],reward:400,xp:80};
 const h={free:true,c:8,gun:0,expansionField:{id:"colorado",site:0},expansionTrophy:profile};
 const session=createTrophySession(profile,0,species.indexOf(spec));
 const launch={contract:{id,region:8,site:0,survey:false,readiness:"reviewed",objective:{protect:[],requirements:[{kind:"harvest",count:1,distinctBy:"animalId",where:{site:0,species:spec.name}}]}},trophy:profile,field:h.expansionField,equipped:0,session};
 const field=expansionHuntField(h,launch);assert.ok(field);
 const actor={mode:"down",settled:true,expansionTrophy:id,genes:profile.genes,spec,bodyVersion:"mule-1",zones:["Lungs"],impacts:[contact()]};
 assert.equal(field.recoverTrophy({...actor,expansionTrophy:"wrong"},{distance:70,date:120}),false);
 assert.equal(field.recoverTrophy({...actor,settled:false},{distance:70,date:120}),false);
 assert.equal(field.recoverTrophy(actor,{distance:70,date:120}),true);
 assert.equal(field.finish().complete,true);assert.equal(field.finish(),null);
 assert.equal(session.completedResult().report.genes.seed,profile.genes.seed);
 assert.equal(session.completedResult().report.encounterVersion,profile.revision);assert.equal(session.completedResult().report.requiredClass,profile.requiredClass);
});
test("only a fully reviewed contiguous expansion registry may append canonical rosters",()=>{
 const d=expansionDraft(8),catalog=expansionCatalog[0],all=catalog.species.map(label=>({name:canonicalExpansionSpecies(label)})),traits=Object.fromEntries(all.map(s=>[s.name,[1,1]]));
 assert.deepEqual(registeredExpansionRosters(new Map(),all,traits),[]);
 const ev={buildId:"unit-review",testRef:"unit-fixture",passed:true};
 const regionEvidence=Object.fromEntries(["save-compatibility","touch-layout","offline-reload","all-route-locks","starter-gear-path","unseeded-campaign","site-navigation","wildlife-persistence","genetics-scoring","animation-review","harvest-replay","population-performance"].map(k=>[k,ev]));
 const verifiedContracts=d.jobs.map(j=>j.id),verifiedTrophies=d.definition.gates.map(g=>g.trophy);
 const runtime={region:8,regionId:"colorado",buildId:ev.buildId,sites:[0,1,2,3,4,5],
  species:Object.fromEntries(catalog.species.map(label=>[label,canonicalExpansionSpecies(label)])),
  speciesEvidence:Object.fromEntries(all.map(s=>[s.name,ev])),verifiedContracts,verifiedTrophies,regionEvidence,
  contractEvidence:Object.fromEntries(verifiedContracts.map(id=>[id,ev])),trophyEvidence:Object.fromEntries(verifiedTrophies.map(id=>[id,ev]))};
 assert.equal(registeredExpansionRosters(new Map([[8,{...runtime,verifiedContracts:verifiedContracts.slice(1)}]]),all,traits).length,0);
 assert.equal(registeredExpansionRosters(new Map([[8,{...runtime,speciesEvidence:{}}]]),all,traits).length,0);
 assert.deepEqual(registeredExpansionRosters(new Map([[8,runtime]]),all,traits),[all]);
 assert.equal(regions.length,8);
});

test("post-campaign free field has no campaign progression or unrevealed board names",()=>{
 const h={free:true,expansionFree:true,c:8,expansionField:{id:"colorado",site:0},gun:0};
 assert.equal(expansionFreeField(h,null),null);
 assert.equal(expansionFreeField(h,{free:true,region:8,site:1,equipped:0}),null);
 const f=expansionFreeField(h,{free:true,region:8,site:0,equipped:0});assert.ok(f);
 assert.equal(f.progress(),null);assert.deepEqual(f.requirements,[]);
 const a=fresh().freeHunt,rifles=["Fixture game equipment"];
 const locked={status:()=>({available:false})};
 assert.deepEqual(expansionAtlasRows(locked),[]);assert.equal(expansionSurveyMenu(locked,8,a,rifles),"");
 const status={available:true,complete:true,contracts:40,trophies:5,mission:null};
 // Unit view fixture does not imply actual campaign completion.
 const reviewed={status:slot=>slot===8?status:{available:false}};
 const html=expansionSurveyMenu(reviewed,8,a,rifles);
 assert.ok(html.includes("atlasExpansionFree"));assert.ok(html.includes("expansionFreeSite"));
 assert.equal((html.match(/Unrevealed trophy/g)||[]).length,5);
 for(const chapter of expansionCatalog[0].chapters)assert.ok(!html.includes(chapter.trophy.name));
});
