import test from "node:test";import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {species} from "../src/game.js";
import {ohioRequiredTrophyDrafts} from "../planning/v4OhioRequiredTrophyData.js";
import {attachOhioSurvivorMark} from "../planning/v4OhioSurvivorMark.js";
function testSkin(){
 const {profile}=ohioRequiredTrophyDrafts(species)[4],spec=species.find(s=>s.name==="Whitetail");
 const root=new T.Group(),geo=new T.PlaneGeometry(.5,.5,1,1);geo.translate(.22,.87,.18);
 const count=geo.attributes.position.count,ids=new Uint16Array(count*4),weights=new Float32Array(count*4);
 for(let i=0;i<count;i++)weights[i*4]=1;
 geo.setAttribute("skinIndex",new T.Uint16BufferAttribute(ids,4));geo.setAttribute("skinWeight",new T.Float32BufferAttribute(weights,4));
 const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({normalMap:new T.Texture()})),bone=new T.Bone();
 root.add(mesh);mesh.add(bone);root.updateMatrixWorld(true);mesh.bind(new T.Skeleton([bone]));
 return {profile,spec,root,bone,actor:{root,spec,genes:profile.genes,bodyVersion:"buck-1"}};
}
test("visual mark follows an actual skinned triangle, exact specimen only, no interaction or fabricated approval",()=>{
 const x=testSkin();
 assert.equal(attachOhioSurvivorMark({...x.actor,genes:{...x.profile.genes,seed:"a".repeat(32)}},x.profile,species),null);
 const mark=attachOhioSurvivorMark(x.actor,x.profile,species);assert.ok(mark);
 const first=mark.group.position.clone();
 assert.equal(mark.group.userData.visualOnly,true);
 assert.ok(mark.group.children.every(c=>c.isMesh&&c.raycast(new T.Raycaster(),[])===undefined));
 const proof=mark.candidateEvidence();
 assert.equal(proof.identity,x.profile.genes.seed);assert.equal(proof.reviewed,false);
 assert.equal(proof.triangle.length,3);
 assert.ok(Math.abs(proof.barycentric.reduce((a,b)=>a+b,0)-1)<1e-6);
 x.bone.position.y+=.055;assert.equal(mark.update(),true);
 assert.ok(Math.abs(mark.group.position.y-first.y-.055)<1e-6);
 x.root.rotation.y=Math.PI;assert.equal(mark.update(),true);
 assert.ok(mark.group.position.z>0);
 assert.equal(attachOhioSurvivorMark(x.actor,x.profile,species),null);
 mark.dispose();assert.equal(mark.candidateEvidence(),null);
 assert.equal(mark.update(),false);
});
