import assert from "node:assert/strict";
import test from "node:test";
import {fresh,hunts,stats,upgradeStep} from "../src/game.js";
import {dossier,recommendations,selectedMission} from "../src/regionalHub.js";
import {marsh} from "../src/specialists.js";

test("the atlas uses existing progress gates and counts every completed classic hunt once",()=>{
  const save=fresh();
  const first=selectedMission(save,0,0);
  assert.equal(first.route,"hunt0");
  assert.equal(first.gate,"");
  assert.ok(selectedMission(save,0,0,"classic1").gate);
  assert.equal(dossier(save,1).locked,true);
  assert.equal(selectedMission(save,1,2).gate,undefined);
  save.next=11;
  const d=dossier(save,0);
  // The original finale counts toward regional completion once.
  assert.equal(d.earned,11);
  assert.equal(d.activities[0].done,11);
  assert.equal(d.activities[1].done,0);
  assert.deepEqual(d.activities[1].entries.map(e=>e.id),["trophy"]);
  assert.equal(selectedMission(save,0,0,"classic10").gate,"");
  assert.equal(dossier(save,1).locked,false);
  assert.ok(dossier(save,6).activities.every(a=>a.id!==0));
});

test("recommended power reads the right wallet and remains advisory",()=>{
  const save=fresh();save.next=22;
  const c=2, mission=selectedMission(save,c,0);
  assert.equal(mission.route,"hunt22");
  assert.equal(mission.gate,"");
  assert.equal(recommendations(save,c,mission)[0].status,"low");
  save.gear[0][0]=2;
  const row=recommendations(save,c,mission)[0];
  assert.equal(row.actual,stats(save).power);
  assert.equal(row.status,"good");
  assert.equal(row.desired,hunts[22].hp);
  assert.equal(stats(save).power,100+2*upgradeStep[0]);
});

test("Ohio optics follow the weapon mount and trial ammo uses the loaned load",()=>{
  const save=fresh(),wallet=save.freeHunt;
  wallet.stock.scope1=wallet.stock.scope2=1;
  wallet.mounts={0:""};
  const ohio=selectedMission(save,7,2);
  const scope=()=>recommendations(save,7,ohio).find(r=>r.kind==="scope");
  assert.equal(scope().actual,"4×");
  wallet.mounts[0]="scope1";
  assert.equal(scope().actual,"9×");
  assert.equal(scope().status,"good");
  const trial=selectedMission(save,3,4);
  assert.equal(trial.gun,marsh);
  const load=recommendations(save,3,trial).find(r=>r.kind==="load");
  assert.equal(load.actual,"Buckshot");
  assert.equal(load.status,"good");
  const contract=dossier(save,3).activities.find(a=>a.id===5).entries.find(e=>e.required===marsh);
  assert.ok(contract.gate.includes("requires"));
  wallet.gear[marsh]=[0,0,0,0];
  assert.ok(!dossier(save,3).activities.find(a=>a.id===5).entries.find(e=>e.required===marsh).gate);
});
