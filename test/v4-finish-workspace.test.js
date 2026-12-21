import test from "node:test";
import assert from "node:assert/strict";
import {finishWorkspace,renderFinishWorkspace,selectFinish,appearance,validFinishes} from "../src/v4ImmersionKit.js";
const a=()=>({gear:[[0,0,0,0]],harvests:[]});
test("locked cosmetic preview is read-only, and applying remains gated",()=>{
 const s=a(),before=JSON.stringify(s),v=finishWorkspace(s,0,"bronze");
 assert.equal(v.candidate.label,"Bronze scroll");assert.equal(v.candidate.remaining,30);
 assert.equal(v.candidate.eligible,false);assert.equal(v.candidate.appearance.pattern,"scroll");
 assert.match(renderFinishWorkspace(v),/data-action="customFinish:bronze" disabled/);
 assert.equal(selectFinish(s,0,"bronze"),false);assert.equal(JSON.stringify(s),before);
 assert.equal(finishWorkspace(s,8),null);
});
test("earned cosmetic applies only to selected weapon and original restores",()=>{
 const s=a();s.gear.push([0,0,0,0]);
 s.harvests=Array.from({length:5},(_,i)=>({gun:0,genes:{seed:(i+1).toString(16).padStart(32,"0")}}));
 const v=finishWorkspace(s,0,"slate");assert.equal(v.candidate.eligible,true);
 assert.equal(selectFinish(s,0,"slate"),true);assert.equal(appearance(s,0).label,"Slate & ebony");
 assert.equal(appearance(s,1),null);assert.equal(validFinishes(s,true),true);
 assert.equal(finishWorkspace(s,0,"original").candidate.appearance,null);
 assert.equal(selectFinish(s,0,"original"),true);assert.equal(s.finishes,undefined);
});
