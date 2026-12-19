import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species,stats,buy,bystanders} from "../src/game.js";
import {catalogue} from "../src/records.js";
import {plan} from "../src/free.js";
import {series} from "../src/series.js";
import {trials,trialHunt,awardTrial} from "../src/trials.js";

function hit(h){
  return {genes:h.profile,bodyVersion:h.entry.body,zones:["Lungs"],date:123,distance:20,
    impacts:[{zone:"Lungs",path:[0],contact:[1,0,0],direction:[0,0,1],point:[0,1,0]}]};
}

test("trials lend equipment without touching inventory, story or regular contract progression",()=>{
  const s=fresh(),a=s.freeHunt,original=structuredClone(s);
  for(const entry of trials){
    const h=trialHunt(entry,regions);
    assert.ok(bystanders(h).every(spec=>spec.name===entry.guest&&regions[h.c].includes(spec)));
    if(entry.crossing){
      assert.equal(h.guestProfile.sex,"Female");
      assert.equal(h.guestProfile.seed,entry.guestSeed);
    }
    assert.equal(plan(s,h.c,[],h.gun),undefined);
    assert.equal(awardTrial(a,h,hit(h),species),undefined);
    assert.deepEqual(s,original);
    assert.equal(trialHunt(entry,regions).profile.seed,h.profile.seed);
  }
  for(const entry of trials){
    const h=trialHunt(entry,regions);
    h.confirmed=true;
    assert.equal(awardTrial(a,h,hit(trialHunt(trials.find(e=>e!==entry),regions)),species),undefined);
    assert.ok(awardTrial(a,h,hit(h),species));
    const saved=restore(JSON.stringify(s));
    const replay=trialHunt(entry,regions);
    replay.confirmed=true;
    assert.equal(awardTrial(saved.freeHunt,replay,hit(replay),species),undefined);
    assert.deepEqual(saved,s);
    assert.equal(plan(saved,h.c,[],h.gun),undefined);
    assert.deepEqual(series(saved,species),series(original,species));
  }
  assert.deepEqual(catalogue(s).map(e=>e.spec.name),["Gazelle","Hippo","Springbok"]);
  assert.equal(a.credits,870);
  assert.equal(a.xp,320);
  const {trials:won,...wallet}=a;
  assert.deepEqual(wallet,{...original.freeHunt,credits:870,xp:320});
  assert.equal(won.length,3);
});

test("first results survive purchases and renaming, corrupt or duplicate trial saves are rejected",()=>{
  const s=fresh(),a=s.freeHunt;
  const h=trialHunt(trials[0],regions);
  h.confirmed=true;
  a.xp=2900;a.credits=7000;
  assert.ok(buy(a,1));
  const gear=structuredClone(a.gear);
  const first=awardTrial(a,h,hit(h),species);
  assert.equal(a.gun,1);
  assert.deepEqual(a.gear,gear);
  first.nickname="Road watch";
  assert.ok(buy(a,h.gun));
  assert.ok(buy(a,h.gun,0));
  assert.ok(stats(a).power>stats({gear:[]},h.gun).power);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  for(const invalid of [null,[first,first],[{...first,gun:0}],[{...first,impacts:[]}],
    [{...first,reward:999}],[{...first,id:0}],[{...first,bodyVersion:"buck-1"}]]){
    a.trials=invalid;
    assert.throws(()=>restore(JSON.stringify(s)));
  }
});
