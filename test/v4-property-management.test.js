import test from "node:test";
import assert from "node:assert/strict";
import {baseSites,expansion,ownedSites,ownedAcres,buyAnnex,validPropertyExtension,toggleRefuge,mayFire,refugePreference,seasonalSurface,activityMap,habitatSnapshot,validHabitatSnapshot,recordQuality,validQuality,captureHabitat,recoveryCases} from "../src/v4PropertyManagement.js";
const plot=()=>({blind:false,stand:false,corn:false,feeder:false,camera:false,log:[]});
const world=()=>({seconds:270,farm:{site:0,plots:Array.from({length:6},plot)},regions:{7:{Whitetail:[]}},farmReports:[{year:0}]});
const id=n=>n.toString(16).padStart(32,"0");
test("earned credit acreage purchase is atomic and permanent",()=>{
 const w=world(),a={wildlife:w,credits:expansion.price-1};
 assert.equal(buyAnnex(a,w),false);assert.equal(w.farm.plots.length,6);a.credits++;
 assert.equal(buyAnnex(a,w),true);assert.equal(a.credits,0);assert.equal(ownedAcres(w.farm,409),489);
 assert.equal(buyAnnex(a,w),false);assert.equal(validPropertyExtension(JSON.parse(JSON.stringify(w.farm))),true);
});
test("annex adds two actual site slots without changing old setup",()=>{
 const w=world(),a={wildlife:w,credits:7500};w.farm.plots[3].camera=true;
 buyAnnex(a,w);assert.equal(ownedSites(w.farm),8);assert.equal(w.farm.plots[3].camera,true);
 assert.equal(w.farm.plots[6].camera,false);assert.equal(mayFire(w.farm,7),true);assert.equal(mayFire(world().farm,7),false);
});
test("refuge blocks shooting, preserves scouting, limits reserve size",()=>{
 const w=world();assert.equal(toggleRefuge(w.farm,2),true);assert.equal(mayFire(w.farm,2),false);
 assert.ok(refugePreference(w.farm.plots[2],.8,false)>1);toggleRefuge(w.farm,3);toggleRefuge(w.farm,4);
 assert.equal(toggleRefuge(w.farm,5),false);assert.equal(toggleRefuge(w.farm,2),true);assert.equal(mayFire(w.farm,2),true);
});
test("seasonal surfaces use biological months with bounded safe water offsets",()=>{
 assert.ok(seasonalSurface(0).snow>seasonalSurface(6).snow);assert.ok(seasonalSurface(3).water>seasonalSurface(8).water);
 assert.deepEqual(seasonalSurface(3),seasonalSurface(15));assert.equal(seasonalSurface(-1),null);
});
test("activity map uses retained camera visits and real site coordinates",()=>{
 const history={[id(1)]:{visits:[{site:1,tick:9,at:20,entered:19}]}};
 const rows=activityMap(history,[[10,10],[80,40]],9);
 assert.equal(rows.length,1);assert.equal(rows[0].x,80);assert.equal(rows[0].y,40);assert.equal(rows[0].strength,1);
});
test("annual habitat and trophy quality only record actual current data",()=>{
 const w=world();w.farm.plots[0].habitat={crop:"clover",planted:5};toggleRefuge(w.farm,2);
 assert.equal(captureHabitat(w,9),true);const snap=w.farmReports[0].habitat;
 assert.equal(snap.planted,1);assert.equal(snap.refuges,1);assert.equal(validHabitatSnapshot(snap,9),true);
 const r={c:7,genes:{sex:"Male",farmRack:2,score:180}};
 assert.equal(recordQuality(w,r,9),true);assert.equal(recordQuality(w,{...r,legend:"white"},9),false);
 assert.equal(recordQuality(w,r,13),false);assert.equal(w.farmReports[0].quality.best,180);assert.equal(validQuality(w.farmReports[0].quality),true);
});
test("recovery tracks original contact, not unseen current position",()=>{
 const w=world();w.regions[7].Whitetail=[{seed:id(1),trip:{site:4},injury:{site:1,at:260}},{seed:id(2),trip:{site:2},injury:{pendingTag:{},at:250}},{seed:id(3),trip:{site:0},injury:{at:240}}];
 const rows=recoveryCases(w);assert.equal(rows.length,2);assert.equal(rows[0].site,2);assert.equal(rows[0].pending,true);assert.equal(rows[1].site,1);
});

test("legacy four-site save remains valid but cannot expose locked annex or absent plots",()=>{
 const w=world();w.farm.plots.length=4;assert.equal(validPropertyExtension(w.farm),true);assert.equal(mayFire(w.farm,4),false);assert.equal(toggleRefuge(w.farm,6),false);w.farm.site=4;assert.equal(validPropertyExtension(w.farm),false);
});
