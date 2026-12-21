import test from "node:test";
import assert from "node:assert/strict";
import {species} from "../src/game.js";
import {trophyScoreCutoffs,trophyTier} from "../src/genetics.js";
test("revision-specific thresholds are independent of legacy scores",()=>{
 for(const spec of species)for(const sex of ["Male","Female"]){
  const g={version:2,generatorVersion:2,sex,maturity:1,tier:0,score:0},entry={spec,g};
  const cut=trophyScoreCutoffs(spec,g);if(!cut){assert.equal(trophyTier({...entry,g:{...g,tier:4,score:9999}}),3);continue;}
  assert.ok(cut[0]<cut[1]&&cut[1]<cut[2]);
  for(const [i,v] of cut.entries()){g.score=v;assert.equal(trophyTier(entry),5+i);}
  assert.deepEqual(trophyScoreCutoffs(spec,{...g,generatorVersion:undefined,mutationVersion:1}),cut);
 }
 assert.notDeepEqual(trophyScoreCutoffs({name:"Lion"},{sex:"Male",generatorVersion:2}),trophyScoreCutoffs({name:"Lion"},{sex:"Male"}));
});
