import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {fresh,regions,species} from "../src/game.js";
import {habitat,calendar,express,advance,retire,monthSeconds} from "../src/population.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {harvest} from "../src/free.js";
import {reservePropertyConfig,newReservePropertyDraft,proposeReservePropertyChange,reservePropertyView,reserveHabitatPreview,proposeReserveNutrition,proposeReserveCameraVisit,proposeReserveCameraPhoto,reserveCameraArchive,captureReserveCensus,compareReserveCensuses,reserveRecordedFamily} from "../planning/v4RegionalProperty.js";
async function proof(){
 const env=process.env.PHASE7_PROPERTY_FOOTPRINT_PROOF;
 if(env)return JSON.parse(env);
 return JSON.parse(await readFile(new URL("../docs/phase7/evidence/reserve-property-footprints-171cebac.json",import.meta.url),"utf8"));
}
const fixture=async(withOhio=false)=>{
 const state=fresh(),account=state.freeHunt;
 if(withOhio)habitat(account,7,regions[7],"b1".repeat(16),true,true);
 const w=habitat(account,6,regions[6],"c2".repeat(16),false,true),config=reservePropertyConfig(await proof());
 assert.ok(config);const draft=newReservePropertyDraft(config,account);assert.ok(draft);
 return {state,account,w,config,draft};
};
const request=(f,siteId,operation,draft=f.draft)=>proposeReservePropertyChange({...f,draft,siteId,operation});
test("actual pinned Reserve Free Hunt physical proof admits one dry separate crop footprint and known water bank, never authored mission index or ownership",async()=>{
 const f=await fixture(),p=await proof();assert.equal(f.config.sites.length,6);assert.equal(f.config.sourceCommit,"171cebacb3b50f7aa5be33b037a5818e2dd96b19");
 assert.deepEqual(f.config.sites.filter(s=>s.crop).map(s=>s.id),["reserve.meadow-shoulder"]);
 assert.deepEqual(f.config.sites.filter(s=>s.bank).map(s=>s.id),["reserve.pond-side-lane"]);
 assert.ok(f.config.sites.every(s=>s.cover&&s.cover.samples>=97));
 assert.equal(f.draft.owned,false);assert.equal(f.config.releaseAuthorized,false);
 const bad=structuredClone(p);bad.result[2].crop={...bad.result[2].cover,radius:2};
 assert.equal(reservePropertyConfig(bad),null);
 assert.equal(reservePropertyConfig({...p,sourceCommit:"a".repeat(40)}),null);
 assert.equal(request(f,"reserve.pond-side-lane","clover"),null);
 assert.equal(request(f,"reserve.meadow-shoulder","corn"),null);
 assert.equal(reservePropertyView({...f,siteId:"reserve.pond-side-lane"}).naturalWater,true);
});
test("shared crop/cover/refuge helpers remain detached from Ohio and live account; actual biological establishment and bounded genuine visit plan",async()=>{
 const f=await fixture(true),siteId="reserve.meadow-shoulder",before=JSON.stringify(f.state);
 let d=request(f,siteId,"clover");assert.ok(d);d=request(f,siteId,"cover",d);assert.ok(d);
 assert.equal(reservePropertyView({...f,draft:d,siteId}).cropReady,false);
 assert.equal(reservePropertyView({...f,draft:d,siteId}).coverReady,false);
 const q=request(f,siteId,"refuge",d);assert.equal(reservePropertyView({...f,draft:q,siteId}).proposedMayFire,false);
 assert.equal(JSON.stringify(f.state),before);
 advance(f.w,3*monthSeconds,species);
 const view=reservePropertyView({...f,draft:d,siteId});assert.equal(view.cropReady,true);assert.equal(view.coverReady,true);
 assert.ok(view.forage>=0&&view.forage<=1);
 const preview=reserveHabitatPreview({...f,draft:d,siteId,hunger:.8,temper:.5,daylight:true,grazing:.5,rest:.4});
 assert.equal(preview.guaranteedTrophy,false);assert.equal(preview.guaranteedEncounter,false);assert.ok(preview.rest>.4);
 const spec=species.find(s=>s.name==="Whitetail"),r=f.w.regions[6][spec.name][0],g=express(f.w,spec,r,6),spot=f.config.sites[2].crop;
 const actor={spec,record:r,genes:g,bodyVersion:currentBodyVersion(spec),mode:"graze",root:{position:{x:spot.x,z:spot.z}}},visit={identity:r.seed,siteId,tick:calendar(f.w).tick,kind:"grazing",completed:true,eventId:"fixture-real-route-callback"};
 const beforeNutrition=r.nutrition;
 assert.equal(proposeReserveNutrition({...f,draft:d,siteId,actor,roster:regions[6],visit,verifyVisit:()=>false}),null);
 const delta=proposeReserveNutrition({...f,draft:d,siteId,actor,roster:regions[6],visit,verifyVisit:(v,a)=>v===visit&&a===actor});
 assert.ok(delta);assert.ok(delta.after>=delta.before&&delta.after<=1);assert.equal(r.nutrition,beforeNutrition);
 assert.equal(proposeReserveNutrition({...f,draft:d,siteId,actor:{...actor,root:{position:{x:0,z:0}}},roster:regions[6],visit,verifyVisit:()=>true}),null);
});
test("canonical bounded camera visitor record requires genuine witness; duplicate fails, archive stays after retirement without fake photo",async()=>{
 const f=await fixture(),siteId="reserve.timber-edge",d=request(f,siteId,"camera");
 const spec=species.find(s=>s.name==="Elk"),r=f.w.regions[6][spec.name][0],actor={spec,record:r,genes:express(f.w,spec,r,6),mode:"watch"};
 const exposure={identity:r.seed,siteId,tick:calendar(f.w).tick,at:f.w.seconds,entered:f.w.seconds-1};
 assert.equal(proposeReserveCameraVisit({...f,draft:d,siteId,actor,roster:regions[6],exposure,verifyExposure:()=>false}),null);
 // Explicit fixture callback tests the real record API; not a claimed
 // rendered regional camera photograph or actual wildlife encounter.
 const q=proposeReserveCameraVisit({...f,draft:d,siteId,actor,roster:regions[6],exposure,verifyExposure:(e,a)=>e===exposure&&a===actor});
 assert.ok(q);assert.equal(d.cameraHistory,undefined);
 const [row]=reserveCameraArchive({...f,draft:q});assert.equal(row.seed,r.seed);assert.equal(row.species,"Elk");assert.equal(row.visits[0].siteId,siteId);assert.equal(row.visits[0].photo,undefined);
 assert.equal(reservePropertyView({...f,draft:q,siteId}).activity.visits,1);
 // Synthetic tiny data URI only to exercise actual canonical photo schema,
 // not a claimed image or real camera exposure.
 const photo="data:image/jpeg;base64,AAAA";
 const photoArgs={...f,draft:q,siteId,identity:r.seed,entered:exposure.entered,at:f.w.seconds,photo};
 assert.equal(proposeReserveCameraPhoto({...photoArgs,verifyCapture:()=>false}),null);
 assert.equal(proposeReserveCameraPhoto({...photoArgs,siteId:"reserve.woodland-reserve",verifyCapture:()=>true}),null);
 const pictured=proposeReserveCameraPhoto({...photoArgs,verifyCapture:x=>x.identity===r.seed});assert.ok(pictured);
 assert.equal(reserveCameraArchive({...f,draft:pictured})[0].visits[0].photo,photo);
 assert.equal(reserveCameraArchive({...f,draft:q})[0].visits[0].photo,undefined);
 assert.equal(proposeReserveCameraPhoto({...photoArgs,draft:pictured,verifyCapture:()=>true}),null);
 assert.equal(proposeReserveCameraVisit({...f,draft:q,siteId,actor,roster:regions[6],exposure,verifyExposure:()=>true}),null);
 assert.ok(retire(f.w,6,spec,r.seed));assert.equal(reserveCameraArchive({...f,draft:q})[0].species,"Elk");
 assert.equal(reservePropertyView({...f,draft:q,siteId}).activity.visits,1);
 const bad=structuredClone(q);bad.cameraHistory[r.seed].species="Moose";assert.equal(reserveCameraArchive({...f,draft:bad}).length,0);
});
test("actual annual census snapshots and canonical harvested report distinguish recorded recovery, missing and observed new residents without fake events",async()=>{
 const f=await fixture(),roster=regions[6],opening=captureReserveCensus(f.account,roster);
 const spec=species.find(s=>s.name==="Whitetail"),group=f.w.regions[6][spec.name],first=group[0],second=group[1],actor={spec,record:first,genes:express(f.w,spec,first,6),bodyVersion:currentBodyVersion(spec),
  paid:false,mode:"down",settled:true,zones:["Lungs"],impacts:[{zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]}]};
 const h={free:true,started:true,c:6,species:roster,kit:[],gun:0};
 const actual=harvest(f.account,h,actor,40);assert.ok(actual);assert.equal(actual.genes.seed,first.seed);
 assert.ok(retire(f.w,6,spec,second.seed)); // no archived report: unresolved, never paid
 advance(f.w,12*monthSeconds,roster);
 const closing=captureReserveCensus(f.account,roster),report=compareReserveCensuses({opening,closing,account:f.account,roster});
 assert.ok(report);assert.equal(report.period,"annual-snapshot");assert.equal(report.coverage,"snapshot-only");assert.equal(report.eventComplete,false);
 assert.ok(report.rows.every(r=>r.snapshotBalance));const w=report.rows.find(r=>r.species==="Whitetail");
 assert.equal(w.knownRecoveredOpeningResidents,1);assert.ok(w.unresolvedMissing>=1);assert.equal(w.births,undefined);assert.equal(w.harvests,undefined);
 const malformed=structuredClone(closing);malformed.rows[0].total+=1;assert.equal(compareReserveCensuses({opening,closing:malformed,account:f.account,roster}),null);
 const relative=reserveRecordedFamily(f.account,"Whitetail",first.seed);assert.ok(relative);assert.equal(relative.target.seed,first.seed);
 assert.equal(report.releaseAuthorized,false);
});
