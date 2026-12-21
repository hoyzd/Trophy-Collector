import test from "node:test";
import assert from "node:assert/strict";
import {validAmmoProfiles,ammoProfile,selectAmmoProfile,ammoStats,ammoOptions} from "../src/v4AmmoProfiles.js";
const wallet=()=>({gear:[[0,0,0,0],[0,0,0,0],null,null,null,null,null,null,[0,0,0,0]]});
test("default and legacy saves retain original stats",()=>{
 const a=wallet(),base={power:100,accuracy:50,mag:3,silent:0};
 assert.equal(validAmmoProfiles(a),true);assert.equal(ammoProfile(a,0),"standard");
 assert.deepEqual(ammoStats(base,ammoProfile(a,0)),base);assert.equal(a.ammoProfiles,undefined);
});
test("per-owned-rifle selections are independent and persist",()=>{
 const a=wallet();assert.equal(selectAmmoProfile(a,0,"precision"),true);assert.equal(selectAmmoProfile(a,1,"impact"),true);
 const p=JSON.parse(JSON.stringify(a));assert.ok(validAmmoProfiles(p));assert.equal(ammoProfile(p,0),"precision");assert.equal(ammoProfile(p,1),"impact");
 assert.equal(selectAmmoProfile(p,0,"standard"),true);assert.equal(selectAmmoProfile(p,1,"standard"),true);assert.equal(p.ammoProfiles,undefined);
});
test("fictional profiles trade game stats without changing base or magazine",()=>{
 const b={power:100,accuracy:95,mag:3,silent:0};
 assert.deepEqual(ammoStats(b,"precision"),{power:88,accuracy:99,mag:3,silent:0});
 assert.deepEqual(ammoStats(b,"impact"),{power:116,accuracy:87,mag:3,silent:0});
 assert.deepEqual(b,{power:100,accuracy:95,mag:3,silent:0});
});
test("unowned weapons, shotgun and invalid keys cannot use rifle profiles",()=>{
 const a=wallet();for(const g of [2,8,-1,99])assert.equal(selectAmmoProfile(a,g,"impact"),false);
 assert.equal(selectAmmoProfile(a,0,"__proto__"),false);
 for(const bad of [{"08":"impact"},{"8":"impact"},{"2":"impact"},{"0":"standard"},{"0":"unknown"}]){
  a.ammoProfiles=bad;assert.equal(validAmmoProfiles(a),false);
 }
});
test("picker exposes only static options and the active choice",()=>{
 const a=wallet();selectAmmoProfile(a,0,"impact");const options=ammoOptions(a,0);
 assert.ok(options.includes('value="impact" selected'));assert.equal((options.match(/ selected/g)||[]).length,1);
});
