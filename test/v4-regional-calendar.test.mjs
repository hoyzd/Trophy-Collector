import test from "node:test";import assert from "node:assert/strict";
import {localCalendar,localMonth} from "../src/v4RegionalCalendar.js";
import {planSeason} from "../src/v4SeasonPlan.js";
import {visitorWeather} from "../src/v4Habitat.js";
test("regional seasons shift but individual age and global tick never change",()=>{
 assert.deepEqual(localCalendar(9,7),{tick:9,localTick:9,month:9,year:0,rackYear:0});
 assert.deepEqual(localCalendar(9,18),{tick:9,localTick:15,month:3,year:1,rackYear:1});
 assert.equal(localMonth(0,14),6);assert.equal(localMonth(0,8),0);
 assert.equal(visitorWeather(18,"fixture",300,0).season,"Summer");
 assert.equal(visitorWeather(8,"fixture",300,0).season,"Winter");
});
test("the same forward-only season selector works in either hemisphere",()=>{
 const south=planSeason(9*30,"Fall",30,{region:18});
 assert.equal(south.toTick,15);assert.equal(south.months,6);
 const north=planSeason(9*30,"Fall",30,{region:7});assert.equal(north.months,0);
 assert.ok(planSeason(9*30,"Spring",30,{region:18,nextYear:true}).toTick>=21);
});
