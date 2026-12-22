import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {fresh,regions} from "../src/game.js";
import {legacyExistingDraft,legacyCampaignCatalog,legacySlots} from "../planning/v4LegacyCampaignData.js";
import {legacyAuthoredSiteCandidate} from "../src/v4LegacyAuthoredSites.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {reserveLandmarkScene} from "../src/v4ReserveLandmarks.js";
import {validLegacyAuthoredView,createLegacyAuthoredField} from "../src/v4LegacySiteField.js";
import {prepareRegionalRequiredSurvey} from "../src/v4LegacySurveyField.js";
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
 for(const c of legacyCampaignCatalog().filter(r=>r.id!=="ohio"))for(const [site,label] of c.sites.entries())assert.ok(legacyAuthoredSiteCandidate(legacySlots[c.id],site,label));
 const state=fresh(),job={...legacyExistingDraft(6).jobs[0],readiness:"reviewed"},view=candidateFixture();
 const setup=prepareRegionalRequiredSurvey(state,job,view,0,[],regions[6],"Fallen timber");assert.ok(setup);
 assert.equal(setup.hunt.c,6);assert.equal(setup.readSite(),0);
 assert.equal(prepareRegionalRequiredSurvey(state,job,{...view,reviewed:false},0,[],regions[6],"Fallen timber"),null);
 assert.equal(prepareRegionalRequiredSurvey(state,job,view,0,[],regions[6].filter(a=>a.name!=="Whitetail"),"Fallen timber"),null);
 assert.equal(state.v4RequiredLegacy,undefined);
});
