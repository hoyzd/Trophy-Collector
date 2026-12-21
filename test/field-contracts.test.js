import {confirmAdult} from "./tag-fixture.js";
import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {ohio} from "../src/farm.js";
import {plan,deploy,harvest} from "../src/free.js";
import {habitat,express} from "../src/population.js";
import {opening,openingGate,openingReceipt,startOpening,reconcileOhioTrophies,definitions} from "../src/ohioContracts.js";
import {createFieldEvidence} from "../src/v4FieldEvidence.js";
import {regionalProgress} from "../src/v4RegionalProgression.js";
import {matches} from "../src/v4Objectives.js";
import {dossier,selectedMission} from "../src/regionalHub.js";
import {finishOhio} from "./story-fixture.js";
import {series,license} from "../src/series.js";
import {board} from "../src/board.js";
import {beginCase,progress} from "../src/story.js";

const sight={kind:"sighting",region:ohio,species:"Whitetail",site:0,animalId:"a",id:"event",sessionId:"trip"};
const hit={...sight,kind:"harvest"};
const examples=[
  sight,{...sight,site:1,sex:"Female"},{...sight,site:2,mode:"feeding"},
  {...sight,site:5},{...hit,sex:"Female",age:2},{...sight,site:4,distanceM:91.44},
  {...sight,sex:"Male",points:4},{...hit,site:3,hits:1}
];
test("all eight jobs require matching evidence, one reward and a restorable save",()=>{
  const state=fresh(),a=state.freeHunt;
  for(const [i,job] of opening.entries()){
    assert.equal(selectedMission(state,ohio,0).id,job.id);
    const {submit}=startOpening(state,job.id,"trip");
    const example=examples[i],before=a.credits;
    for(const wrong of [{legend:"white"},{region:6},{species:"Elk"},{sessionId:"past"},{kind:"optional"}])
      assert.equal(submit({...example,...wrong}),undefined);
    if(job.objective.requirements[0].count>1){
      assert.equal(submit(example).complete,false);
      assert.equal(submit(example),undefined);
      assert.equal(a.credits,before);
    }
    assert.equal(submit({...example,animalId:"b",id:"second"}).complete,true);
    assert.equal(submit(example),undefined);
    assert.equal(startOpening(state,job.id,"replay"),undefined);
    assert.equal(a.credits,before+job.reward);
    assert.deepEqual(restore(JSON.stringify(state)),state);
  }
  assert.equal(dossier(state,ohio).activities[0].done,8);
  assert.equal(progress(a,ohio).index,0);
  assert.equal(a.xp,320);
  assert.equal(state.next,0);
  assert.equal(state.credits,0);
  const r=()=>state.v4Campaign.receipts.ohio;
  assert.deepEqual(r().trophies,[]);
  finishOhio(a);
  const wallet=a.credits;
  reconcileOhioTrophies(state);
  reconcileOhioTrophies(state);
  assert.deepEqual(r().trophies,["ohio.copper-king"]);
  assert.equal(regionalProgress(definitions[0],r()).complete,false);
  assert.equal(a.credits,wallet);
  assert.deepEqual(restore(JSON.stringify(state)),state);
});
test("a glance, a blocked ray, changing targets and partial facts cannot qualify",()=>{
  const events=[];
  const field=createFieldEvidence({region:ohio,world:{seconds:5,farm:{site:0}},sessionId:"trip",
    readConditions:()=>({hour:7,weather:"Clear"}),emit:proof=>events.push(proof)});
  const scan=(actor,ctx,time)=>field.observe(actor,20,time,!!ctx);
  const actor=seed=>({record:{seed},genes:{seed},spec:{name:"Whitetail"}});
  const a=actor("a"),b=actor("b");
  const ctx={c:7,site:0};
  scan(a,ctx,0);scan(a,ctx,.3);scan(null);scan(a,ctx,.7);
  scan(b,ctx,1);scan(b,ctx,1.35);
  assert.equal(events.length,0);
  scan(b,ctx,1.7);
  assert.equal(events.length,1);
  assert.equal(events[0].animalId,"b");
  const proves=(i,event)=>matches(event,opening[i].objective.requirements[0].where);
  assert.equal(proves(4,{...hit,sex:"Female"}),false);
  assert.equal(proves(5,{...sight,site:4,distanceM:91.43}),false);
  assert.equal(proves(7,{...hit,site:3,hits:2}),false);
  assert.equal(startOpening(fresh(),opening[6].id,"trip").submit({...sight,kind:"shed"}).complete,true);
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
  harvest(a,hunt,confirmAdult(a,{spec,record,genes:express(world,spec,record),zones:["Lungs"]}),12);
  const before=JSON.stringify(state),balance=series(state,species).balance;
  assert.deepEqual(openingReceipt(state).contracts,["ohio.margin","ohio.orchard"]);
  assert.equal(JSON.stringify(state),before);
  assert.equal(startOpening(state,"ohio.orchard","trip"),undefined);
  startOpening(state,"ohio.creek","trip");
  const copy=restore(JSON.stringify(restore(JSON.stringify(state))));
  assert.deepEqual(copy,state);
  assert.equal(series(copy,species).balance,balance);
  delete copy.v4Campaign;
  assert.equal(JSON.stringify(copy),before);
  for(const contracts of [["ohio.margin","ohio.margin"],["fake"]]){
    state.v4Campaign.receipts.ohio.contracts=contracts;
    assert.throws(()=>restore(JSON.stringify(state)));
  }
});

test("both menus enforce the survey gate without re-locking active legacy cases",()=>{
  const state=fresh();
  state.credits=state.freeHunt.credits=900000;
  assert.match(openingGate(state,ohio),/0\/8/);
  assert.equal(openingGate(state,6),"");
  assert.equal(selectedMission(state,ohio,1).route,"atlasBook");
  assert.doesNotMatch(board(state,ohio),/data-action="casePlay"/);
  beginCase(state.freeHunt,ohio);
  const active=restore(JSON.stringify(state));
  assert.equal(openingGate(active,ohio),"");
  assert.match(board(active,ohio),/Resume survey/);
});
test("draft migration is idempotent and trophy credit requires an actual award",()=>{
  const state=fresh();
  const record={version:1,contracts:opening.slice(1).map(c=>c.id),trophies:[]};
  state.freeHunt.campaignV4={ohio:record};
  const save=restore(JSON.stringify(state));
  assert.match(openingGate(save,ohio),/7\/8/);
  assert.deepEqual(save.v4Campaign.receipts.ohio,record);
  assert.deepEqual(restore(JSON.stringify(save)),save);
  assert.ok(startOpening(save,"ohio.margin","trip").submit(sight).complete);
  assert.equal(openingGate(save,ohio),"");
  assert.match(board(save,ohio),/Start mission/);
  const copy=restore(JSON.stringify(save));
  assert.equal(copy.freeHunt.credits,80);
  assert.equal(openingReceipt(copy).contracts.length,8);
  copy.v4Campaign.receipts.ohio.trophies=["ohio.copper-king"];
  assert.throws(()=>restore(JSON.stringify(copy)));
});
