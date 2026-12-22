import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory,visitorWeather} from "../src/v4Habitat.js";
import {regionalSeasonPresentation,seasonalVegetationColor,applySeasonalVegetationColor,planSeasonalSurface,regionalSeasonPresenter} from "../src/v4RegionalSeasonPresentation.js";
const tropical=["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","florida","brazil"];
const seasonal=["reserve","colorado","canada","texas","alaska","australian-outback","montana","siberia","louisiana","new-zealand","himalayas"];
const sky=season=>({season,weather:"Clear",precipitation:null});
const anchor={x:0,z:0,yaw:0};
function field(c=6){
 const habitat=visitorHabitat(c),props=visitorLandscapeProps(habitat,c);
 return {habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),water:(x,z)=>(x/(c===2||c>3?24:10))**2+((z+(c===2||c>3?24:26))/7)**2<=1,
  obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...props,...visitorUnderstory(habitat,c,props)],blocked:()=>false};
}
test("all exact non-Ohio stable IDs consume actual local season labels with region-appropriate surface forms",()=>{
 assert.equal(tropical.length+seasonal.length+1,20);
 for(const id of tropical){
  const wet=regionalSeasonPresentation(id,sky("Wet season")),dry=regionalSeasonPresentation(id,sky("Dry season"));
  assert.ok(wet&&dry,id);assert.notEqual(wet.kind,dry.kind,id);
  assert.notEqual(wet.kind,"snow");assert.equal(regionalSeasonPresentation(id,sky("Winter")),null);
 }
 for(const id of seasonal){
  const winter=regionalSeasonPresentation(id,sky("Winter")),summer=regionalSeasonPresentation(id,sky("Summer"));
  assert.ok(winter&&summer,id);assert.notEqual(winter.kind,summer.kind,id);
  assert.ok(regionalSeasonPresentation(id,sky("Spring")));assert.ok(regionalSeasonPresentation(id,sky("Autumn")));
 }
 assert.equal(regionalSeasonPresentation("australian-outback",{...sky("Winter"),precipitation:"Snow"}).kind,"seedhead");
 assert.equal(regionalSeasonPresentation("texas",sky("Winter")).kind,"straw");
 assert.equal(regionalSeasonPresentation("new-zealand",sky("Winter")).kind,"snow");
 assert.equal(regionalSeasonPresentation("ohio",{season:0}).native,true);
 assert.equal(regionalSeasonPresentation("constructor",sky("Winter")),null);
});
test("real legacy calendar selects local wet/dry and temperate winter/summer without a second calendar",()=>{
 const africaWinter=visitorWeather(0,"field",12,0),africaSummer=visitorWeather(0,"field",12,6);
 assert.equal(africaWinter.season,"Wet season");assert.equal(africaSummer.season,"Dry season");
 assert.equal(regionalSeasonPresentation("serengeti",africaWinter).kind,"shoot");
 assert.equal(regionalSeasonPresentation("serengeti",africaSummer).kind,"straw");
 const reserveWinter=visitorWeather(6,"field",12,0),reserveSummer=visitorWeather(6,"field",12,6);
 assert.equal(regionalSeasonPresentation("reserve",reserveWinter).kind,"snow");
 assert.equal(regionalSeasonPresentation("reserve",reserveSummer).kind,"seedhead");
});
test("explicit role tint preserves material base, opacity and collider semantics; evergreen remains distinct",()=>{
 const style=regionalSeasonPresentation("reserve",sky("Autumn")),base=new T.Color(0xa4b17f),original=base.clone();
 const deciduous=seasonalVegetationColor(base,style,"deciduous"),evergreen=seasonalVegetationColor(base,style,"evergreen");
 assert.ok(!deciduous.equals(evergreen));assert.ok(base.equals(original));
 const mat=new T.MeshStandardMaterial({color:base,opacity:.9});
 assert.equal(applySeasonalVegetationColor(mat,base,style,"deciduous"),true);
 const first=mat.color.clone();
 assert.equal(applySeasonalVegetationColor(mat,base,style,"deciduous"),true);
 assert.ok(mat.color.equals(first));assert.ok(base.equals(original));assert.equal(mat.opacity,.9);
 assert.equal(applySeasonalVegetationColor(mat,base,style,"unclassified-tree"),false);
 assert.equal(seasonalVegetationColor(base,regionalSeasonPresentation("ohio",{}),"grass"),null);
});
test("actual shared terrain plans stay dry, non-overlapping, bounded, deterministic and never edit original world",()=>{
 const w=field(),before=JSON.stringify(w.obstacles),style=regionalSeasonPresentation("reserve",sky("Winter"));
 const a=planSeasonalSurface(w,"reserve","reserve.woodland-reserve",anchor,style);
 assert.ok(a.length>=8&&a.length<=style.count);assert.deepEqual(a,planSeasonalSurface(w,"reserve","reserve.woodland-reserve",anchor,style));
 assert.notDeepEqual(a,planSeasonalSurface(w,"reserve","other-site",anchor,style));
 for(const [i,p] of a.entries()){
  assert.equal(w.water(p.x,p.z),false);
  assert.ok(w.obstacles.every(o=>Math.hypot(o.x-p.x,o.z-p.z)>o.r+p.radius));
  assert.ok(a.slice(0,i).every(q=>Math.hypot(q.x-p.x,q.z-p.z)>q.radius+p.radius));
  assert.ok(p.z+p.radius<=0&&p.z-p.radius>=-w.habitat.far);
 }
 assert.equal(JSON.stringify(w.obstacles),before);
 assert.equal(planSeasonalSurface({...w,water:()=>true},"reserve","r",anchor,style).length,0);
});
test("one scene decoration group reuses stable style, switches real geometry and disposes only its own assets",()=>{
 const w=field(),before=JSON.stringify(w.obstacles),scene=new T.Scene(),existing=new T.Group();scene.add(existing);
 const presenter=regionalSeasonPresenter(scene,w,{id:"reserve",siteId:"reserve.woodland-reserve",anchor});
 const winter=presenter.apply(sky("Winter"));assert.ok(winter.vertices>1000&&winter.vertices<22000);
 assert.equal(winter.group.userData.collision,false);assert.equal(scene.children.length,2);
 assert.equal(presenter.apply(sky("Winter")),winter);
 let disposed=0;winter.group.children[0].geometry.addEventListener("dispose",()=>disposed++);
 const summer=presenter.apply(sky("Summer"));assert.ok(summer.vertices>100);
 assert.equal(disposed,1);assert.equal(scene.children.length,2);assert.equal(winter.group.parent,null);
 assert.notEqual(summer.style.kind,winter.style.kind);assert.equal(JSON.stringify(w.obstacles),before);
 presenter.dispose();assert.deepEqual(scene.children,[existing]);assert.equal(w.blocked(),false);
 const ohio=regionalSeasonPresenter(scene,null,{id:"ohio",siteId:"ohio-native"});
 assert.equal(ohio.apply({season:0}).group,null);ohio.dispose();assert.deepEqual(scene.children,[existing]);
});
