import test from "node:test";
import assert from "node:assert/strict";
import {visitorObstacleIndex,visitorHeading,visitorPathClear,visitorFramePressure,visitorRigBudget} from "../src/v4Habitat.js";
test("spatial terrain queries preserve collision and route results",()=>{
 const obstacles=Array.from({length:160},(_,i)=>({x:(i*37%93)-46,z:-(i*19%85),r:.3+(i%9)*.24}));
 const grid=visitorObstacleIndex(obstacles);
 let total=0;
 for(let i=0;i<180;i++){
  const p={x:(i*17%71)-35,z:-(i*23%60)},goal={x:p.x+Math.cos(i)*2.4,z:p.z+Math.sin(i)*2.4};
  const nearby=grid.near(p.x,p.z,4);
  total+=nearby.length;
  assert.equal(visitorPathClear(p,goal,nearby,.7),visitorPathClear(p,goal,obstacles,.7));
  assert.equal(visitorHeading(p,goal,nearby,.7),visitorHeading(p,goal,obstacles,.7));
  assert.deepEqual(nearby,[...nearby].sort((a,b)=>obstacles.indexOf(a)-obstacles.indexOf(b)));
 }
 assert.ok(total<180*obstacles.length*.2);
});
test("frame pressure detects slow frames independently of raster scale",()=>{
 let pressure=0;
 for(let i=0;i<24;i++)pressure=visitorFramePressure(pressure,.06);
 assert.equal(pressure,18);
 assert.equal(visitorRigBudget(pressure,true),8);
 for(let i=0;i<24;i++)pressure=visitorFramePressure(pressure,.016);
 assert.equal(pressure,0);
});
