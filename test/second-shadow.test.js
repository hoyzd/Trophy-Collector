import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore} from "../src/game.js";
import {books,secondShadow,startOpening,openingGate,reconcileOhioTrophies,openingReceipt} from "../src/ohioContracts.js";
import {selectedMission} from "../src/regionalHub.js";
import {beginCase,collectCase,cases,evidence,investigate} from "../src/story.js";

function win(s,i){
  const c=cases(7)[i],a=s.freeHunt;
  beginCase(a,7);evidence(a,7,i,c.site);investigate(a,7,c.answer);
  assert.ok(collectCase(a,{regional:true,confirmed:true,c:7,slot:i,gun:0},{zones:["Body"],distance:20}));
  reconcileOhioTrophies(s);
}
function enter(){
  const s=fresh();
  s.v4Campaign={version:1,legacyRegions:[],receipts:{ohio:{version:1,contracts:[],trophies:[]}}};
  for(const i of [0,1]){
    openingReceipt(s).contracts.push(...books[i].jobs.map(j=>j.id));
    assert.equal(startOpening(s,secondShadow[0].id,"field"),undefined);
    win(s,i);
  }
  return restore(JSON.stringify(s));
}
const proofs=[
  [{site:4},{site:5}],
  [{weather:"Cloudy",hour:8,site:1},{weather:"Mist",hour:8,site:1}],
  [{site:1,sex:"Male",points:5},{kind:"shed",site:1}],
  [{kind:"sighting"},{kind:"track",site:3},{kind:"track",site:4},{kind:"track",site:5}],
  [{kind:"harvest",sex:"Male",age:5},{kind:"harvest",sex:"Male",age:4}],
  [{kind:"harvest",site:2,hits:2},{kind:"harvest",site:2,hits:1}],
  [{kind:"harvest",site:3},{kind:"harvest",site:0},{kind:"harvest",site:5}],
  [{sex:"Female",site:0},{sex:"Female",site:1},{sex:"Male",site:0}]
];
const event=(props,i)=>({region:7,sessionId:"field",kind:"sighting",species:"Whitetail",id:"proof"+i,animalId:"deer"+i,...props});
test("Silver Streak needs eight field assignments and both halves of paired assignments in either order",()=>{
  let s=enter();
  for(const [i,job] of secondShadow.entries()){
    assert.match(openingGate(s,7),new RegExp(i+"/8"));
    assert.equal(selectedMission(s,7,0).id,job.id);
    const before=s.freeHunt.credits;
    const session=startOpening(s,job.id,"field");
    const [wrong,...steps]=proofs[i];
    assert.equal(session.submit(event(wrong,99)),undefined);
    for(const [j,step] of steps.entries()){
      const result=session.submit(event(step,j));
      if(j===steps.length-1)assert.equal(result.complete,true);
      else{
        assert.equal(result.complete,false);
        assert.equal(result.count,j+1);
        assert.equal(result.target,steps.length);
        if(job.steps)assert.deepEqual(result.remaining,[job.steps[0]]);
        if(i===3){
          assert.deepEqual(result.sites,[3,4].slice(0,j+1));
          assert.equal(session.submit(event(step,j+44)),undefined);
        }
        assert.equal(s.freeHunt.credits,before);
      }
    }
    assert.equal(s.freeHunt.credits,before+job.reward);
    assert.equal(startOpening(s,job.id,"replay"),undefined);
    s=restore(JSON.stringify(s));
  }
  assert.equal(openingGate(s,7),"");
  win(s,2);
  assert.deepEqual(openingReceipt(s).trophies,books.slice(0,3).map(b=>b.trophy));
  assert.deepEqual(restore(JSON.stringify(s)),s);
});
test("no reliance on mist or shed season and no carrying partial surveys across outings",()=>{
  const s=enter();
  for(const [i,proof] of [[1,{site:1,distanceM:40}],[2,{site:1,sex:"Male",points:6}]]){
    assert.ok(startOpening(s,secondShadow[i].id,"field").submit(event(proof,i)).complete);
  }
  const first=startOpening(s,secondShadow[7].id,"field");
  assert.equal(first.submit(event({site:0,sex:"Male"},1)).complete,false);
  const next=startOpening(restore(JSON.stringify(s)),secondShadow[7].id,"field");
  assert.deepEqual(next.submit(event({site:1,sex:"Female"},2)).remaining,["Crop field buck"]);
});
