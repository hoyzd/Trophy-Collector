import test from "node:test";
import assert from "node:assert/strict";
import {Vector3} from "../vendor/three.module.min.js";
import {stalking,openLane,pursuitRole,predatorHungry} from "../src/predators.js";
import {species,alarm} from "../src/game.js";

function actor(name,x){
  return {spec:species.find(s=>s.name===name),root:{position:new Vector3(x,0,-14)},
    mode:"walk",temper:.5,expires:90,genes:{maturity:1}};
}

test("different cats approach eligible prey, scatter a group and recover",()=>{
  const runs=[];
  for(const [name,prey] of [["Cheetah","Springbok"],["Lion","Gazelle"],["Leopard","Duiker"]]){
    const cat=actor(name,-7),a=actor(prey,0),near=actor(prey,1),far=actor(prey,9);
    const herd=[a,near,far,cat];
    stalking(herd,1,[]);
    assert.equal(cat.stalk.prey,a);
    assert.ok(cat.stalk.pace<1.5);
    cat.root.position.x=-3.5;
    stalking(herd,2,[]);
    assert.ok(cat.stalk.rush);
    runs.push(cat.stalk.pace);
    assert.deepEqual(herd.map(b=>b.mode),["trot","trot","walk","trot"]);
    assert.equal(a.dir,1);
    stalking(herd,4,[]);
    assert.equal(cat.mode,"watch");
    assert.equal(cat.stalk,undefined);
    stalking(herd,5,[]);
    assert.equal(cat.stalk,undefined);
  }
  assert.ok(runs[0]>runs[1]&&runs[1]>runs[2]);
});

test("trunks and rocks block an approach, including after it starts",()=>{
  const cat=actor("Lion",-7),a=actor("Impala",0),herd=[cat,a];
  const rock=[{x:-3,z:-14,r:.76}];
  assert.equal(openLane(cat,a,rock),false);
  stalking(herd,1,rock);
  assert.equal(cat.stalk,undefined);
  stalking(herd,2,[{x:1,z:-14,r:.35}]);
  assert.equal(cat.stalk.prey,a);
  stalking(herd,3,rock);
  assert.equal(cat.stalk,undefined);
  assert.equal(a.mode,"walk");
});

test("young cats, large game, injuries and gunshot reactions take priority",()=>{
  const cat=actor("Leopard",-6),a=actor("Impala",0),herd=[cat,a];
  cat.genes.maturity=.35;
  stalking(herd,0,[]);
  assert.equal(cat.stalk,undefined);
  cat.genes.maturity=1;
  stalking([cat,actor("Kudu",0),actor("Buffalo",2)],1,[]);
  assert.equal(cat.stalk,undefined);
  a.bleed=1;
  stalking(herd,2,[]);
  assert.equal(cat.stalk,undefined);
  a.bleed=0;
  stalking(herd,3,[]);
  assert.equal(cat.stalk.prey,a);
  alarm(cat,false);
  alarm(a,false);
  stalking(herd,4,[]);
  assert.equal(cat.stalk,undefined);
  assert.deepEqual([cat.mode,a.mode],["charge","flee"]);
});

test("two predators do not lock onto the same animal and leaving cancels the stalk",()=>{
  const a=actor("Gazelle",0),one=actor("Lion",8),two=actor("Lion",9);
  stalking([one,two,a],1,[]);
  assert.equal(one.stalk.prey,a);
  assert.equal(two.stalk,undefined);
  stalking([one,two],2,[]);
  assert.equal(one.stalk,undefined);
});

test("a small immature antelope is eligible until it outgrows the cat's reach",()=>{
  const cat=actor("Leopard",-8),young=actor("Bongo",0);
  young.genes={maturity:.42,unit:.92};
  stalking([cat,young],1,[]);
  assert.equal(cat.stalk.prey,young);
  const approach=cat.stalk.pace;
  cat.root.position.x=-4.4;
  stalking([cat,young],2,[]);
  assert.ok(cat.stalk.pace<approach);
  young.genes.unit=1.33;
  const another=actor("Leopard",-8);
  stalking([another,young],3,[]);
  assert.equal(another.stalk,undefined);
});

test("approach from the front alerts walking prey sooner than approach from behind",()=>{
  const prey=actor("Impala",0),cat=actor("Leopard",-5);
  prey.root.rotation={y:0};
  stalking([prey,cat],0,[]);
  assert.equal(prey.mode,"walk");
  prey.root.rotation.y=Math.PI;
  stalking([prey,cat],.35,[]);
  assert.equal(prey.mode,"trot");
  assert.ok(cat.stalk.rush);
});

test("the glass only logs the active pair while a chase is still happening",()=>{
  const hunter=actor("Lion",-7),prey=actor("Gazelle",0),other=actor("Gazelle",2);
  const herd=[hunter,prey,other];
  const role=a=>pursuitRole(herd,a,2,[]);
  assert.equal(role(hunter),undefined);
  stalking(herd,1,[]);
  assert.equal(role(hunter),"hunter");
  assert.equal(role(prey),"quarry");
  assert.equal(role(other),undefined);
  assert.equal(pursuitRole(herd,prey,2,[{x:-4,z:-14,r:1}]),undefined);
  assert.equal(pursuitRole(herd,prey,22,[]),undefined);
  hunter.root.position.x=-3.7;
  stalking(herd,2,[]);
  assert.equal(role(prey),"quarry");
  assert.equal(role(other),undefined);
  alarm(hunter,false);
  assert.equal(role(prey),undefined);
  assert.equal(role(hunter),undefined);
});

test("predator prefers a vulnerable nearby animal over an attentive one",()=>{
  const cat=actor("Lion",-7),watch=actor("Gazelle",-1),rest=actor("Gazelle",0);
  watch.mode="watch";rest.mode="rest";
  stalking([cat,watch,rest],1,[]);
  assert.equal(cat.stalk.prey,rest);
  cat.root.position.x=-3.5;
  stalking([cat,watch,rest],2,[]);
  assert.ok(cat.stalk?.rush);
  rest.bleed=1;
  stalking([cat,watch,rest],2.2,[]);
  assert.equal(cat.stalk,undefined);
  assert.equal(pursuitRole([cat,watch,rest],rest,2.2,[]),undefined);
});

test("natural field predators pursue only when hungry and retain completed meal history",()=>{
 const habitat={half:30,far:50},cat=actor("Leopard",-6),prey=actor("Impala",0);
 cat.routine={lastMeal:0};
 assert.equal(predatorHungry(cat,45),false);
 stalking([cat,prey],45,[],habitat);
 assert.equal(cat.stalk,undefined);
 assert.equal(predatorHungry(cat,46),true);
 stalking([cat,prey],46,[],habitat);
 assert.equal(cat.stalk.prey,prey);
 assert.equal(cat.routine.lastMeal,0);
 cat.root.position.x=-3;
 stalking([cat,prey],47,[],habitat,()=>true);
 assert.ok(cat.stalk.rush);
 cat.root.position.x=-.7;
 stalking([cat,prey],47.35,[],habitat,()=>true);
 assert.equal(cat.mode,"feed");
 assert.equal(cat.routine.lastMeal,47.35);
 assert.equal(predatorHungry(cat,70),false);
 assert.equal(predatorHungry(cat,94),true);
});

test("head-up feeding scans and weather change a predator approach without guaranteeing pursuit",async()=>{
 const {predatorAwareness,preyOpportunity}=await import("../src/predators.js");
 const prey=actor("Impala",0),cat=actor("Leopard",-5);
 prey.mode="graze";prey.root.rotation={y:Math.PI};
 const down=predatorAwareness(prey,cat),opportunity=preyOpportunity(prey,5);
 prey.grazeScan=true;
 assert.ok(predatorAwareness(prey,cat)>down+2);
 assert.ok(preyOpportunity(prey,5)>opportunity);
 assert.ok(predatorAwareness(prey,cat,{weather:"Mist",wind:0})<predatorAwareness(prey,cat));
 assert.ok(predatorAwareness(prey,cat,{precipitation:"Rain",wind:0})<predatorAwareness(prey,cat));
 const far=actor("Leopard",-9);
 stalking([far,prey],1,[],{half:30,far:60},undefined,{weather:"Mist"});
 assert.equal(far.stalk,undefined);
});
