import test from "node:test";
import assert from "node:assert/strict";
import { fauna, hunts, prices, fresh, buy, rifleXP, restore, settle, stats, rifleTiers } from "../src/game.js";
import { genetics, value } from "../src/genetics.js";
import { fieldValue, plan, harvest, deploy } from "../src/free.js";
import { fieldSupplies } from "../src/supplies.js";

test("simulated clean shots with no equipment",()=>{
  const gross=[];
  let legendary=0;
  for(let i=0;i<26000;i++){
    const spec=fauna[i%fauna.length];
    const g=genetics(spec,"simulation/"+i);
    if(g.tier===4) legendary++;
    gross.push(Math.round(value(fieldValue(spec,g),g)));
  }
  gross.sort((a,b)=>a-b);
  const median=gross[gross.length/2];
  const costs=Object.fromEntries(["blind1","stand1","Impala1","camera1"].map(id=>[
    id, Math.ceil(fieldSupplies.find(i=>i.id===id).price/median)
  ]));
  assert.ok(costs.blind1>=2 && costs.blind1<=5);
  assert.ok(costs.stand1<=6);
  assert.ok(legendary>=3 && legendary<=30);
  const campaign=hunts.reduce((n,h)=>n+h.pay*h.count,0);
  console.log({median,costs,legendary,secondRifle:Math.ceil(prices[1]/median),campaignBase:campaign});
});

test("both wallets enforce unlocks for new rifles and preserve older purchases", () => {
  const s = fresh();
  assert.deepEqual([...new Set(rifleTiers)], [0,1,2,3]);
  for (const wallet of [s, s.freeHunt]) {
    for (let i = 1; i < prices.length; i++) {
      wallet.credits = prices[i];
      wallet.xp = rifleXP[i] - 1;
      assert.equal(buy(wallet, i), false);
      assert.equal(wallet.credits, prices[i]);
      wallet.xp++;
      const previous = stats(wallet);
      assert.ok(buy(wallet, i));
      assert.ok(stats(wallet).power > previous.power);
      assert.equal(wallet.credits, 0);
    }
    wallet.xp = 0;
    wallet.credits = 12456;
    wallet.gear[4] = [2,3,1,1];
    wallet.gun = 0;
  }
  const loaded = restore(JSON.stringify(s));
  assert.deepEqual(loaded, s);
  for (const wallet of [loaded, loaded.freeHunt]) {
    assert.ok(buy(wallet, 4));
    assert.equal(wallet.credits, 12456);
    assert.ok(buy(wallet, 4, 0));
    assert.equal(wallet.gear[4][0], 3);
  }
});

test("trophy quality increases both earnings and XP without altering saved payouts", () => {
  const s = fresh(), a = s.freeHunt, h = plan(s,0,[],0);
  deploy(a,h);
  const spec = h.species[0], base = genetics(spec,"a".repeat(32));
  let lastCR = 0, lastXP = 0;
  for(let tier=0;tier<=4;tier++){
    const genes = {...base,tier,potential:tier}, before = a.xp;
    const report = harvest(a,h,{spec,genes,zones:["Lungs"]},30);
    assert.ok(report.reward > lastCR && a.xp-before > lastXP);
    lastCR = report.reward;
    lastXP = a.xp-before;
  }
  assert.equal(s.credits,0);
  assert.equal(s.xp,0);
  const result = settle(s,hunts[0],[{genes:base,zones:["Lungs"],distance:30}]);
  assert.ok(result.xp >= 100);
  const elite = settle(s,hunts[0],[{genes:{...base,tier:4,potential:4},zones:["Lungs"],distance:30}]);
  assert.ok(elite.xp > result.xp && elite.credits > result.credits);
  a.harvests[0].reward = 123;
  assert.deepEqual(restore(JSON.stringify(s)),s);
});
