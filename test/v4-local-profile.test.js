import test from "node:test";
import assert from "node:assert/strict";
import {readLocalProfile,exportLocalProfile,installLocalProfile,saveKey,legacySaveKey} from "../src/v4LocalProfile.js";
const storage=(entries={})=>({data:{...entries},getItem(k){return this.data[k]??null},setItem(k,v){this.data[k]=v}});
const fresh=()=>({version:2,credits:0});
const restore=raw=>{const s=JSON.parse(raw);if(s.version!==2)throw Error("unsupported");return s};
test("a rejected save stays intact and can be exported byte for byte",()=>{
 const raw=' { "version": 3, "credits": 7350, "trophies": [1,2] } ';
 const disk=storage({[saveKey]:raw});let freshCalls=0;
 const p=readLocalProfile(disk,restore,()=>{freshCalls++;return fresh()});
 assert.equal(p.status,"recovery");assert.equal(p.state,null);assert.equal(freshCalls,0);
 assert.equal(exportLocalProfile(p,fresh()),raw);assert.equal(disk.getItem(saveKey),raw);
});
test("missing storage creates a new profile while read failures do not",()=>{
 assert.equal(readLocalProfile(storage(),restore,fresh).status,"new");
 const p=readLocalProfile({getItem(){throw Error("storage blocked")}},restore,fresh);
 assert.equal(p.status,"recovery");assert.equal(exportLocalProfile(p,fresh()),null);
});
test("prefer current data and do not silently fall back from an invalid current save",()=>{
 const disk=storage({[saveKey]:"invalid",[legacySaveKey]:'{"version":2,"credits":90}'});
 assert.equal(readLocalProfile(disk,restore,fresh).status,"recovery");
 delete disk.data[saveKey];
 const p=readLocalProfile(disk,restore,fresh);
 assert.equal(p.source,legacySaveKey);assert.equal(p.state.credits,90);
});
test("successful import persists and round trips before leaving recovery",()=>{
 const raw='{"version":2,"credits":400,"reports":[{"seed":"original"}]}';
 const disk=storage({[saveKey]:"old"}),p=installLocalProfile(disk,raw,restore);
 assert.equal(p.status,"ready");assert.deepEqual(readLocalProfile(disk,restore,fresh).state,p.state);
 assert.equal(p.state.reports[0].seed,"original");
});
test("rejected import or quota failure does not remove original data",()=>{
 const disk=storage({[saveKey]:"old"});
 assert.throws(()=>installLocalProfile(disk,"invalid",restore));
 assert.equal(disk.getItem(saveKey),"old");
 disk.setItem=()=>{throw Error("quota")};
 assert.throws(()=>installLocalProfile(disk,'{"version":2}',restore));
 assert.equal(disk.getItem(saveKey),"old");
});
test("normal export includes unsaved in-memory progress",()=>{
 const disk=storage({[saveKey]:'{"version":2,"credits":90}'});
 const p=readLocalProfile(disk,restore,fresh);
 p.state.credits=110;assert.equal(JSON.parse(exportLocalProfile(p,p.state)).credits,110);
});
