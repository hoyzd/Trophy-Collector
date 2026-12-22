import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {legacyChapterCards} from "../planning/v4LegacyCampaignData.js";
import {legacyClueDescriptors,legacyClueField,createLegacyClueValidator,consumeLegacyClueWitness} from "../planning/v4LegacyClueField.js";
import {createLegacyFieldProofSession} from "../planning/v4LegacyFieldProof.js";
import {fresh,regions,species} from "../src/game.js";
import {habitat} from "../src/population.js";
const desc=legacyClueDescriptors();
const reviewedView=d=>({region:d.region,site:d.site,reviewed:true,revision:"legacy-fixture-view-1",half:12,far:40});
const jobFor=d=>({id:d.jobId,region:d.region,site:d.site,survey:true,readiness:"reviewed",
 objective:{protect:[d.species],requirements:[{kind:"evidence",count:1,distinctBy:"evidenceId",where:{species:d.species,site:d.site,evidenceId:d.id}}]}});
function setup(d){
 const scene=new T.Scene(),view=reviewedView(d);let current={...view},occluded=false;
 const terrain={height:()=>0,water:()=>false,blocked:()=>occluded};
 const job=jobFor(d);
 const field=legacyClueField({job,view,scene,terrain,readView:()=>current});
 assert.ok(field);assert.equal(scene.children.length,1);
 const root=scene.children[0];const box=new T.Box3().setFromObject(root);
 const camera=new T.PerspectiveCamera(48,1.5,.05,80);camera.position.set(0,1.5,0);
 // Aimed at actual mesh center of bounding box; some sparse props may use
 // a real child mesh center instead. No artificial collider is inserted.
 const target=root.children.map(c=>new T.Box3().setFromObject(c).getCenter(new T.Vector3())).find(point=>{
  camera.lookAt(point);camera.updateMatrixWorld(true);const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(),camera);
  return ray.intersectObject(root,true).length>0;
 });
 assert.ok(target,d.id);camera.lookAt(target);camera.updateMatrixWorld(true);
 return {scene,view,terrain,job,field,root,camera,box,block(v){occluded=v;},change(v){current=v}};
}
test("all 32 distinct authored African evidence objectives have exact staged artifact IDs/species/sites",()=>{
 const expected=Object.entries(legacyChapterCards()).flatMap(([id,cs])=>cs.flatMap(c=>c.jobs.filter(row=>row[2]==="evidence").map(row=>({id:id+"."+row[0]+".clue",site:row[4],species:row[3]}))));
 assert.equal(desc.length,32);assert.equal(new Set(desc.map(d=>d.id)).size,32);
 assert.equal(new Set(desc.map(d=>d.style)).size,28);
 assert.deepEqual(desc.map(d=>({id:d.id,site:d.site,species:d.species})).sort((a,b)=>a.id.localeCompare(b.id)),expected.sort((a,b)=>a.id.localeCompare(b.id)));
 for(const d of desc){const z=setup(d);
  assert.ok(z.root.children.length>=2||d.style==="silt-grooves");
  assert.ok(!z.box.isEmpty());
  assert.equal(z.field.scan(z.camera,0,{glass:true}),null);
  assert.equal(z.field.scan(z.camera,.35,{glass:true}),null);
  const proof=z.field.scan(z.camera,.7,{glass:true});
  assert.ok(proof,d.id);
  const validate=createLegacyClueValidator(()=>z.view);
  assert.equal(validate({},z.job,proof),true);
  assert.equal(consumeLegacyClueWitness({...proof},z.job),false);
  assert.equal(consumeLegacyClueWitness(proof,z.job),true);
  assert.equal(consumeLegacyClueWitness(proof,z.job),false);
  assert.equal(z.field.scan(z.camera,1,{glass:true}),null);
  z.field.dispose();assert.equal(z.scene.children.length,0);
 }
});
test("actual occlusion, scope loss, wrong physical site, removed mesh, and unreviewed view fail closed",()=>{
 const d=desc[0],z=setup(d);
 z.block(true);assert.equal(z.field.scan(z.camera,0,{glass:true}),null);assert.equal(z.field.scan(z.camera,.35,{glass:true}),null);
 z.block(false);assert.equal(z.field.scan(z.camera,.7,{glass:true}),null);
 assert.equal(z.field.scan(z.camera,1.05,{glass:false}),null);
 assert.equal(z.field.scan(z.camera,1.4,{glass:true}),null);
 z.change({...z.view,site:(z.view.site+1)%6});assert.equal(z.field.scan(z.camera,1.75,{glass:true}),null);
 z.change(z.view);assert.equal(z.field.scan(z.camera,2.1,{glass:true}),null);
 z.root.visible=false;assert.equal(z.field.scan(z.camera,2.45,{glass:true}),null);
 z.root.visible=true;assert.equal(z.field.scan(z.camera,3,{glass:true}),null);
 assert.equal(z.field.scan(z.camera,3.35,{glass:true}),null);
 z.root.removeFromParent();assert.equal(z.field.scan(z.camera,3.7,{glass:true}),null);
 z.field.dispose();
 const bad=legacyClueField({job:jobFor(d),view:{...z.view,reviewed:false},scene:new T.Scene(),terrain:z.terrain,readView:()=>z.view});
 assert.equal(bad,null);
 assert.equal(legacyClueField({job:jobFor(d),view:z.view,scene:new T.Scene(),terrain:{...z.terrain,water:()=>true},readView:()=>z.view}),null);
});
test("only live single-use witness is accepted by actual legacy proof recorder; persisted clue revalidation remains exact",()=>{
 const d=desc[0],z=setup(d),state=fresh(),w=habitat(state.freeHunt,d.region,regions[d.region],"7".repeat(32));
 const validator=createLegacyClueValidator(()=>z.view);
 const evaluate=(o,p)=>{
  const completed=Number(p.events.some(e=>e.evidenceId===d.id));
  return {failed:false,complete:completed===1,requirements:[{completed,target:1,complete:completed===1}]};
 };
 const common={state,job:z.job,id:"legacy-artifact-fixture",species,readSite:()=>d.site,evaluateObjective:evaluate,validateArtifact:validator};
 assert.equal(createLegacyFieldProofSession(common),null);
 const session=createLegacyFieldProofSession({...common,consumeArtifactWitness:consumeLegacyClueWitness});
 assert.ok(session);z.field.scan(z.camera,0,{glass:true});z.field.scan(z.camera,.35,{glass:true});
 const proof=z.field.scan(z.camera,.7,{glass:true});assert.ok(proof);
 assert.equal(session.evidence({...proof}),false);
 assert.equal(session.evidence(proof),true);
 assert.equal(session.evidence(proof),false);
 const completed=session.finish();assert.ok(completed);assert.equal(completed.events.length,1);
 const stored=completed.events[0].source.artifact;
 assert.equal(validator(state,z.job,stored),true);
 assert.equal(validator(state,z.job,{...stored,x:stored.x+.2}),false);
 assert.equal(validator(state,z.job,{...stored,viewRevision:"other"}),false);
 assert.equal(validator(state,z.job,{...stored,witnessTo:stored.witnessFrom+.2}),false);
 z.field.dispose();
});
