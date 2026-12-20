import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {ohio} from "../src/farm.js";
import {plan,deploy,harvest} from "../src/free.js";
import {habitat,express} from "../src/population.js";
import {opening,openingReceipt,startOpening,completeOpening} from "../src/ohioContracts.js";
import {fieldSession,makeObserver,proves} from "../src/fieldContracts.js";
import {dossier,selectedMission} from "../src/regionalHub.js";
import {finishOhio} from "./story-fixture.js";
import {series,license} from "../src/series.js";
import {progress} from "../src/story.js";

const sight={kind:"observe",c:ohio,animal:"Whitetail",site:0,seed:"a"};
const hit={...sight,kind:"harvest"};
const examples=[
  sight,{...sight,site:1,sex:"Female"},{...sight,site:2,mode:"feeding"},
  {...sight,site:5},{...hit,sex:"Female",age:2},{...sight,site:4,meters:91.44},
  {...sight,sex:"Male",points:4},{...hit,site:3,hits:1}
];
test("all eight jobs require matching evidence, one reward and a restorable save",()=>{
  const state=fresh(),a=state.freeHunt;
  for(const [i,job] of opening.entries()){
    assert.equal(selectedMission(state,ohio,0).id,job.id);
    assert.equal(startOpening(a,job.id),job);
    const submit=fieldSession(job,j=>completeOpening(a,j));
    const example=examples[i],before=a.credits;
    for(const wrong of [{legend:"white"},{c:6},{animal:"Elk"},{kind:"optional"}])
      assert.equal(submit({...example,...wrong}),undefined);
    if(job.count){
      assert.equal(submit(example).complete,false);
      assert.equal(submit(example),undefined);
      assert.equal(a.credits,before);
    }
    assert.equal(submit({...example,seed:"b"}).complete,true);
    assert.equal(submit(example),undefined);
    assert.equal(startOpening(a,job.id),undefined);
    assert.equal(completeOpening(a,job),false);
    assert.equal(a.credits,before+job.reward);
    assert.deepEqual(restore(JSON.stringify(state)),state);
  }
  assert.equal(dossier(state,ohio).activities[0].done,8);
  assert.equal(progress(a,ohio).index,0);
  assert.equal(a.xp,320);
  assert.equal(state.next,0);
  assert.equal(state.credits,0);
});
test("a glance, a blocked ray, changing targets and partial facts cannot qualify",()=>{
  const job=opening[0],events=[];
  const scan=makeObserver(job,proof=>events.push(proof));
  const actor=seed=>({record:{seed},genes:{seed},spec:{name:"Whitetail"}});
  const a=actor("a"),b=actor("b");
  const ctx={c:7,site:0};
  scan(a,ctx,0);scan(a,ctx,.3);scan(null);scan(a,ctx,.7);
  scan(b,ctx,1);scan(b,ctx,1.35);
  assert.equal(events.length,0);
  scan(b,ctx,1.7);
  assert.equal(events.length,1);
  assert.equal(events[0].seed,"b");
  assert.equal(proves(opening[4].rules[0],{...hit,sex:"Female"}),false);
  assert.equal(proves(opening[5].rules[0],{...sight,site:4,meters:91.43}),false);
  assert.equal(proves(opening[7].rules[0],{...hit,site:3,hits:2}),false);
  assert.equal(proves(opening[6].rules[1],{...sight,kind:"shed"}),true);
});
test("adoption uses exact archival evidence once, preserves old trophies, permits, DNA and wallets",()=>{
  const state=fresh(),a=state.freeHunt;
  finishOhio(a);
  assert.ok(license(state,species));
  a.field.survey=63;
  const world=habitat(a,ohio,regions[ohio],"7".repeat(32));
  const spec=regions[ohio][0],record=world.regions[ohio].Whitetail[0];
  record.sex="Female";record.born=-50;
  const hunt=plan(state,"ohio",[],0);
  deploy(a,hunt);
  harvest(a,hunt,{spec,record,genes:express(world,spec,record),zones:["Lungs"]},12);
  const before=JSON.stringify(state),balance=series(state,species).balance;
  assert.deepEqual(openingReceipt(a).contracts,["ohio.margin","ohio.orchard"]);
  assert.equal(JSON.stringify(state),before);
  assert.equal(startOpening(a,"ohio.orchard"),undefined);
  startOpening(a,"ohio.creek");
  const copy=restore(JSON.stringify(restore(JSON.stringify(state))));
  assert.deepEqual(copy,state);
  assert.equal(series(copy,species).balance,balance);
  delete copy.freeHunt.campaignV4;
  assert.equal(JSON.stringify(copy),before);
  for(const contracts of [["ohio.margin","ohio.margin"],["fake"]]){
    a.campaignV4.ohio.contracts=contracts;
    assert.throws(()=>restore(JSON.stringify(state)));
  }
});
