import assert from "node:assert/strict";
import test from "node:test";
import {fresh,restore,buy,stats} from "../src/game.js";
import {plan,deploy,harvest} from "../src/free.js";
import {genetics} from "../src/genetics.js";
import {marsh} from "../src/specialists.js";
import {shells,groupContacts,shellEffect} from "../src/shells.js";

const load=s=>restore(JSON.stringify(s));
test("Marsh ownership stays optional and separate from career equipment",()=>{
  const s=fresh(),a=s.freeHunt;
  assert.deepEqual(load(s),s);
  s.xp=a.xp=809;
  s.credits=a.credits=2150;
  assert.equal(buy(a,marsh),false);
  s.xp=a.xp=810;
  assert.equal(buy(s,marsh),false);
  a.shell="buck";
  assert.throws(()=>load(s));
  delete a.shell;
  assert.ok(buy(a,marsh));
  assert.equal(a.credits,0);
  assert.equal(stats(a).power,182);
  assert.equal(plan(s,"ohio",[],marsh).shell,"slug");
  assert.deepEqual(load(s),s);
  a.credits=5000;
  assert.equal(buy(a,marsh,3),false);
  a.shell="buck";
  assert.equal(stats(a).power,266);
  assert.ok(buy(a,marsh,0));
  assert.equal(stats(a).power,298);
  assert.deepEqual(load(s),s);
  a.shell="invalid";
  assert.throws(()=>load(s));
});

test("Shell contacts divide power between hits and misses and group by animal",()=>{
  const [first,second]=[{},{}];
  let n=0;
  const groups=groupContacts(shells.buck.pattern,(x,y)=>{
    if(n===0)assert.equal(Math.hypot(x,y),0);
    else assert.ok(Math.abs(Math.hypot(x,y)-.016)<1e-8);
    if(++n>4)return;
    return {actor:n===4?second:first,zone:n===1?"Heart":"Body"};
  });
  assert.equal(n,7);
  assert.equal(groups.size,2);
  assert.equal(groups.get(first).length,3);
  const effect=shellEffect(groups.get(first),7);
  assert.equal(groups.get(first).at(-1).zone,"Heart");
  assert.equal(effect.severity,(.41+.41+1.65)/7);
  assert.equal(shellEffect(groups.get(second),7).severity,.41/7);
  assert.deepEqual(shellEffect([{zone:"Lungs"}],shells.slug.pattern.length),{severity:1,bleed:6});
  assert.equal(shellEffect(Array(7).fill({zone:"Lungs"}),7).severity,1);
});

test("One Free Hunt award and original shell survive switching loads and restoring",()=>{
  const s=fresh(),a=s.freeHunt;
  a.xp=810;a.credits=2150;
  assert.ok(buy(a,marsh));
  a.shell="buck";
  const h=plan(s,0,[],marsh);
  assert.ok(deploy(a,h));
  const spec=h.species[0];
  const animal={spec,genes:genetics(spec,"a".repeat(32)),zones:["Body","Lungs"]};
  const r=harvest(a,h,animal,26);
  assert.equal(harvest(a,h,animal,26),undefined);
  assert.equal(a.credits,r.reward);
  assert.equal(a.harvests.length,1);
  a.shell="slug";
  assert.equal(load(s).freeHunt.harvests[0].shell,"buck");
  delete r.shell;
  assert.throws(()=>load(s));
});

test("Two loads requires each species with its own shell and credits the contract once",async()=>{
  const {species}=await import("../src/game.js");
  const {remainingTargets,series}=await import("../src/series.js");
  const s=fresh(),a=s.freeHunt;
  a.xp=810;a.credits=2150;
  assert.ok(buy(a,marsh));
  const take=(name,shell)=>{
    a.shell=shell;
    const h=plan(s,3,[],marsh);
    assert.ok(deploy(a,h));
    const spec=h.species.find(v=>v.name===name);
    harvest(a,h,{spec,genes:genetics(spec,"e".repeat(32)),zones:["Lungs"]},20);
  };
  take("Springbok","slug");
  take("Oryx","buck");
  assert.deepEqual(remainingTargets(a,species,marsh),["Springbok","Oryx"]);
  take("Oryx","slug");
  assert.deepEqual(remainingTargets(a,species,marsh),["Springbok"]);
  const before=series(s,species).earned;
  take("Springbok","buck");
  assert.equal(series(load(s),species).earned,before+3);
  take("Springbok","buck");
  assert.equal(series(load(s),species).earned,before+3);
});
