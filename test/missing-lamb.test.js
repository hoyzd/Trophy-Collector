import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore} from "../src/game.js";
import {opening,missingLamb,startOpening,openingGate,reconcileOhioTrophies,openingReceipt} from "../src/ohioContracts.js";
import {board} from "../src/board.js";
import {dossier,selectedMission} from "../src/regionalHub.js";
import {beginCase,collectCase,cases,evidence,investigate} from "../src/story.js";

function win(a,i){
  const c=cases(7)[i];
  beginCase(a,7);evidence(a,7,i,c.site);investigate(a,7,c.answer);
  assert.ok(collectCase(a,{regional:true,confirmed:true,c:7,slot:i,gun:0},{zones:["Body"],distance:20}));
}
const sight={id:"one",kind:"sighting",region:7,animalId:"buck",species:"Whitetail",sessionId:"outing"};
const recovered={...sight,kind:"harvest"};
const examples=[
  [{...sight,site:3},{site:2}],
  [{...sight,site:4},{site:1}],
  [{...sight,site:1,kind:"track"},{kind:"sighting"}],
  [{...sight,site:2,hour:16},{hour:15.9}],
  [{...recovered,site:3},{kind:"sighting"}],
  [{...recovered,site:1,distanceM:59},{distanceM:60}],
  [{...recovered,site:2,age:3,sex:"Female"},{age:1}],
  [{...sight,site:4,cameraSites:[0,4]},{cameraSites:[4,4]}]
];
function afterBook(){
  const s=fresh();
  s.v4Campaign={version:1,legacyRegions:[],receipts:{ohio:{version:1,contracts:opening.map(j=>j.id),trophies:[]}}};
  return restore(JSON.stringify(s));
}
test("no bypass from equipment, money or archived reports, and only verified chapter progress earns Scragg",()=>{
  let s=afterBook();
  s.freeHunt.credits=500000;
  assert.equal(startOpening(s,missingLamb[0].id,"outing"),undefined);
  win(s.freeHunt,0);
  reconcileOhioTrophies(s);
  assert.deepEqual(openingReceipt(s).trophies,["ohio.copper-king"]);
  for(const [i,job] of missingLamb.entries()){
    assert.match(openingGate(s,7),new RegExp(i+"/8"));
    assert.equal(selectedMission(s,7,1).route,"atlasBook");
    assert.equal(selectedMission(s,7,0).id,job.id);
    assert.doesNotMatch(board(s,7),/data-action="casePlay"/);
    assert.equal(dossier(s,7).activities[0].done,i);
    const session=startOpening(s,job.id,"outing");
    const [example,incorrect]=examples[i],credits=s.freeHunt.credits;
    assert.equal(session.submit({...example,...incorrect}),undefined);
    if(job.objective.requirements[0].count>1){
      assert.equal(session.submit(example).complete,false);
      assert.equal(session.submit({...example,id:"other-angle"}),undefined);
      assert.equal(s.freeHunt.credits,credits);
    }
    assert.equal(session.submit({...example,id:"next",animalId:"two"}).complete,true);
    assert.equal(s.freeHunt.credits,credits+job.reward);
    assert.equal(startOpening(s,job.id,"replay"),undefined);
    s=restore(JSON.stringify(s));
  }
  assert.equal(openingGate(s,7),"");
  assert.match(board(s,7),/Start mission/);
  win(s.freeHunt,1);
  const balance=s.freeHunt.credits;
  reconcileOhioTrophies(s);reconcileOhioTrophies(s);
  assert.deepEqual(openingReceipt(s).trophies,["ohio.copper-king","ohio.scragg"]);
  assert.equal(s.freeHunt.credits,balance);
  assert.deepEqual(restore(JSON.stringify(s)),s);
});
test("legacy case stays accessible, unrelated optional awards cannot substitute and protected hits fail",()=>{
  const s=fresh();
  win(s.freeHunt,0);
  assert.match(board(s,7),/Start mission/);
  const job=missingLamb[0];
  assert.equal(startOpening(s,job.id,"outing"),undefined);
  const x=afterBook();
  win(x.freeHunt,0);reconcileOhioTrophies(x);
  const session=startOpening(x,job.id,"outing");
  assert.equal(session.submit({...recovered,site:3}).failed,true);
  assert.equal(session.submit({...sight,site:3}),undefined);
  assert.equal(openingReceipt(x).contracts.length,8);
  openingReceipt(x).trophies.push("ohio.white-ghost");
  assert.throws(()=>restore(JSON.stringify(x)));
});
