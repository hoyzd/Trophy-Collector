import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {beginCase,evidence,cases,collectCase,champion,file,investigate,order,progress} from "../src/story.js";
import {license,survey,series} from "../src/series.js";
import {ready,pursuit} from "../src/whiteGhost.js";
import {finishOhio} from "./story-fixture.js";

test("all destinations have five ordered cases, immutable earned trophies and replay protection",()=>{
  let s=fresh();
  assert.deepEqual([...order].sort(),regions.map((_,i)=>i));
  for(const c of order){
    assert.equal(cases(c).length,5);
    for(const [slot,entry] of cases(c).entries()){
      const a=s.freeHunt;
      assert.equal(progress(a,c).stage,0);
      assert.equal(evidence(a,c,slot,entry.site),false);
      assert.ok(beginCase(a,c));
      assert.equal(beginCase(a,c),false);
      assert.equal(investigate(a,c,entry.answer),false);
      assert.equal(evidence(a,c,slot+1,entry.site),false);
      assert.ok(evidence(a,c,slot,entry.site));
      assert.equal(investigate(a,c,1-entry.answer),false);
      assert.ok(investigate(a,c,entry.answer));
      if(c===7&&slot===4)break;
      const h={regional:true,c,slot,gun:0},hit={zones:["Lungs"],distance:17};
      if(c!==7){
        const spec=regions[c].find(s=>s.name===entry.animal);
        assert.ok(spec,entry.name);
        hit.genes=champion(spec,c,slot);
      }
      assert.equal(collectCase(a,h,hit),undefined);
      h.confirmed=true;
      assert.ok(collectCase(a,h,hit));
      assert.equal(collectCase(a,h,hit),undefined);
      s=restore(JSON.stringify(s));
      assert.equal(file(s.freeHunt,c).trophies.length,slot+1);
    }
    assert.equal(progress(s.freeHunt,c).complete,c!==7);
  }
  assert.equal(series(s,species).earned,39);
  assert.equal(s.next,0);
  assert.equal(s.credits,0);
});
test("legacy permits cannot skip the story and historical White Ghost remains earned",()=>{
  const s=fresh(),a=s.freeHunt;
  finishOhio(a);survey(a,1);survey(a,3);
  assert.ok(license(s,species));
  assert.ok(ready(a));
  const f=file(a,7);
  f.stage=2;
  assert.equal(pursuit(s),undefined);
  f.stage=3;
  f.trophies.pop();
  assert.equal(pursuit(s),undefined);
  f.trophies.push(null);
  assert.throws(()=>restore(JSON.stringify(s)));
});

import {board} from "../src/board.js";
import {hunts,settle} from "../src/game.js";
test("every campaign has a mystery board and archived classic legends never occupy a regional plaque",()=>{
  const state=fresh();
  for(const c of order){
    const html=board(state,c);
    assert.equal(html.match(/class="medal"/g).length,5);
    assert.equal(html.match(/<span>\?<\/span>/g).length,5);
    assert.equal(html.includes("platePrint"),false);
    for(const e of cases(c))assert.equal(html.includes(e.name),false);
  }
  for(const h of hunts){
    assert.ok(settle(state,h,Array(h.count).fill({zones:["Lungs"],genes:{...champion(h.animal,h.c,0),score:160}})));
    if(!h.boss)continue;
    const old=JSON.stringify(state);
    const html=board(state,h.c,"classic");
    assert.equal(html.match(/class="medal"/g).length,5);
    assert.ok(html.includes(h.title)&&html.includes("0/5"));
    assert.equal(html.match(/<span>\?<\/span>/g).length,5);
    assert.ok(!html.includes("crown won"));
    assert.equal(html.split("caseSide")[0].includes(h.title),false);
    assert.equal(html.includes("NaN"),false);
    assert.ok(cases(h.c).some(e=>e.animal===h.animal.name));
    assert.equal(JSON.stringify(state),old);
    assert.equal(progress(state.freeHunt,h.c).index,0);
  }
});

test("only physical evidence readers require a choice",()=>{
  const entries=order.flatMap(cases);
  assert.equal(entries.filter(e=>e.options).length,2);
  for(const e of entries){
    assert.ok(e.intro&&e.event&&e.after);
    if(!e.camera&&!e.ledger){
      assert.equal(e.options,undefined);
      assert.equal(e.answer,undefined);
      continue;
    }
    assert.ok(e.clue&&e.options[e.answer]);
    assert.ok(e.options.length>=2);
    assert.equal(new Set(e.options).size,e.options.length);
    if(e.ledger){
      assert.equal(e.ledger.lots.length,e.options.length);
      const matches=e.ledger.lots.flatMap(([pen,ear],i)=>pen==="North"&&ear==="Left"?[i]:[]);
      assert.deepEqual(matches,[e.answer]);
      assert.match(e.tactic,new RegExp("Lot "+e.options[e.answer]));
    }
    if(e.camera)assert.deepEqual(e.options,e.camera.map(([time])=>time));
  }
});

test("versioned canid contacts survive restore while original illustrations remain unchanged",()=>{
  const state=fresh(),a=state.freeHunt;
  finishOhio(a);
  const old=JSON.stringify(state);
  assert.equal(JSON.stringify(restore(old)),old);
  const [,r,fox]=a.story[7].trophies;
  Object.assign(fox,{rig:"streak-1",contact:[7351,.2,.5,.3]});
  Object.assign(r,{rig:"scragg-1",contact:[120,.5,.4,.1]});
  assert.deepEqual(restore(JSON.stringify(state)),state);
  fox.rig=r.rig;
  assert.throws(()=>restore(JSON.stringify(state)));
  fox.rig="streak-1";
  assert.deepEqual(restore(JSON.stringify(state)),state);
  for(const [dog,brush] of [["scragg-2","streak-2"],["scragg-1","streak-2"],["scragg-2","streak-1"]]){
    r.rig=dog;fox.rig=brush;
    assert.deepEqual(restore(JSON.stringify(state)),state);
  }
  fox.rig="streak-2";
  r.rig="streak-3";
  assert.throws(()=>restore(JSON.stringify(state)));
  r.rig="scragg-2";
  for(const bad of [[7352,.5,.4,.1],[.5,0,1,0],[0,1,1,1],[4,'0',1,0],null]){
    r.contact=bad;
    assert.throws(()=>restore(JSON.stringify(state)));
  }
});
