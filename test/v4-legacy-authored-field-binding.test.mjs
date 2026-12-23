import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {fresh,restore,regions,species} from "../src/game.js";
import {legacyExistingDraft,legacyCampaignCatalog,legacySlots} from "../planning/v4LegacyCampaignData.js";
import {legacyAuthoredSiteCandidate,legacyAuthoredSiteIdentity} from "../src/v4LegacyAuthoredSites.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {reserveLandmarkScene} from "../src/v4ReserveLandmarks.js";
import {validLegacyAuthoredView,createLegacyAuthoredField} from "../src/v4LegacySiteField.js";
import {prepareRegionalRequiredSurvey,prepareRegionalRequiredHarvest,legacyHarvestField} from "../src/v4LegacySurveyField.js";
import {habitat,express,calendar,pendingRegionalRecovery} from "../src/population.js";
import {storeRegionalWound} from "../src/v4RegionalWound.js";
import {deployVerified,harvestLegacyVerified} from "../src/free.js";
import {historicalWoundModelPlan} from "../src/wildlife.js";
import {createLegacyFieldProofSession,createLegacyContractEventValidator} from "../planning/v4LegacyFieldProof.js";
import {evaluateObjective} from "../src/v4Objectives.js";
function clearSightline(w,o,t){const start=new T.Vector3(o.x,o.y,o.z),delta=new T.Vector3(t.x,t.y,t.z).sub(start);const d=delta.length();return d>0&&!w.blocked(new T.Raycaster(start,delta.normalize()),Math.max(0,d-.03));}
// Same canonical terrain/cover functions as the independent source unit
// fixture; actual World/WebGL is covered by browser scene and field tests.
function geometry(){const c=6,habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),water:(x,z)=>(x/24)**2+((z+24)/7)**2<=1,obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});}
function candidateFixture(){
 const scene=new T.Scene(),base=geometry(),label="Fallen timber",candidate=legacyAuthoredSiteCandidate(6,0,label);
 const layer=reserveLandmarkScene(scene,base,0,label,{clearSightline});assert.ok(layer?.sightlineChecked);
 const view={routeKind:"legacy-authored",reviewed:true,region:6,site:0,label,mission:0,viewpointId:candidate.viewpointId,siteRevision:candidate.revision,
  revision:"fixture-view",poseRevision:"fixture-pose",cover:null,half:base.habitat.half,far:base.habitat.far,pose:{...layer.pose,checkedSightline:true}};
 layer.dispose();return view;
}
test("exact composed physical legacy scene reproduces fixed reviewed pose and true site without by-index substitution",()=>{
 const view=candidateFixture(),scene=new T.Scene(),base=geometry(),before=JSON.stringify(base.obstacles);
 assert.ok(validLegacyAuthoredView(view,6,0,"Fallen timber",null));
 for(const wrong of [{reviewed:false},{label:"Hairpin cut"},{viewpointId:"reserve.timber-edge"},{mission:1},{siteRevision:"wrong"}])assert.equal(createLegacyAuthoredField(scene,base,{...view,...wrong},null),null);
 const moved={...view,pose:{...view.pose,x:view.pose.x+.7}};assert.equal(createLegacyAuthoredField(scene,base,moved,null),null);
 const actual=createLegacyAuthoredField(scene,base,view,null);assert.ok(actual);
 assert.equal(actual.world.habitat.site,0);assert.ok(actual.world.obstacles.length>=base.obstacles.length);assert.equal(JSON.stringify(base.obstacles),before);
 actual.dispose();assert.equal(base.habitat.site,undefined);
});
test("all 42 canonical authored labels bind distinct candidates; staged surveys never invent missing roster or scene review",()=>{
 for(const c of legacyCampaignCatalog().filter(r=>r.id!=="ohio"))for(const [site,label] of c.sites.entries()){
  const identity=legacyAuthoredSiteIdentity(legacySlots[c.id],site),candidate=legacyAuthoredSiteCandidate(legacySlots[c.id],site,label);
  assert.ok(candidate);assert.equal(identity,candidate);assert.equal(identity.label,label);
 }
 assert.equal(legacyAuthoredSiteIdentity(7,0),null);assert.equal(legacyAuthoredSiteIdentity(6,6),null);
 const state=fresh(),job={...legacyExistingDraft(6).jobs[0],readiness:"reviewed"},view=candidateFixture();
 const setup=prepareRegionalRequiredSurvey(state,job,view,0,[],regions[6],"Fallen timber");assert.ok(setup);
 assert.equal(setup.hunt.c,6);assert.equal(setup.readSite(),0);
 assert.equal(prepareRegionalRequiredSurvey(state,job,{...view,reviewed:false},0,[],regions[6],"Fallen timber"),null);
 assert.equal(prepareRegionalRequiredSurvey(state,job,view,0,[],regions[6].filter(a=>a.name!=="Whitetail"),"Fallen timber"),null);
 assert.equal(state.v4RequiredLegacy,undefined);
});


test("staged authored harvest requires exact route identity and controller-owned hunt; saved wound never migrates to generic viewpoint",()=>{
 const state=fresh(),a=state.freeHunt,job={...legacyExistingDraft(6).jobs.find(j=>j.id==="reserve.stand-return"),readiness:"reviewed"},view=candidateFixture();
 const roster=regions[6].filter(s=>s.name==="Whitetail"),spec=roster[0],w=habitat(a,6,regions[6],"6".repeat(32)),resident=w.regions[6].Whitetail[0];
 const setup=prepareRegionalRequiredHarvest(state,job,view,0,[],roster,"Fallen timber");assert.ok(setup);
 assert.equal(prepareRegionalRequiredHarvest(state,job,{...view,siteRevision:"wrong"},0,[],roster,"Fallen timber"),null);
 assert.equal(prepareRegionalRequiredHarvest(state,{...job,readiness:"draft"},view,0,[],roster,"Fallen timber"),null);
 assert.equal(prepareRegionalRequiredHarvest(state,job,view,9,[],roster,"Fallen timber"),null);
 assert.equal(prepareRegionalRequiredHarvest(state,job,view,0,[],roster,"Hairpin cut"),null);
 const session=createLegacyFieldProofSession({state,job,id:"private-reserve-required",species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
 const h=setup.hunt,handle={hunt:h,job,view,gun:0,session};const field=legacyHarvestField(h,handle);assert.ok(field);
 assert.equal(field.target(spec),true);assert.equal(field.target(regions[6].find(s=>s.name==="Mule")),false);
 assert.equal(legacyHarvestField({...h},handle),null);assert.equal(legacyHarvestField(h,{...handle,view:{...view,revision:"wrong"}}),null);
 assert.ok(deployVerified(a,h,()=>true));
 const actor={spec,record:resident,genes:express(w,spec,resident,6),mode:"down",settled:true,bodyVersion:"buck-1",hp:0,maxHP:78,bleed:0,limp:0,lastDistance:40.2,root:new T.Object3D(),zones:["Lungs"],impacts:[{zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]}]};
 actor.root.position.set(0,0,-40);
 const facts={region:6,site:0,now:w.seconds,ageMonths:calendar(w).tick-resident.born,gun:0,hour:7,weather:"Clear",originJob:h.requiredLegacyJob,siteRevision:view.siteRevision,viewpointId:view.viewpointId};
 assert.equal(storeRegionalWound(actor,{...facts,viewpointId:"reserve.timber-edge"}),false);
 assert.ok(storeRegionalWound(actor,facts));
 const old=JSON.stringify(state);assert.ok(restore(old));
 const changed=JSON.parse(old);changed.freeHunt.wildlife.regions[6].Whitetail[0].regionalWound.siteRevision="obsolete";assert.throws(()=>restore(JSON.stringify(changed)),/Invalid save/);
 assert.equal(pendingRegionalRecovery(w,6,0,roster,new Set()),null);
 assert.equal(pendingRegionalRecovery(w,6,1,roster,new Set(),{originJob:h.requiredLegacyJob,gun:0}),null);
 assert.equal(pendingRegionalRecovery(w,6,0,roster,new Set(),{originJob:h.requiredLegacyJob,gun:0}).resident,resident);
 assert.equal(harvestLegacyVerified(a,h,actor,40.2,()=>false),null);assert.equal(JSON.stringify(state),old);
 a.harvests.push({genes:{seed:resident.seed}});const duplicated=JSON.stringify(state);let writes=0;
 assert.equal(harvestLegacyVerified(a,h,actor,40.2,()=>{writes++;return true;}),null);assert.equal(writes,0);assert.equal(JSON.stringify(state),duplicated);
 a.harvests.pop();assert.equal(JSON.stringify(state),old);

 const report=harvestLegacyVerified(a,h,actor,40.2,()=>true);assert.ok(report);assert.equal(report.c,6);assert.equal(report.site,0);
 assert.equal(field.harvest(actor,report,{distanceM:40.2}),true);const proof=session.finish();assert.ok(proof);
 assert.equal(createLegacyContractEventValidator({species,validateArtifact:()=>false})(state,job,proof.events[0]),true);
 assert.ok(restore(JSON.stringify(state)));assert.equal(state.v4RequiredLegacy,undefined);
 const missing=structuredClone(state);delete missing.freeHunt.harvests[0].requiredFieldConditions;assert.throws(()=>restore(JSON.stringify(missing)),/Invalid save/);
});


test("known historical body revision can settle exact legacy wound without replacing old contact geometry",()=>{
 const state=fresh(),account=state.freeHunt,region=3,spec=regions[region].find(s=>s.name==="Ostrich"),w=habitat(account,region,regions[region],"a".repeat(32)),resident=w.regions[region].Ostrich[0];
 const view=legacyAuthoredSiteIdentity(region,0),id="kalahari.fixture",h={c:region,free:true,ohio:false,contract:true,started:true,species:[spec],gun:0,
  legacyRequired:{id,region,site:0,routeKind:"legacy-authored",viewpointId:view.viewpointId,siteRevision:view.revision},requiredLegacyJob:id};
 const actor={spec,record:resident,genes:express(w,spec,resident,region),mode:"down",settled:true,bodyVersion:"ostrich-1",hp:0,maxHP:78,bleed:0,limp:0,lastDistance:33.4,root:new T.Object3D(),zones:["Lungs"],impacts:[{zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]}]};
 actor.root.position.set(0,0,-35);
 const facts={region,site:0,now:w.seconds,ageMonths:calendar(w).tick-resident.born,gun:0,hour:7,weather:"Clear",originJob:id,siteRevision:view.revision,viewpointId:view.viewpointId};
 assert.ok(storeRegionalWound(actor,facts));assert.equal(harvestLegacyVerified(account,h,{...actor,bodyVersion:"ostrich-2"},33.4,()=>true),null);
 assert.deepEqual(historicalWoundModelPlan(account,region,0,[spec],{originJob:id,gun:0}),[{seed:resident.seed,spec,version:"ostrich-1"}]);
 assert.deepEqual(historicalWoundModelPlan(account,region,1,[spec],{originJob:id,gun:0}),[]);
 assert.deepEqual(historicalWoundModelPlan(account,region,0,[spec],{originJob:"kalahari.other",gun:0}),[]);
 const actual=resident.regionalWound;resident.regionalWound={...actual,bodyVersion:"unknown-1"};
 assert.equal(harvestLegacyVerified(account,h,{...actor,bodyVersion:"unknown-1"},33.4,()=>true),null);
 assert.throws(()=>historicalWoundModelPlan(account,region,0,[spec],{originJob:id,gun:0}),/Saved wound model unavailable/);resident.regionalWound=actual;
 const report=harvestLegacyVerified(account,h,actor,33.4,()=>true);assert.ok(report);assert.equal(report.bodyVersion,"ostrich-1");assert.deepEqual(report.impacts,actual.impacts);
 assert.ok(restore(JSON.stringify(state)));
});

import {prepareRegionalLegacyTrophy,legacyTrophyField} from "../src/v4LegacyTrophyField.js";
import {createLegacyTrophySession,createTrophySession} from "../src/v4ExpansionTrophy.js";
import {validLegacyRequiredTrophyReport,createLegacyRequiredController} from "../src/v4LegacyRequiredRuntime.js";
import {genetics} from "../src/genetics.js";
import {currentBodyVersion} from "../src/wildlife.js";
test("private exact named trophy uses reviewed authored site, actual registered species and authentic shared trophy session; no public route",()=>{
 const state=fresh(),view=candidateFixture(),roster=regions[6].filter(s=>s.name==="Whitetail"),spec=roster[0],authored=legacyCampaignCatalog().find(r=>r.id==="reserve").chapters[0].trophy;
 const profile={id:authored.id,region:6,site:0,species:spec.name,revision:"private-fixture-v1",requiredClass:null,bodyVersion:currentBodyVersion(spec),genes:genetics(spec,"a3".repeat(16)),permittedModels:[0],reward:280,xp:60,hp:80,time:300};
 for(const patch of [{site:1},{species:"Elk"},{bodyVersion:"wrong"},{revision:"?"},{requiredClass:"rifle"},{permittedModels:[4]},{hp:0}])assert.equal(prepareRegionalLegacyTrophy(state,{...profile,...patch},view,0,[],roster,species,view.label),null);
 assert.equal(prepareRegionalLegacyTrophy(state,profile,{...view,siteRevision:"wrong"},0,[],roster,species,view.label),null);
 assert.equal(prepareRegionalLegacyTrophy(state,profile,view,4,[],roster,species,view.label),null);
 const setup=prepareRegionalLegacyTrophy(state,profile,view,0,[],roster,species,view.label);assert.ok(setup);
 const {hunt,trophy,speciesId}=setup,session=createLegacyTrophySession(trophy,0,speciesId),handle={...setup,gun:0,session};const field=legacyTrophyField(hunt,handle);assert.ok(field);
 assert.equal(legacyTrophyField({...hunt},handle),null);assert.equal(legacyTrophyField(hunt,{...handle,view:{...view,revision:"wrong"}}),null);
 assert.equal(legacyTrophyField(hunt,{...handle,session:createTrophySession(trophy,0,speciesId)}),null);
 assert.equal(legacyTrophyField(hunt,{...handle,session:createLegacyTrophySession({...trophy,reward:999},0,speciesId)}),null);
 assert.equal(legacyHarvestField(hunt,handle),null);
 assert.equal(createLegacyRequiredController(state,species,()=>true).openTrophy,undefined);
 const actor={requiredLegacyTrophy:trophy.id,mode:"down",settled:true,spec,genes:trophy.genes,bodyVersion:trophy.bodyVersion,zones:["Lungs"],impacts:[{zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]}]};
 assert.equal(field.recoverTrophy({...actor,requiredLegacyTrophy:"wrong"},{distance:40}),false);
 assert.equal(field.recoverTrophy(actor,{distance:40,date:120}),true);assert.equal(field.finish().complete,true);assert.equal(field.finish(),null);
 assert.equal(validLegacyRequiredTrophyReport(state,{region:6,id:trophy.id,kind:"trophy"},session.completedResult().report,species,profile,authored),true);
 assert.equal(state.freeHunt.harvests.length,0);assert.equal(state.v4RequiredLegacy,undefined);
});
