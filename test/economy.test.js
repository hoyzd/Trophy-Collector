import test from "node:test";
import assert from "node:assert/strict";
import { fauna, hunts, prices } from "../src/game.js";
import { genetics, value } from "../src/genetics.js";
import { fieldValue } from "../src/free.js";
import { fieldSupplies } from "../src/supplies.js";

test("simulated clean shots with no equipment",()=>{
  const gross=[];
  let legendary=0;
  for(let i=0;i<26000;i++){
    const spec=fauna[i%fauna.length];
    const g=genetics(spec,"simulation/"+i);
    if(g.tier===4) legendary++;
    gross.push(Math.round(value(fieldValue(spec),g)));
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
