import test from "node:test";
import assert from "node:assert/strict";
import {stampRenderedCrown,renderedCrown,immutableCrownPaths,workerCrownPaths} from "../src/v4RenderedCrown.js";
const species={name:"Whitetail"},genes={seed:"buck",stage:"Hard",year:2};
const path=(side=1)=>({side,kind:"Beam",radius:2,tip:.05,path:[[0,1,2],[12,8,15]]});
const root=(n)=>({children:Array.from({length:n},()=>({isMesh:true,geometry:{}}))});
test("successful renderer construction keeps immutable exact paths and identity",()=>{
 const r=root(1),p=path();
 assert.equal(stampRenderedCrown(r,species,genes,[p],{source:"loft"}),true);
 p.path[0][0]=900;
 const proof=renderedCrown(r,species,genes);
 assert.equal(proof.parts[0].path[0][0],0);
 assert.equal(Object.isFrozen(proof.parts[0].path[0]),true);
 assert.equal(renderedCrown(r,species,{...genes}),null);
 assert.equal(renderedCrown(r,{name:"Moose"},genes),null);
});
test("unbuilt, incomplete, and side-only geometry cannot prove a full trophy",()=>{
 const r=root(1);
 assert.equal(stampRenderedCrown(r,species,genes,[path(),path(-1)],{source:"loft"}),false);
 assert.equal(stampRenderedCrown(r,species,genes,[path()],{source:"loft",sideOnly:1}),true);
 assert.equal(renderedCrown(r,species,genes),null);
 assert.equal(renderedCrown(root(0),species,genes),null);
 assert.equal(immutableCrownPaths([{...path(),radius:NaN}]),null);
});
test("fused geometry checks actual side mesh count, not marker clouds",()=>{
 const r=root(2);r.children.push({isPoints:true,geometry:{}});
 assert.equal(stampRenderedCrown(r,species,genes,[path(),path(-1),{...path(),kind:"Tine"}],{source:"fused-sync"}),true);
 assert.equal(renderedCrown(r,species,genes).parts.length,3);
});

test("worker provenance is bound to exact species, season and transferred sides",()=>{
 const buffer={position:new Float32Array(9),normal:new Float32Array(9),color:new Float32Array(9),index:new Uint16Array(3)};
 const s={1:buffer,proof:{identity:"buck",species:"Whitetail",stage:"Hard",year:2,paths:[path()]}};
 assert.equal(workerCrownPaths(s,species,genes)[0].path[1][2],15);
 assert.equal(workerCrownPaths(s,species,{...genes,year:3}),null);
 assert.equal(workerCrownPaths(s,species,genes,1),null);
 assert.equal(workerCrownPaths({...s,1:undefined},species,genes),null);
 assert.equal(workerCrownPaths({1:buffer},species,genes),null);
 assert.equal(workerCrownPaths({...s,[-1]:buffer},species,genes),null);
});

test("replaced meshes or reordered focus markers invalidate crown evidence",()=>{
 const r=root(1),marker={isPoints:true,geometry:{}};
 r.children.unshift(marker);
 assert.equal(stampRenderedCrown(r,species,genes,[path()],{source:"fused-sync"}),true);
 assert.ok(renderedCrown(r,species,genes));
 r.children.reverse();
 assert.equal(renderedCrown(r,species,genes),null);
 r.children.reverse();
 assert.ok(renderedCrown(r,species,genes));
 r.children[1]={isMesh:true,geometry:{}};
 assert.equal(renderedCrown(r,species,genes),null);
});
test("position changes invalidate evidence while index-only LOD changes preserve it",()=>{
 const r=root(1),position={version:0};
 r.children[0].geometry={attributes:{position},index:{count:24}};
 assert.equal(stampRenderedCrown(r,species,genes,[path()],{source:"loft"}),true);
 r.children[0].geometry={attributes:{position},index:{count:12}};
 assert.ok(renderedCrown(r,species,genes));
 position.version++;
 assert.equal(renderedCrown(r,species,genes),null);
 assert.equal(stampRenderedCrown(r,species,genes,[path()],{source:"loft"}),true);
 r.children[0].geometry.attributes.position={version:1};
 assert.equal(renderedCrown(r,species,genes),null);
});
test("failed restamp removes old proof even if original objects remain",()=>{
 const r=root(1);
 assert.equal(stampRenderedCrown(r,species,genes,[path()],{source:"loft"}),true);
 assert.equal(stampRenderedCrown(r,species,genes,[path(),path(-1)],{source:"loft"}),false);
 assert.equal(renderedCrown(r,species,genes),null);
});
