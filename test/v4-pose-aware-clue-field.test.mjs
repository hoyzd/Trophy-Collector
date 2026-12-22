import test from "node:test";import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {coloradoClueDescriptors,archivedClueDescriptor,cluePlacementCandidate,legacyClueField,createLegacyClueValidator,consumeLegacyClueWitness} from "../planning/v4LegacyClueField.js";
import {expansionSiteForSlot,expansionHeight,expansionWater} from "../src/v4ExpansionTerrain.js";
const desc=coloradoClueDescriptors()[0],p=expansionSiteForSlot(desc.region,desc.site);
const terrain={height:(x,z)=>expansionHeight(p,x,z),water:(x,z)=>expansionWater(p,x,z),blocked:()=>false};
const view={region:desc.region,site:desc.site,half:p.half,far:p.far,reviewed:true,revision:"physical-view-1",poseRevision:"fixed-pose-1",
 pose:{id:"colorado.fixture-pose",x:27,z:-43,yaw:.42,checkedSightline:true}};
const job={id:desc.jobId,region:desc.region,site:desc.site,survey:true,readiness:"reviewed",objective:{protect:[desc.species],requirements:[{kind:"evidence",count:1,distinctBy:"evidenceId",where:{species:desc.species,site:desc.site,evidenceId:desc.id}}]}};
const candidate=cluePlacementCandidate(desc,view,terrain);
const reviewed={...view,cluePlacements:{[desc.id]:{...candidate,reviewed:true,placementRevision:"fixture-clue-site-1"}}};
test("observer-local placement uses fixed reviewed pose, exact dry physical point, and no automatic approval",()=>{
 assert.ok(candidate);assert.equal(candidate.reviewed,false);
 assert.ok(Math.abs(candidate.x-(view.pose.x+Math.cos(.42)*desc.x+Math.sin(.42)*desc.z))<1e-7);
 assert.ok(Math.abs(candidate.z-(view.pose.z-Math.sin(.42)*desc.x+Math.cos(.42)*desc.z))<1e-7);
 assert.ok(!terrain.water(candidate.x,candidate.z));
 assert.equal(cluePlacementCandidate(desc,{...view,site:1},terrain),null);
 assert.equal(cluePlacementCandidate(desc,{...view,pose:{...view.pose,checkedSightline:false}},terrain),null);
 assert.equal(cluePlacementCandidate(desc,view,{...terrain,water:()=>true}),null);
 assert.equal(cluePlacementCandidate(desc,{...view,pose:{...view.pose,x:p.half+100}},terrain),null);
 const base={job,scene:new T.Scene(),terrain,readView:()=>view};
 assert.equal(legacyClueField({...base,view}),null);
 assert.equal(legacyClueField({...base,view:{...view,cluePlacements:{[desc.id]:candidate}}}),null);
 assert.equal(legacyClueField({...base,view:{...reviewed,cluePlacements:{[desc.id]:{...reviewed.cluePlacements[desc.id],x:candidate.x+.1}}}}),null);
});
test("rendered clue witness fixes world position and exact placement revision, not live camera motion",()=>{
 let current=reviewed;const scene=new T.Scene(),field=legacyClueField({job,view:reviewed,scene,terrain,readView:()=>current});
 assert.ok(field);const root=scene.children[0];assert.equal(root.position.x,candidate.x);assert.equal(root.position.z,candidate.z);
 const camera=new T.PerspectiveCamera(48,1.5,.05,300);camera.position.set(view.pose.x,terrain.height(view.pose.x,view.pose.z)+1.6,view.pose.z);camera.lookAt(new T.Box3().setFromObject(root.children[0]).getCenter(new T.Vector3()));
 assert.equal(field.scan(camera,0,{glass:true}),null);
 current={...reviewed,pose:{...view.pose,yaw:.43}};
 assert.equal(field.scan(camera,.35,{glass:true}),null);
 current=reviewed;
 assert.equal(field.scan(camera,.7,{glass:true}),null);
 assert.equal(field.scan(camera,1.05,{glass:true}),null);
 const proof=field.scan(camera,1.4,{glass:true});assert.ok(proof);
 assert.equal(proof.x,candidate.x);assert.equal(proof.localX,desc.x);
 assert.equal(proof.placementRevision,"fixture-clue-site-1");assert.equal(proof.poseRevision,"fixed-pose-1");
 const validator=createLegacyClueValidator(()=>reviewed);
 assert.equal(validator({},job,proof),true);assert.equal(validator({},job,{...proof,placementRevision:"wrong"}),false);
 assert.equal(validator({},job,{...proof,x:desc.x,z:desc.z}),false);
 assert.equal(validator({},job,{...proof,localZ:0}),false);
 assert.equal(consumeLegacyClueWitness({...proof},job),false);assert.equal(consumeLegacyClueWitness(proof,job),true);
 field.dispose();
});

test("historic clue revision can only replay its exact retained reviewed placement; live fields retain newest art",()=>{
 const prior=archivedClueDescriptor(desc.jobId,"colorado-clue-1");
 assert.ok(prior);assert.equal(prior.id,desc.id);assert.notEqual(prior.revision,desc.revision);
 const historicView={...view,revision:"historic-fixture-view",poseRevision:"historic-fixture-pose"};
 const c=cluePlacementCandidate(prior,historicView,terrain);assert.ok(c);
 historicView.cluePlacements={[desc.id]:{...c,reviewed:true,placementRevision:"historic-clue-site"}};
 const proof={...prior,x:c.x,z:c.z,localX:prior.x,localZ:prior.z,viewRevision:historicView.revision,poseRevision:c.poseRevision,
  placementRevision:"historic-clue-site",distanceM:20,witnessFrom:0,witnessTo:.7};
 const latestOnly=createLegacyClueValidator(()=>reviewed);
 assert.equal(latestOnly({},job,proof),false);
 const archive=createLegacyClueValidator((region,site,viewRevision,placementRevision,clueRevision)=>{
  assert.equal(region,desc.region);assert.equal(site,desc.site);
  if(viewRevision===historicView.revision&&placementRevision==="historic-clue-site"&&clueRevision===prior.revision)return historicView;
  return null;
 });
 assert.equal(archive({},job,proof),true);
 assert.equal(archive({},job,{...proof,revision:"invented"}),false);
 assert.equal(archive({},job,{...proof,placementRevision:"wrong"}),false);
 assert.equal(consumeLegacyClueWitness(proof,job),false);
 assert.equal(legacyClueField({job,view:historicView,scene:new T.Scene(),terrain,readView:()=>historicView}),null);
});
