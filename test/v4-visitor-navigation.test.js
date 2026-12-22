import test from "node:test";
import assert from "node:assert/strict";
import {visitorPathClear,visitorHeading,visitorEntry,visitorHabitat,visitorGrazeStep,visitorPeerObstacles,visitorPace} from "../src/v4Habitat.js";
test("visitor movement checks the entire segment and allows recovery from overlap",()=>{
 const o=[{x:0,z:0,r:1}];
 assert.equal(visitorPathClear({x:-2,z:0},{x:2,z:0},o),false);
 assert.equal(visitorPathClear({x:-2,z:2},{x:2,z:2},o),true);
 assert.equal(visitorPathClear({x:.5,z:0},{x:2,z:0},o),true);
 assert.equal(visitorPathClear({x:.5,z:0},{x:.2,z:0},o),false);
});
test("visitor routes detour around blocking props without teleporting",()=>{
 const p={x:0,z:0},goal={x:6,z:0},o=[{x:1.8,z:0,r:.7}];
 assert.equal(visitorHeading(p,goal,[]),0);
 const angle=visitorHeading(p,goal,o);
 assert.ok(Number.isFinite(angle)&&Math.abs(angle)>.01);
 assert.ok(visitorPathClear(p,{x:Math.cos(angle)*2.4,z:-Math.sin(angle)*2.4},o));
 assert.equal(visitorHeading(p,p,o),null);
});
test("fully occupied entry space produces no arrival instead of invalid fallback",()=>{
 for(let i=0;i<7;i++)assert.equal(visitorEntry(visitorHabitat(i),()=>.5,()=>false),null);
});

test("grazing alternates chewing, short deterministic steps and head-up scans",()=>{
 const input={seed:"a".repeat(32),step:2,at:0,position:{x:0,z:-20},heading:0,habitat:visitorHabitat(0)};
 const start=visitorGrazeStep(null,input);
 assert.equal(start.phase,"chew");
 const walk=visitorGrazeStep(start,{...input,at:start.period*.4});
 assert.equal(walk.phase,"step");
 assert.ok(walk.goal&&Math.hypot(walk.goal.x,walk.goal.z+20)<=1.4+1e-9);
 assert.deepEqual(walk,visitorGrazeStep(start,{...input,at:start.period*.4}));
 assert.equal(visitorGrazeStep(walk,{...input,at:start.period*.5}),walk);
 const scan=visitorGrazeStep(walk,{...input,at:start.period*.9});
 assert.equal(scan.phase,"scan");assert.equal(scan.goal,null);
 assert.notEqual(visitorGrazeStep(null,{...input,seed:"b".repeat(32)}).period,start.period);
});
test("grazing does not choose wet, blocked or out-of-bounds destinations",()=>{
 const habitat=visitorHabitat(0),input={seed:"c".repeat(32),step:1,at:0,position:{x:habitat.half-.1,z:-20},heading:0,habitat};
 const start=visitorGrazeStep(null,input),at=start.period*.5;
 const blocked=visitorGrazeStep(start,{...input,at,obstacles:[{x:input.position.x,z:input.position.z,r:8}]});
 // The existing segment helper permits moving OUT of overlap, so put a
 // blocker in every candidate destination instead of trapping the actor.
 assert.ok(!blocked.goal||Math.abs(blocked.goal.x)<=habitat.half);
 const wet=visitorGrazeStep(start,{...input,at,water:()=>true});
 assert.equal(wet.goal,null);
 const boundary=visitorGrazeStep(start,{...input,at});
 if(boundary.goal)assert.ok(Math.abs(boundary.goal.x)<=habitat.half&&boundary.goal.z>=-habitat.far&&boundary.goal.z<=-10);
 const dry={...input,position:{x:0,z:-20}};
 const solid=Array.from({length:16},(_,i)=>({x:1.1*Math.cos(i*Math.PI/8),z:-20+1.1*Math.sin(i*Math.PI/8),r:.55}));
 assert.equal(visitorGrazeStep(start,{...dry,at,obstacles:solid}).goal,null);
});

test("live nearby herd members influence navigation rather than being ignored by a destination",()=>{
 const make=(x,z,scale=1,mode="walk")=>({mode,root:{position:{x,z},scale:{x:scale}}});
 const actor=make(0,-20),neighbor=make(1.8,-20),far=make(20,-20),down=make(.5,-20,1,"down");
 const peers=visitorPeerObstacles(actor,[actor,neighbor,far,down],5);
 assert.deepEqual(peers,[{x:1.8,z:-20,r:.56}]);
 const goal={x:6,z:-20},angle=visitorHeading(actor.root.position,goal,peers,.35);
 assert.ok(Number.isFinite(angle)&&Math.abs(angle)>.1);
 assert.ok(visitorPathClear(actor.root.position,{x:2.4*Math.cos(angle),z:-20-2.4*Math.sin(angle)},peers,.35));
 assert.equal(visitorPathClear(actor.root.position,{x:2.4,z:-20},peers,.35),false);
 assert.deepEqual(visitorPeerObstacles(actor,[actor,neighbor],5,neighbor),[]);
});
test("regional locomotion accelerates gradually and decelerates without overshoot",()=>{
 assert.equal(visitorPace(0,1,.1),.22000000000000003);
 assert.ok(visitorPace(0,3,.1,true)>visitorPace(0,3,.1));
 let pace=0;
 for(let i=0;i<60;i++)pace=visitorPace(pace,1.4,1/60);
 assert.equal(pace,1.4);
 assert.ok(visitorPace(pace,.4,.1)<pace);
 assert.equal(visitorPace(pace,0,1),0);
 assert.equal(visitorPace(1,2,0),0);
});

test("stalled regional travel uses a bounded multisegment detour, not a new random destination",async()=>{
 const {visitorDetour}=await import("../src/v4Habitat.js");
 const from={x:-8,z:-25},goal={x:4,z:-25},habitat={half:30,far:60},blocks=[{x:-2,z:-25,r:3}];
 let queries=0;
 const input={from,goal,habitat,at:0,padding:.45,obstacles:()=>{queries++;return blocks;}};
 const first=visitorDetour(null,input);
 assert.equal(queries,0);
 const planned=visitorDetour(first.state,{...input,at:1.25});
 assert.equal(queries,1);
 assert.ok(planned.state.path.length>1);
 assert.notDeepEqual(planned.goal,goal);
 assert.ok([from,...planned.state.path].every((p,i,route)=>!i||visitorPathClear(route[i-1],p,blocks,.45)));
 const following=visitorDetour(planned.state,{...input,at:1.3});
 assert.equal(queries,1);
 assert.deepEqual(following.goal,planned.goal);
 const reached=visitorDetour(following.state,{...input,from:following.goal,at:1.5});
 assert.notDeepEqual(reached.goal,planned.goal);
 const changed=visitorDetour(reached.state,{...input,goal:{x:8,z:-35},at:1.6});
 assert.equal(changed.state.path.length,0);
});
