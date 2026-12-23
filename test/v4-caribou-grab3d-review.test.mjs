import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const base = new URL('../dev/model-intake/caribou-grab3d/',import.meta.url);
const bytes = p=>readFileSync(new URL(p,base));
const json=p=>JSON.parse(bytes(p));
const sha=b=>createHash('sha256').update(b).digest('hex');
const expected={compact:'4e541feca1f2337741d8c84c52e10594704a8bc3cba9fd858fc4f6e6ae88892e',animated:'d55741d9175e18c575f70d7fb689120eb97003b43b4481408d085dd6b28b6ded',original:'1911873715fc2817f9a47ea080a54b91da2998c1a93ad78bdda96f536e4d8eb8'};
function glb(file){
 const b=bytes(file);assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
 return JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
}
test('alternate Rangifer donor and candidate exact licensed hashes are pinned',()=>{
 assert.equal(sha(bytes('reindeer-body-decimated.glb')),expected.compact);
 assert.equal(sha(bytes('animated/reindeer-body-rig-v2.glb')),expected.animated);
 const source=json('manifest.json');assert.equal(source.extras.license,'CC0-1.0');assert.equal(source.origin.ai_content,true);assert.match(bytes('LICENSE.txt').toString(),/AI-assisted/);
 const model=glb('animated/reindeer-body-rig-v2.glb');assert.equal(model.asset.extras.sourceSha256,expected.original);assert.equal(model.asset.extras.reviewOnly,true);
 const mesh=model.meshes[0].primitives[0];assert.equal(model.accessors[mesh.indices].count/3,22515);
 assert.equal(model.skins[0].joints.length,20);assert.equal(model.asset.extras.candidateRevision,'grab3d-rangifer-rig-2');
 assert.deepEqual(model.animations.map(x=>x.name),['Idle','Walk','Run','Alert']);
});
test('review evidence retains rejected baseline and passes exact V2 studio numeric gate',()=>{
 const a=json('animated/report.json'),b=json('animated/report-v2.json');
 assert.equal(a.requiresZoneReview,true);assert.ok(a.clipMetrics.Run.zoneStretchP99.foreLimb>1.6);
 assert.equal(b.requiresZoneReview,false);assert.equal(b.requiresRepair,false);
 for(const clip of Object.values(b.clipMetrics)){
  assert.ok(clip.edgeStretchP99<=1.6);assert.ok(clip.lowestVertexM>=-.025);
  assert.ok(Object.values(clip.zoneStretchP99).every(x=>x<=1.6));
 }
 const live=json('webgl-reindeer-body-rig-v2/report.json');
 assert.equal(live.sourceSha256,expected.animated);assert.equal(live.softwareWebGL,true);
 assert.equal(live.actualFrames,108);assert.equal(live.frames.length,108);assert.deepEqual(live.pageErrors,[]);
 assert.ok(live.frames.every(x=>x.gl===0&&x.min>=-.025&&x.tri>=22515));
 assert.equal(live.visualAcceptance,false);assert.equal(live.actualRegionField,false);
 for(let i=0;i<4;i++)assert.deepEqual(live.frames.filter(x=>x.i===i&&x.view==='side').map(x=>x.key),Array.from({length:25},(_,i)=>i));
});
test('held alternate candidate cannot be referenced from runtime or service worker',()=>{
 const src=new URL('../src/',import.meta.url);
 for(const f of readdirSync(src,{recursive:true}).filter(x=>String(x).endsWith('.js'))){
  const t=readFileSync(new URL(String(f),src),'utf8');assert.doesNotMatch(t,/caribou-grab3d|reindeer-body-rig-v2/);
 }
 assert.doesNotMatch(readFileSync(new URL('../sw.js',import.meta.url),'utf8'),/caribou-grab3d|reindeer-body-rig-v2/);
});
