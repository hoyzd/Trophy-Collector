import test from "node:test";
import assert from "node:assert/strict";
import {boltActionScopeExit,scopeBlocked,exactAgeLabel} from "../src/v4FieldHandling.js";
test("only existing bolt-action classes drop scope during cycling",()=>{
  for(const id of [0,1,2,3,4,6,7]){
    assert.equal(boltActionScopeExit(id),true);assert.equal(scopeBlocked(id,{cool:.2}),true);
  }
  for(const id of [5,8,9,-1,NaN]){
    assert.equal(boltActionScopeExit(id),false);assert.equal(scopeBlocked(id,{cool:.2}),false);
  }
});
test("every weapon blocks scope during reload, including lever and shotgun",()=>{
  for(let id=0;id<9;id++){
    assert.equal(scopeBlocked(id,{reload:.1}),true);
    assert.equal(scopeBlocked(id,{reload:0,cool:0}),false);
  }
});
test("show exact simulated months, including fawns, and stored age when no birth record",()=>{
  assert.equal(exactAgeLabel(4.1,50),"4 yr 2 mo");
  assert.equal(exactAgeLabel(0.8,10),"10 mo");
  assert.equal(exactAgeLabel(5,60),"5 yr");
  assert.equal(exactAgeLabel(0,0),"0 mo");
  assert.equal(exactAgeLabel(6.3),"6.3 yr");
  assert.equal(exactAgeLabel(undefined),"");
  assert.equal(exactAgeLabel(NaN,-1),"");
});
