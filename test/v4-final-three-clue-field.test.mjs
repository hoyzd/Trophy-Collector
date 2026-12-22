import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {expansionClueDescriptors,legacyClueDescriptors,legacyClueField,recordExpansionClueWitness,createLegacyClueValidator} from "../planning/v4LegacyClueField.js";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {expansionSiteForSlot,expansionHeight,expansionWater} from "../src/v4ExpansionTerrain.js";
import {createExpansionSessionBook,evaluateObjective,recordExpansionEvidence} from "../src/v4ExpansionObjectives.js";
const descriptors=[...expansionClueDescriptors(17),...expansionClueDescriptors(18),...expansionClueDescriptors(19)],drafts=expansionDrafts().filter(d=>["louisiana","new-zealand","himalayas"].includes(d.definition.id));
const normalized=job=>({...job,readiness:"reviewed",objective:{...job.objective,protect:job.objective.protect.map(canonicalExpansionSpecies),requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))}});
const jobFor=d=>normalized(drafts.flatMap(d=>d.jobs).find(j=>j.id===d.jobId));
function setup(d){
 const p=expansionSiteForSlot(d.region,d.site),view={...p,reviewed:true,region:d.region,site:d.site,revision:"florida-test-view"},scene=new T.Scene();
 assert.ok(!expansionWater(p,d.x,d.z),d.id);let blocked=false;
 const terrain={height:(x,z)=>expansionHeight(p,x,z),water:(x,z)=>expansionWater(p,x,z),blocked:()=>blocked};
 const job=jobFor(d),field=legacyClueField({job,view,scene,terrain,readView:()=>view});
 assert.ok(field,d.id);const root=scene.children[0],camera=new T.PerspectiveCamera(48,1.5,.05,450);
 camera.position.set(0,2,0);const target=root.children.map(c=>new T.Box3().setFromObject(c).getCenter(new T.Vector3())).find(point=>{camera.lookAt(point);camera.updateMatrixWorld(true);const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(),camera);return ray.intersectObject(root,true).length>0;});assert.ok(target);camera.lookAt(target);camera.updateMatrixWorld(true);
 return {job,view,scene,field,camera,terrain,block(v){blocked=v}};
}
test("fifteen exact Louisiana, New Zealand and Himalayan evidence jobs have unique actual meshes on configured dry terrain",()=>{
 assert.equal(descriptors.length,15);assert.equal(legacyClueDescriptors().length,32);
 assert.equal(new Set(descriptors.map(d=>d.style)).size,15);
 assert.deepEqual(descriptors.map(d=>d.id).sort(),drafts.flatMap(d=>d.jobs).flatMap(j=>j.objective.requirements.filter(r=>r.kind==="evidence").map(r=>r.where.evidenceId)).sort());
 for(const d of descriptors){
  const z=setup(d),q=z.job.objective.requirements[0];assert.equal(q.where.species,d.species);assert.equal(q.where.site,d.site);
  assert.ok(z.scene.children[0].children.length>4);
  const approved=()=>z.view,session=createExpansionSessionBook().start({id:d.id,region:d.region,sites:[d.site],objective:z.job.objective,assess:proof=>evaluateObjective(z.job.objective,proof)});
  const use=proof=>recordExpansionClueWitness({session,proof,job:z.job,reviewedSite:approved,recordEvidence:recordExpansionEvidence});
  assert.equal(z.field.scan(z.camera,0,{glass:true}),null);
  assert.equal(z.field.scan(z.camera,.35,{glass:true}),null);
  const proof=z.field.scan(z.camera,.7,{glass:true});assert.ok(proof,d.id);
  assert.equal(use({...proof}),null); assert.deepEqual(use(proof),proof);assert.equal(use(proof),null);
  const result=session.finish();assert.equal(result.complete,true);
  assert.equal(result.proof.events[0].evidenceId,d.id);
  assert.equal(createLegacyClueValidator(approved)({},z.job,proof),true);
  assert.equal(createLegacyClueValidator(approved)({},z.job,{...proof,site:(d.site+1)%6}),false);
  z.field.dispose();assert.equal(z.scene.children.length,0);
 }
});
test("no physical clue for Brazil interruption, no unreviewed view, and no evidence through obstruction",()=>{
 const d=descriptors[0],z=setup(d);
 const args={job:z.job,view:z.view,scene:new T.Scene(),terrain:z.terrain,readView:()=>z.view};
 assert.equal(legacyClueField({...args,job:{...z.job,id:"brazil.river-interruption"}}),null);
 assert.equal(legacyClueField({...args,view:{...z.view,reviewed:false}}),null);
 z.block(true);for(const t of [0,.35,.7])assert.equal(z.field.scan(z.camera,t,{glass:true}),null);
 z.block(false);assert.equal(z.field.scan(z.camera,1.05,{glass:true}),null);
 assert.equal(z.field.scan(z.camera,1.4,{glass:false}),null);
 assert.equal(z.field.scan(z.camera,1.75,{glass:true}),null);
 z.field.dispose();
});
