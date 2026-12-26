import {confirmAdult} from "./tag-fixture.js";
import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species,regions,settle,hunts,rifles} from "../src/game.js";
import {habitat,express} from "../src/population.js";
import {survey,series,notePursuit,license,ghostReport,permitCost} from "../src/series.js";
import {plan,deploy,harvest} from "../src/free.js";
import {catalogue,records} from "../src/records.js";
import {finishOhio} from "./story-fixture.js";
import {pursuit,whiteBuck} from "../src/whiteGhost.js";

function start(){
  const s=fresh(),a=s.freeHunt;
  const w=habitat(a,7,regions[7],"7".repeat(32));
  const h=plan(s,"ohio",[],0);
  deploy(a,h);
  const record=w.regions[7].Whitetail[0], spec=h.species[0];
  record.born=-63;
  const genes=express(w,spec,record);
  harvest(a,h,confirmAdult(a,{record,spec,genes,zones:["Lungs"]}),97);
  return s;
}

test("past reports count once without changing money, progression or legacy saves",()=>{
  const empty=fresh();
  assert.equal(license(empty,species),false);
  assert.equal(pursuit(empty),undefined);
  const s=start(),a=s.freeHunt,old=JSON.stringify(s);
  assert.ok(series(s,species).earned>=permitCost);
  assert.equal(JSON.stringify(restore(old)),old);
  const cr=a.credits;
  assert.equal(license(s,species),true);
  assert.equal(license(s,species),false);
  assert.equal(a.credits,cr);
  assert.equal(pursuit(s),undefined);
  assert.equal(survey(a,1),true);
  assert.equal(survey(a,1),false);
  const oldBalance=series(s,species).balance;
  for(const site of [0,2,3])survey(a,site);
  assert.equal(series(restore(JSON.stringify(s)),species).balance,oldBalance+2);
  for(const h of hunts.slice(0,11))settle(s,h,Array(h.count).fill(["Lungs"]));
  assert.equal(series(s,species).balance,oldBalance+4);
  settle(s,hunts[10],[["Lungs"]]);
  assert.equal(series(s,species).balance,oldBalance+4);
  empty.freeHunt.field={white:true};
  assert.throws(()=>restore(JSON.stringify(empty)));
  a.field.survey=64;
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("a permit hunt is separate and cannot pay twice or unlock natural rarities",()=>{
  const s=start(),a=s.freeHunt;
  license(s,species);survey(a,1);survey(a,3);
  assert.equal(pursuit(s),undefined);
  finishOhio(a);
  a.stock.scope2=1;a.stock.range1=1;a.stock.tripod1=1;
  const wild=JSON.stringify(a.wildlife), h=pursuit(s),tc=series(s,species).balance;
  assert.ok(h && deploy(a,h));
  assert.equal(h.kit.length,3);
  const [buck,doe]=h.ghost.regions[7].Whitetail;
  const target={spec:h.species[0],record:buck,target:true,genes:whiteBuck(),zones:["Lungs"]};
  assert.equal(harvest(a,h,target,70),undefined);
  h.identified=true;
  assert.equal(harvest(a,h,{...target,target:false,record:doe},70),undefined);
  const previous=records(catalogue(s));
  const trophy=harvest(a,h,target,70);
  assert.equal(trophy.reward,2000);
  assert.equal(trophy.genes.coat,"Albino");
  assert.equal(trophy.genes.metrics.points,13);
  assert.equal(trophy.genes.form,"Non-typical");
  assert.equal(ghostReport(a),trophy);
  const result=records(catalogue(s));
  assert.equal(result.harvests,previous.harvests+1);
  assert.equal(result.counts.get("Permit legends"),1);
  assert.deepEqual(result.best,previous.best);
  assert.equal(series(s,species).balance,tc);
  assert.equal(harvest(a,h,{...target,paid:false},70),undefined);
  assert.equal(pursuit(s),undefined);
  assert.equal(JSON.stringify(a.wildlife),wild);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  const legacy=structuredClone(s);
  delete legacy.freeHunt.story;
  assert.deepEqual(restore(JSON.stringify(legacy)),legacy);
  assert.equal(pursuit(legacy),undefined);
  a.harvests.push(trophy);
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("real safari and reserve rosters can complete the multi-species and starter contracts",async()=>{
  const {genetics}=await import("../src/genetics.js");
  const s=fresh(),a=s.freeHunt;
  const missions=()=>series(restore(JSON.stringify(s)),species).tasks;
  const done=name=>missions().find(t=>t.title===name)?.done;
  for(const region of [0,1,2,3,4,5,"reserve"]){
    const h=plan(s,region,[],0);
    assert.ok(deploy(a,h));
    for(const spec of h.species){
      const genes=genetics(spec,"8".repeat(32),0,false,{month:9,months:96});
      const collect=()=>harvest(a,h,{spec,genes,zones:["Lungs"]},42);
      assert.ok(collect());
      if(region===2 && spec.name==="Crocodile"){
        assert.ok(collect());
        assert.equal(done("River giants"),false);
      }
    }
  }
  for(const title of ["Plains sampler","Spiral country","River giants","Desert sprint","Under the canopy","Northern quartet","Crown of palms"])
    assert.ok(done(title),title);
  assert.equal(done("First light"),false);
  assert.ok(license(s,species));
  assert.deepEqual(restore(JSON.stringify(s)),s);
});

test("optional Timber Repeater preserves both wallets, requires earned TC and never moves the standard unlocks",async()=>{
  const {repeater,repeaterCost,redeemRepeater}=await import("../src/series.js");
  const {buy,stats}=await import("../src/game.js");
  const s=fresh(),a=s.freeHunt;
  assert.equal(redeemRepeater(s,species),false);
  assert.equal(buy(a,repeater),false);
  assert.equal(buy(s,repeater),false);
  const {genetics}=await import("../src/genetics.js");
  for(const h of hunts){
    const genes=genetics(h.animal,"b".repeat(32),0,true);
    assert.ok(settle(s,h,Array(h.count).fill({genes,distance:20,zones:["Lungs"]})));
  }
  const before=structuredClone(s),initial=series(s,species).balance;
  assert.equal(redeemRepeater(s,species),true);
  assert.equal(redeemRepeater(s,species),false);
  assert.equal(license(s,species),false);
  assert.equal(series(s,species).balance,initial-repeaterCost);
  assert.deepEqual(a.gear.slice(0,5),before.freeHunt.gear);
  assert.equal(s.gun,before.gun);
  assert.deepEqual(s.gear,before.gear);
  assert.equal(a.credits,before.freeHunt.credits);
  assert.equal(stats(a).mag,7);
  assert.ok(plan(s,"ohio",[],repeater));
  assert.ok(plan(s,2,[],repeater));
  a.credits=10000;
  assert.ok(buy(a,0));
  assert.ok(buy(a,repeater,3));
  assert.equal(stats(a).silent,1);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  s.gear.push([0,0,0,0]);
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("permit and repeater can coexist without double spending or changing a legacy harvest",async()=>{
  const {redeemRepeater,repeaterCost,repeater}=await import("../src/series.js");
  const {genetics}=await import("../src/genetics.js");
  const s=start(),a=s.freeHunt,prior=structuredClone(a.harvests[0]);
  for(const h of hunts){
    const genes=genetics(h.animal,"b".repeat(32),0,true);
    settle(s,h,Array(h.count).fill({genes,distance:20,zones:["Lungs"]}));
  }
  const total=series(s,species).earned;
  assert.ok(license(s,species));
  assert.ok(redeemRepeater(s,species));
  assert.equal(series(s,species).balance,total-permitCost-repeaterCost);
  survey(a,1);survey(a,3);
  finishOhio(a);
  const h=pursuit(s);
  assert.equal(h.gun,repeater);
  assert.ok(deploy(a,h));
  h.identified=true;
  const record=h.ghost.regions[7].Whitetail[0];
  const hit=harvest(a,h,{spec:h.species[0],record,target:true,genes:whiteBuck(),zones:["Lungs"]},73);
  assert.equal(hit.gun,repeater);
  assert.deepEqual(restore(JSON.stringify(s)).freeHunt.harvests,[prior,hit]);
  const invalid=fresh();
  invalid.freeHunt.gear.push([0,0,0,0]);
  assert.throws(()=>restore(JSON.stringify(invalid)));
});

test("specialist rifles can be bought out of order without moving the repeater or career gear",async()=>{
  const {alder,bastion,specialists}=await import("../src/specialists.js");
  const {buy,stats}=await import("../src/game.js");
  const {redeemRepeater}=await import("../src/series.js");
  const state=fresh(),a=state.freeHunt;
  state.credits=a.credits=9000;
  state.xp=4000;
  assert.equal(buy(state,bastion),false);
  a.xp=specialists[bastion].xp-1;
  assert.equal(buy(a,bastion),false);
  assert.equal(a.credits,9000);
  a.xp++;
  assert.ok(buy(a,bastion));
  assert.equal(stats(a).mag,2);
  assert.deepEqual(a.gear.slice(5,7),[null,null]);
  assert.deepEqual(restore(JSON.stringify(state)),state);
  assert.ok(buy(a,alder));
  assert.equal(a.credits,3450);
  assert.equal(stats(a).mag,6);
  assert.ok(buy(a,alder,3));
  assert.equal(stats(a).silent,1);
  const gear=structuredClone(a.gear);
  assert.equal(redeemRepeater(state,species),false);
  const {genetics}=await import("../src/genetics.js");
  for(const h of hunts){
    const genes=genetics(h.animal,"b".repeat(32),0,true);
    assert.ok(settle(state,h,Array(h.count).fill({genes,distance:20,zones:["Lungs"]})));
  }
  assert.ok(redeemRepeater(state,species));
  assert.equal(a.gun,5);
  assert.deepEqual(a.gear.slice(6),gear.slice(6));
  assert.deepEqual(restore(JSON.stringify(state)),state);
  // Invalid slot means outside the current catalog, not a newly added weapon.
  while(a.gear.length<rifles.length)a.gear.push(null);
  a.gear.push([0,0,0,0]);
  assert.throws(()=>restore(JSON.stringify(state)));
});

test("specialist leads use the right region, rifle and hit count and pay once per contract",async()=>{
  const {alder,bastion}=await import("../src/specialists.js");
  const {remainingTargets}=await import("../src/series.js");
  const {buy}=await import("../src/game.js");
  const {genetics}=await import("../src/genetics.js");
  const state=fresh(),a=state.freeHunt;
  a.xp=2000;a.credits=9000;
  assert.ok(buy(a,alder)&&buy(a,bastion));
  function take(c,gun,name,zones=["Lungs"]){
    const h=plan(state,c,[],gun);
    assert.ok(deploy(a,h));
    const spec=h.species.find(s=>s.name===name);
    const genes=genetics(spec,"f".repeat(32));
    assert.ok(harvest(a,h,{spec,genes,zones},19));
  }
  const task=gun=>series(restore(JSON.stringify(state)),species).tasks.find(t=>t.gun===gun);
  take(0,0,"Gazelle");
  take(0,alder,"Gazelle",["Body","Lungs"]);
  assert.equal(task(alder).count,0);
  take(0,alder,"Gazelle");
  assert.equal(task(alder).done,true);
  take(1,bastion,"Buffalo");
  assert.equal(task(bastion).count,0);
  take(2,bastion,"Buffalo");
  take(2,bastion,"Buffalo");
  assert.deepEqual(remainingTargets(a,species,bastion),["Hippo"]);
  assert.equal(task(bastion).count,1);
  const before=series(state,species).earned;
  take(2,bastion,"Hippo");
  assert.equal(task(bastion).done,true);
  assert.equal(series(state,species).earned,before+3);
  take(2,bastion,"Hippo");
  assert.equal(series(state,species).earned,before+3);
  a.gear[alder]=null;
  assert.throws(()=>restore(JSON.stringify(state)));
});

test("Both sides keeps first observations across trips and credits a single completion",()=>{
  const s=fresh(),id=name=>species.findIndex(v=>v.name===name);
  const task=s=>series(s,species).tasks.find(t=>t.title==="Both sides");
  const seed="a".repeat(32);
  assert.equal(task(s).count,0);
  assert.equal(notePursuit(s.freeHunt,"quarry",id("Gazelle"),seed),true);
  const again=restore(JSON.stringify(s));
  assert.equal(task(again).count,1);
  assert.equal(series(again,species).balance,0);
  assert.equal(notePursuit(again.freeHunt,"quarry",id("Impala"),"f".repeat(32)),false);
  assert.equal(notePursuit(again.freeHunt,"hunter",id("Leopard"),"b".repeat(32)),true);
  const saved=restore(JSON.stringify(again));
  assert.match(task(saved).description,/Leopard bbbbbb · Gazelle aaaaaa/);
  assert.equal(notePursuit(saved.freeHunt,"hunter",id("Lion"),seed),false);
  assert.equal(series(saved,species).balance,2);
  assert.equal(saved.freeHunt.harvests.length,0);
  saved.freeHunt.field.pursuit.hunter.seed="<bad>";
  assert.throws(()=>restore(JSON.stringify(saved)));
});
