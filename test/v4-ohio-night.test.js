import test from "node:test";
import assert from "node:assert/strict";
import {fresh,regions,restore} from "../src/game.js";
import {habitat} from "../src/population.js";
import {conditions,ohioDaylight,perception,farmTime} from "../src/farm.js";
test("Ohio now has a continuous full-day simulation and seasonal daylight",()=>{
 assert.equal(farmTime(0),"12:00");assert.equal(farmTime(180),"00:00");assert.equal(farmTime(360),"12:00");
 const winter=ohioDaylight(12,0),summer=ohioDaylight(12,6);
 assert.ok(summer.sunrise<winter.sunrise&&summer.sunset>winter.sunset);
 assert.equal(ohioDaylight(0,0).night,true);
 assert.equal(ohioDaylight(12,6).phase,"Day");
 assert.equal(ohioDaylight(winter.sunrise,0).phase,"Dawn");
 assert.equal(ohioDaylight(winter.sunset,0).phase,"Dusk");
});
test("nighttime reduces visual detection while preserving scent, resident routes and saves",()=>{
 const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"a".repeat(32),true,true);
 const resident=w.regions[7].Whitetail[0],plot={blind:false,stand:false},original=JSON.stringify(resident.trip);
 const day={...conditions(w,0),wind:0,weather:"Clear",precipitation:null,night:false};
 const night={...day,night:true};
 const d=perception(resident,plot,day,0,-25,w.seconds,true),n=perception(resident,plot,night,0,-25,w.seconds,true);
 assert.equal(d.spotted,true);assert.equal(n.spotted,false);assert.equal(d.scent,n.scent);
 assert.equal(JSON.stringify(resident.trip),original);
 assert.equal(restore(JSON.stringify(s)).freeHunt.wildlife.regions[7].Whitetail[0].seed,resident.seed);
});
