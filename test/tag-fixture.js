// Arrange the same study, preflight and knockdown as a normal Ohio hunt.
// Recovery and settlement still run through the real game functions.
import assert from "node:assert/strict";
import {preflightTags} from "../src/ohioTags.js";
import {study} from "../src/v4HerdManagement.js";
import {calendar} from "../src/population.js";
export function confirmAdult(account,a){
  const age=Math.floor(a.genes.age);
  if(!a.record.studies)study(a.record,calendar(account.wildlife).tick,{
    age:[Math.max(0,age-1),age+2],stage:a.genes.stage??"None"
  });
  a.target=true;
  const plan=preflightTags(account,[a]);
  assert.ok(!plan.error,plan.error);
  a.ticket=plan.tickets.get(a);
  a.mode="down";
  return a;
}
