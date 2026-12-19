import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions,species} from "../src/game.js";
import {habitat,advance} from "../src/population.js";
import {preference,needs,pressure,disturb,remember,position,flush,bed} from "../src/farm.js";
import {creekCenter,creekWidth} from "../src/landscape.js";

function setup(){
  const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"9".repeat(32));
  return {s,w,group:w.regions[7].Whitetail};
}

test("creek and field stops satisfy needs, interrupted visits do not",()=>{
  const {s,w,group:[buck,doe]}=setup();
  const water=preference(w,doe,w.seconds)[1];
  assert.ok(doe.trip.water);
  const {x,z}=position(doe.trip,w.seconds);
  assert.ok(Math.abs(z+creekCenter(x)+creekWidth(x)+.36)<.001);
  advance(w,5,species);
  assert.ok(needs(doe,w.seconds).thirst<.03 && needs(buck,w.seconds).hunger<.01);
  assert.ok(preference(w,doe,w.seconds)[1]<water);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  const other=setup(),spooked=other.group[1];
  flush(spooked,other.w.seconds,3);
  advance(other.w,5,species);
  assert.equal(spooked.drank,undefined);
  const tired=structuredClone(spooked);
  bed(tired,other.w.seconds);
  spooked.trip.speed=.7;
  bed(spooked,other.w.seconds);
  assert.ok(tired.trip.until>spooked.trip.until);
});

test("disturbance and individual memory survive reload and decay with played time",()=>{
  const {s,w,group}=setup(),a=group[0],at=w.seconds,plot=w.farm.plots[0];
  const weight=()=>preference(w,a,at)[0];
  const normal=weight();
  disturb(w,58);
  assert.ok(weight()<normal*.65);
  remember(a,at);
  assert.ok(weight()<normal*.07);
  disturb(w,90);
  assert.equal(pressure(plot,at),1);
  assert.equal(pressure(w.farm.plots[1],at),0);
  assert.deepEqual(restore(JSON.stringify(s)),s);
  for(const b of group)if(b.trip.site===0) b.trip={site:0,until:at};
  advance(w,30,species);
  assert.ok(!group.some(b=>b.trip.site===0&&b.trip.start!==undefined));
  advance(w,100,species);
  assert.equal(pressure(plot,w.seconds),0);
  const later=preference(w,a,at+245);
  delete a.memory;
  assert.deepEqual(later,preference(w,a,at+245));
  a.memory={site:2,at:w.seconds+1};
  assert.throws(()=>restore(JSON.stringify(s)));
});
