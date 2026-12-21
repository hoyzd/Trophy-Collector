import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {habitat,express,calendar,advance} from "../src/population.js";
import {annualHunt,preflightTags,availableTags,inspectionTicket} from "../src/ohioTags.js";
import {deploy,plan,harvest} from "../src/free.js";
import {recordInjury} from "../src/impact.js";
import {flush} from "../src/farm.js";
import {study} from "../src/v4HerdManagement.js";

function setup(){
  const s=fresh(),account=s.freeHunt,spec=regions[7][0];
  const w=habitat(account,7,regions[7],"6".repeat(32));
  const h=plan(s,"ohio",[],0);
  deploy(account,h);
  const buck=i=>{
    const record=w.regions[7].Whitetail[i];
    record.sex="Male";record.born=-63;
    return {spec,record,genes:express(w,spec,record),zones:["Lungs"],target:true};
  };
  return {s,account,w,h,buck};
}
const identify=(actor,tick=9,age=[4,8])=>study(actor.record,tick,{age,stage:"Hard",rack:[91,106]});
const load=s=>restore(JSON.stringify(s));

test("a multi-target shot reserves the full group or none with no side effects",()=>{
  const {s,account,h,buck}=setup(),a=buck(0),b=buck(1),c=buck(2);
  assert.ok(annualHunt(h));
  for(const key of ["contract","regional","ghost","trial","survey","hide"])
    assert.ok(!annualHunt({...h,[key]:true}));
  assert.ok(preflightTags(account,[a]).error);
  assert.equal(harvest(account,h,{...a,mode:"down"},25),undefined);
  for(const deer of [a,b,c])identify(deer);
  const before=structuredClone(s);
  assert.ok(preflightTags(account,[a,b,c]).error);
  assert.deepEqual(s,before);
  const {tickets}=preflightTags(account,[a,b]);
  for(const deer of [a,b]){
    deer.ticket=tickets.get(deer);deer.mode="down";
    assert.equal(harvest(account,h,deer,25).tag.kind,"trophy");
  }
  assert.equal(availableTags(load(s).freeHunt).remaining.trophy,0);
  assert.match(inspectionTicket(account,c.record),/0 left/);
  const locked=structuredClone(s);
  assert.ok(preflightTags(account,[c]).error);
  assert.ok(!harvest(account,h,{...c,mode:"down",ticket:a.ticket},25));
  assert.deepEqual(s,locked);
  const invalid=structuredClone(s);
  invalid.freeHunt.harvests[1].tag.identity=a.record.seed;
  assert.throws(()=>load(invalid));
  for(const r of account.harvests)delete r.tag;
  assert.deepEqual(load(s),s);
  assert.equal(availableTags(account).remaining.trophy,2);
});

test("pending flight counts once across saves, then settles against its original September year",()=>{
  const {s,account,w,h,buck}=setup(),a=buck(0);
  identify(a);
  const ticket=preflightTags(account,[a]).tickets.get(a);
  flush(a.record,w.seconds,4);
  const hit={zone:"Lungs",point:[0,0,0],contact:[0,0,0],direction:[1,0,0],path:[]};
  recordInjury({...a,ticket,hp:24,bleed:10,limp:.1,impacts:[hit],lastDistance:25},w.seconds,account.gun);
  const reloaded=load(s),wallet=reloaded.freeHunt,world=wallet.wildlife;
  const record=world.regions[7].Whitetail[0];
  assert.equal(availableTags(wallet).remaining.trophy,1);
  assert.equal(wallet.harvests.length,0);
  const bad=structuredClone(s);
  bad.freeHunt.wildlife.regions[7].Whitetail[0].injury.pendingTag.identity="3".repeat(32);
  assert.throws(()=>load(bad));
  advance(world,20*30-world.seconds,species);
  assert.deepEqual(load(reloaded),reloaded);
  assert.deepEqual(record.injury.genes,a.genes);
  assert.equal(record.injury.gun,account.gun);
  assert.ok(record.trip.fade>0);
  assert.equal(calendar(world).tick,20);
  const down={...a,record,mode:"down",genes:record.injury.genes};
  assert.ok(!harvest(wallet,{...h,contract:{}},down,25));
  assert.equal(wallet.harvests.length,0);
  const recovered=harvest(wallet,h,down,25);
  assert.deepEqual(recovered.tag,ticket);
  assert.equal(availableTags(wallet).remaining.trophy,2);
  assert.equal(wallet.credits,recovered.reward);
  assert.ok(!harvest(wallet,h,{...down,paid:false},25));
  assert.equal(wallet.harvests.length,1);
});

test("young and ambiguous ages stay protected and no single small rack qualifies",()=>{
  const {account,w,buck}=setup(),a=buck(0);
  identify(a,9,[0,2]);
  assert.ok(preflightTags(account,[a]).error);
  a.record.studies[0].age=[5,7];
  assert.equal(preflightTags(account,[a]).tickets.get(a).kind,"trophy");
  w.seconds=21*30;
  assert.ok(preflightTags(account,[a]).error);
  identify(a,21,[6,8]);
  assert.equal(preflightTags(account,[a]).tickets.get(a).kind,"management");
});
