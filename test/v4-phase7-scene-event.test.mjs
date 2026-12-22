import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {bindSceneEvent,protectedSceneWitness,consumeSceneWitness,expansionSceneField} from '../src/v4ExpansionSceneEvents.js';
const where={species:'Green anaconda',site:1,evidenceId:'brazil.river-interruption.clue'};
const species=['Green anaconda','Brocket deer'];
// Synthetic test-only driver and generic meshes exercise only the evidence
// verifier. They are not production animation, art or reviewed models.
const testDriver={id:'test-driver',revision:'fixture-1',create(){throw Error('not an animation implementation');}};
const profile={kind:'protected-scene',id:where.evidenceId,region:10,site:1,species:where.species,revision:testDriver.revision,driver:testDriver.id,actors:[{role:'predator',species:species[0],bodyVersion:'fixture-a'},{role:'prey',species:species[1],bodyVersion:'fixture-b'}],contact:{x:0,z:-18},departure:{x:0,z:-30},contactRadius:1.5,witnessSeconds:.5,waterExit:true};
test('scripted evidence cannot bind a photo, unavailable driver, wrong species or dry exit',()=>{
 assert.equal(bindSceneEvent(profile,where,10,species),null);
 for(const patch of [{kind:'field-record'},{revision:'fixture-2'},{site:0},{departure:{x:0,z:-15}},{actors:[profile.actors[0],{...profile.actors[1],species:'Mule deer'}]}]) assert.equal(bindSceneEvent({...profile,...patch},where,10,species,testDriver),null);
 assert.ok(bindSceneEvent(profile,where,10,species,testDriver));
});
function fixture(){
 const p=bindSceneEvent(profile,where,10,species,testDriver),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,100);
 const actors=p.actors.map((a,i)=>{const root=new T.Group();root.add(new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial()));root.position.set(i?2:-2,0,-12);scene.add(root);return {root,target:false,spec:{name:a.species},bodyVersion:a.bodyVersion};});
 let blocked=false;const witness=protectedSceneWitness(p,scene,actors,{blocked:()=>blocked});
 const move=(z)=>actors.forEach((a,i)=>a.root.position.set(i?.3:0,0,z));
 const observe=(glass=true)=>witness.observe(camera,.25,{glass});
 return {p,scene,actors,witness,move,observe,block:()=>{blocked=true;}};
}
test('rendered protected contact and departure must be witnessed, once, not signalled by a timer',()=>{
 const f=fixture();for(let i=0;i<20;i++)assert.equal(f.observe(),null);
 f.move(-18);assert.equal(f.observe(),null);assert.equal(f.observe(),null);
 f.move(-30);const proof=f.observe();assert.equal(proof?.revision,'fixture-1');assert.equal(consumeSceneWitness({...proof},f.p),false);assert.equal(consumeSceneWitness(proof,f.p),true);assert.equal(consumeSceneWitness(proof,f.p),false);assert.equal(f.observe(),null);
});
test('occlusion, unobserved contact, targetable or detached participants cannot pay',()=>{
 for(const invalidate of [f=>f.block(),f=>{f.actors[0].target=true;},f=>{f.actors[1].root.removeFromParent();}]){
  const f=fixture();invalidate(f);f.move(-18);for(let i=0;i<4;i++)assert.equal(f.observe(),null);f.move(-30);assert.equal(f.observe(),null);
 }
 const f=fixture();f.move(-18);f.observe(false);f.observe(false);f.move(-30);assert.equal(f.observe(),null);f.witness.abandon();assert.equal(f.observe(),null);
});

test('actual field lifecycle rejects unregistered animation drivers even with a plausible reviewed profile',()=>{
 const f=fixture();assert.throws(()=>expansionSceneField(f.scene,{blocked:()=>false},[f.p],()=>{},[]),/Unreviewed scripted scene driver/);
});
