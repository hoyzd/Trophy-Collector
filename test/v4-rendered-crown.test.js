import test from "node:test";
import assert from "node:assert/strict";
import {stampRenderedCrown,renderedCrown,immutableCrownPaths} from "../src/v4RenderedCrown.js";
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
