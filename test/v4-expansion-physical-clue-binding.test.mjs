import test from "node:test";
import assert from "node:assert/strict";
import {expansionClueDescriptors,cluePlacementCandidate} from "../planning/v4LegacyClueField.js";
import {expansionDraft} from "../src/v4ExpansionDrafts.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {expansionSiteForSlot,expansionHeight,expansionWater} from "../src/v4ExpansionTerrain.js";
import {isExpansionPhysicalClue,bindExpansionPhysicalClue} from "../src/v4ExpansionPhysicalClue.js";
import {bindReviewedContract} from "../src/v4ExpansionContractBinding.js";
import {validObjective,evaluateObjective} from "../src/v4ExpansionObjectives.js";

test("every static required expansion clue uses the exact reviewed physical binding, never static proof fallback",()=>{
 let count=0;
 for(let region=8;region<20;region++){
  const draft=expansionDraft(region);
  for(const desc of expansionClueDescriptors(region)){
   const job=draft.jobs.find(j=>j.id===desc.jobId),site=expansionSiteForSlot(region,desc.site);
   assert.ok(job&&isExpansionPhysicalClue(job),desc.id);
   const where=job.objective.requirements.find(r=>r.kind==="evidence").where;
   const view={region,site:desc.site,revision:"test-view",poseRevision:"test-pose",reviewed:true,half:site.half,far:site.far,
    pose:{id:"test-camera",x:0,z:0,yaw:0,checkedSightline:true}};
   const candidate=cluePlacementCandidate(desc,view,{height:(x,z)=>expansionHeight(site,x,z),water:(x,z)=>expansionWater(site,x,z)});
   assert.ok(candidate,desc.id);view.cluePlacements={[desc.id]:{...candidate,reviewed:true,placementRevision:"test-placement"}};
   const labels=new Set([...job.objective.protect,...job.objective.requirements.map(r=>r.where.species)]),
     runtime={regionId:job.regionId,region,species:Object.fromEntries([...labels].map(s=>[s,canonicalExpansionSpecies(s)])),
      sites:{0:0,1:1,2:2,3:3,4:4,5:5},proofs:["evidence","sighting","track","shed","harvest"],verifiedContracts:[job.id],evidenceIds:[desc.id],
      clueViews:{[desc.site]:view}};
   const exact=bindExpansionPhysicalClue(job,{...where,species:desc.species},runtime);
   assert.equal(exact?.id,desc.id,desc.id);
   const result=bindReviewedContract(job,runtime,{validObjective,evaluateObjective});
   assert.equal(result?.contract.physicalClues[0].id,desc.id,desc.id);
   assert.equal(result?.contract.artifacts.length,0,desc.id);
   assert.equal(bindReviewedContract(job,{...runtime,clueViews:{}},{validObjective,evaluateObjective}),null,desc.id);
   assert.equal(bindReviewedContract(job,{...runtime,clueViews:{[desc.site]:{...view,reviewed:false}}},{validObjective,evaluateObjective}),null,desc.id);
   const moved={...view,pose:{...view.pose,x:1}};
   assert.equal(bindReviewedContract(job,{...runtime,clueViews:{[desc.site]:moved}},{validObjective,evaluateObjective}),null,desc.id);
   count++;
  }
 }
 assert.equal(count,63);
 const interruption=expansionDraft(10).jobs.find(j=>j.id==="brazil.river-interruption");
 assert.ok(interruption&&!isExpansionPhysicalClue(interruption));
});
