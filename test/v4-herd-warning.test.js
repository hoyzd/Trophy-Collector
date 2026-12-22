import test from "node:test";
import assert from "node:assert/strict";
import {Vector3} from "../vendor/three.module.min.js";
import {species} from "../src/game.js";
import {herdWarning,evasionGoal,stalking} from "../src/predators.js";
const spec=name=>species.find(s=>s.name===name);
const actor=(name,x,z=-20)=>({spec:spec(name),root:{position:new Vector3(x,0,z)},mode:"walk",temper:.5,expires:90,genes:{maturity:1},dir:1});
const habitat={half:28,far:63};
test("warnings travel through nearby companions with bounded delay, not the whole map",()=>{
 const a=actor("Impala",0),b=actor("Impala",5),c=actor("Impala",10),d=actor("Impala",25),z=actor("Gazelle",2);
 const result=herdWarning([a,b,c,d,z],a,1,[]);
 assert.deepEqual(result.map(x=>x.actor),[b,c]);
 assert.ok(result[0].delay>0&&result[1].delay>result[0].delay);
 assert.equal(herdWarning([a,b],a,1,[{x:2,z:-20,r:1}]).length,0);
});
test("expanded habitats stagger real herd reactions and use bounded two-dimensional evasion",()=>{
 const cat=actor("Lion",-7),prey=actor("Impala",0),peer=actor("Impala",5),herd=[cat,prey,peer];
 stalking(herd,1,[],habitat);cat.root.position.x=-3.5;
 stalking(herd,2,[],habitat);
 assert.equal(prey.mode,"trot");assert.equal(peer.mode,"walk");
 assert.ok(prey.evasion.goal.x>prey.root.position.x);
 assert.ok(peer.predatorWarning.at>2);
 stalking(herd,3,[],habitat);
 assert.equal(peer.mode,"trot");assert.ok(peer.evasion.until>3);
 const edge=actor("Impala",27,-62);
 const goal=evasionGoal(edge,actor("Lion",25,-59),habitat);
 assert.ok(goal.x<=28&&goal.z>=-63&&goal.z<=-62);
});
test("injured or departing animals cannot be recruited into a new pursuit",()=>{
 const cat=actor("Lion",-6),prey=actor("Impala",0);prey.departing=true;
 stalking([cat,prey],1,[],habitat);assert.equal(cat.stalk,undefined);
});

test("warning relays use the earliest route regardless of resident order",()=>{
 const source=actor("Impala",0,-20),slow=actor("Impala",0,-13);
 const fast=actor("Impala",4,-20),target=actor("Impala",7,-15);
 const expected=.36+.055*(4+Math.hypot(3,5));
 const first=herdWarning([source,slow,fast,target],source,1,[]);
 const second=herdWarning([target,fast,slow,source],source,1,[]);
 assert.equal(first.filter(x=>x.actor===target).length,1);
 assert.ok(Math.abs(first.find(x=>x.actor===target).delay-expected)<1e-9);
 assert.deepEqual(first,second);
 assert.deepEqual(first.map(x=>x.actor),[fast,slow,target]);
});
test("blocked shortest relay uses a viable slower route without duplicate alerts",()=>{
 const source=actor("Impala",0,-20),slow=actor("Impala",0,-13);
 const fast=actor("Impala",4,-20),target=actor("Impala",7,-15);
 const obstacle={x:5.5,z:-17.5,r:.5};
 const result=herdWarning([source,slow,fast,target],source,1,[obstacle]);
 const expected=.36+.055*(7+Math.hypot(7,2));
 assert.equal(result.filter(x=>x.actor===target).length,1);
 assert.ok(Math.abs(result.find(x=>x.actor===target).delay-expected)<1e-9);
});
