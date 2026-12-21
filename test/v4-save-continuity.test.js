import test from "node:test";
import assert from "node:assert/strict";
import {readLocalProfile,persistLocalProfile,prepareProfileRelease,saveKey,legacySaveKey} from "../src/v4LocalProfile.js";
const storage=(entries={})=>({data:{...entries},writes:0,getItem(k){return this.data[k]??null},setItem(k,v){this.writes++;this.data[k]=v}});
const fresh=()=>({version:2,credits:0,freeHunt:{harvests:[]}});
const restore=raw=>{const s=JSON.parse(raw);if(s?.version!==2||!Number.isFinite(s.credits))throw Error("invalid");return s};
const load=d=>readLocalProfile(d,restore,fresh);
test("first launch persists an actual profile and later saves verify their bytes",()=>{
 const d=storage();let p=load(d),state=p.state;
 let result=persistLocalProfile(d,p,state,restore);assert.equal(result.ok,true);
 p=result.profile;state.credits=500;
 result=persistLocalProfile(d,p,state);assert.equal(result.ok,true);
 assert.equal(load(d).state.credits,500);assert.equal(d.writes,2);
 assert.equal(result.profile.raw,d.getItem(saveKey));
});
test("release flush saves latest progress without duplicate storage keys",()=>{
 const d=storage({[saveKey]:JSON.stringify(fresh())}),p=load(d);
 p.state.freeHunt.harvests.push({seed:"buck",score:198});p.state.credits=925;
 const result=prepareProfileRelease(d,p,p.state,restore);
 assert.equal(result.ok,true);assert.deepEqual(load(d).state,p.state);
 assert.deepEqual(Object.keys(d.data),[saveKey]);
 assert.equal(prepareProfileRelease(d,result.profile,p.state,restore).ok,true);
 assert.equal(d.writes,1);
});
test("stale game window cannot overwrite a newer or removed save",()=>{
 const d=storage({[saveKey]:JSON.stringify(fresh())}),p=load(d);
 d.data[saveKey]='{"version":2,"credits":800}';
 assert.equal(persistLocalProfile(d,p,p.state).reason,"changed");
 assert.equal(prepareProfileRelease(d,p,p.state,restore).ok,false);
 assert.equal(load(d).state.credits,800);
 delete d.data[saveKey];assert.equal(persistLocalProfile(d,p,p.state).reason,"changed");
 assert.equal(d.getItem(saveKey),null);assert.equal(d.writes,0);
});
test("invalid serialized state, write failure and silent storage failure block update",()=>{
 const raw=JSON.stringify(fresh()),d=storage({[saveKey]:raw}),p=load(d);
 p.state.credits=NaN;assert.equal(prepareProfileRelease(d,p,p.state,restore).reason,"invalid");
 p.state.credits=100;d.setItem=()=>{const e=Error("quota");e.name="QuotaExceededError";throw e};
 assert.equal(prepareProfileRelease(d,p,p.state,restore).reason,"quota");
 d.setItem=()=>{};assert.equal(prepareProfileRelease(d,p,p.state,restore).reason,"unverified");
 assert.equal(d.getItem(saveKey),raw);
});
test("recovery can update only while exact original bytes are readable and unchanged",()=>{
 const raw='{"version":3,"credits":999}',d=storage({[saveKey]:raw}),p=load(d);
 const r=prepareProfileRelease(d,p,null,restore);
 assert.equal(r.ok,true);assert.equal(r.recovery,true);assert.equal(d.writes,0);
 d.data[saveKey]="different";assert.equal(prepareProfileRelease(d,p,null,restore).ok,false);
 const missing=readLocalProfile({getItem(){throw Error()}},restore,fresh);
 assert.equal(prepareProfileRelease(d,missing,null,restore).ok,false);
});
test("new profile refuses to overwrite another session or legacy data",()=>{
 const d=storage(),p=load(d);d.data[legacySaveKey]=JSON.stringify(fresh());
 assert.equal(persistLocalProfile(d,p,p.state).reason,"changed");
 const old=load(d);assert.equal(old.source,legacySaveKey);
 assert.equal(persistLocalProfile(d,old,old.state,restore).ok,true);
 assert.equal(d.getItem(legacySaveKey),JSON.stringify(fresh()));
});

test("actual game restore accepts verified profiles and preserves unsupported original bytes",async()=>{
 const {fresh:gameFresh,restore:gameRestore}=await import("../src/game.js");
 const original=gameFresh();original.freeHunt.credits+=1234;
 const raw=JSON.stringify(original),d=storage({[saveKey]:raw});
 const p=readLocalProfile(d,gameRestore,gameFresh);
 assert.equal(p.status,"ready");
 p.state.freeHunt.credits+=25;
 const r=prepareProfileRelease(d,p,p.state,gameRestore);
 assert.equal(r.ok,true);
 assert.equal(gameRestore(d.getItem(saveKey)).freeHunt.credits,original.freeHunt.credits+25);
 const unsupported=' {"version":999,"credits":9876} ';
 d.data[saveKey]=unsupported;
 const recovery=readLocalProfile(d,gameRestore,gameFresh);
 assert.equal(recovery.status,"recovery");
 assert.equal(recovery.raw,unsupported);
 assert.equal(prepareProfileRelease(d,recovery,null,gameRestore).ok,true);
 assert.equal(d.getItem(saveKey),unsupported);
});
