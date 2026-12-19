import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {channelWatch} from "../src/episodes.js";

test("a wake cannot grant a sighting, and breaking focus resets identification",()=>{
  const scene=new T.Scene();
  const a={legs:[]};
  for(const part of ["root","body","tail","neck","shadow"])a[part]=new T.Group();
  const watch=channelWatch(scene,a);
  const tick=n=>{for(let i=0;i<n;i++)watch.move(1/30)};
  const above={point:{y:.13}};
  tick(5);
  assert.equal(watch.accepts(a,above),false);
  for(let i=0;i<5;i++)assert.equal(watch.identify(a),false);
  tick(150);
  assert.ok(watch.accepts(a,above));
  assert.equal(watch.accepts(a,{point:{y:.01}}),false);
  assert.equal(watch.identify(a),false);
  assert.equal(watch.identify(a),false);
  watch.identify(null);
  assert.equal(watch.identify(a),false);
  assert.equal(watch.identify(a),false);
  assert.ok(watch.identify(a));
  tick(50);
  assert.equal(a.root.visible,false);
  tick(450);
  assert.equal(watch.accepts(a,above),false);
  watch.dispose();
  assert.equal(scene.children.length,0);
});

import {assignment} from "../src/episodes.js";
import {cases,beginCase,collectCase,investigate,evidence,champion} from "../src/story.js";
import {fresh,regions} from "../src/game.js";

test("Dead Water retains its encounter profile from the protected survey through the hunt",()=>{
  const state=fresh(),wallet=state.freeHunt;
  for(const slot of [0,1,2]){
    const entry=cases(2)[slot];
    beginCase(wallet,2);
    const survey=assignment(state,2);
    assert.ok(survey.survey);
    evidence(wallet,2,slot,entry.site);
    investigate(wallet,2,entry.answer);
    const hunt=assignment(state,2);
    if(slot===2){
      assert.deepEqual(survey.profile,hunt.profile);
      assert.equal(survey.boss,false);
      assert.ok(hunt.boss);
      assert.equal(collectCase(wallet,{...survey,confirmed:true},{distance:20,zones:["Body"],genes:survey.profile}),undefined);
    }else{
      const spec=regions[2].find(s=>s.name===entry.animal);
      assert.ok(collectCase(wallet,{...hunt,confirmed:true},{distance:20,zones:["Body"],genes:champion(spec,2,slot)}));
    }
  }
});

import {landing} from "../src/episodes.js";
import {animal} from "../src/models.js";

test("the dedicated crocodile swims, plants its feet, then hands off to the live hunt",()=>{
  const scene=new T.Scene();
  const ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  const spec=regions[2].find(s=>s.name==="Crocodile"),genes=champion(spec,2,2);
  let a;
  try{a=animal(scene,spec,true,genes)}
  finally{delete globalThis.document}
  Object.assign(a,{spec,genes,phase:1,mode:"watch",hurt:0,shadow:new T.Group()});
  const material=a.torso.material;
  const watch=channelWatch(scene,a,true);
  let prev;
  for(let i=0;i<180&&!watch.ashore;i++){
    assert.equal(watch.identify(a),false);
    watch.move(1/30);
    const p=a.root.position;
    if(prev)assert.ok(p.distanceTo(prev)<.12);
    else assert.ok(p.y<0 && p.z<-20);
    prev=p.clone();
    for(const l of a.legs)assert.ok(l.foot.getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite));
  }
  assert.equal(watch.ashore,true);
  assert.equal(watch.identify(null),false);
  assert.ok(watch.identify(a));
  assert.equal(a.shadow.visible,true);
  assert.ok(a.root.position.equals(new T.Vector3(landing.x,0,landing.z)));
  assert.ok(a.legs.every(l=>l.rotation.x===0));
  a.mode="charge";
  a.root.position.x+=2;
  watch.move(.1);
  assert.equal(a.root.position.x,landing.x+2);
  assert.equal(a.mode,"charge");
  watch.dispose();
  assert.equal(a.torso.material,material);
  a.dispose();
});
