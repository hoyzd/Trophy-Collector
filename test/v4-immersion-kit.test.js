import test from "node:test";
import assert from "node:assert/strict";
import {manufacturer,weaponUse,selectFinish,appearance,validFinishes,nameAnimal,validFieldNames,fieldPan,contactReplay} from "../src/v4ImmersionKit.js";
const id=n=>n.toString(16).padStart(32,"0");
test("manufacturer identity and earned finishes use distinct recorded trophies",()=>{
 const a={gear:[[0,0,0,0]],harvests:Array.from({length:10},(_,i)=>({gun:0,genes:{seed:id(i+1)}}))};
 assert.equal(manufacturer(0).name,"Frontier Works");assert.equal(weaponUse(a,0),10);
 assert.equal(selectFinish(a,0,"gold"),false);assert.equal(selectFinish(a,0,"rosewood"),true);assert.equal(appearance(a,0).label,"Rosewood");assert.equal(validFinishes(a,true),true);
 assert.equal(selectFinish(a,0,"original"),true);assert.equal(a.finishes,undefined);
});
test("animal nickname persists only for a known identity; arbitrary IDs rejected",()=>{
 const w={farm:{cameraHistory:{[id(1)]:{}}},regions:{7:{Whitetail:[]}}};
 assert.equal(nameAnimal(w,id(2),"Unknown"),false);assert.equal(nameAnimal(w,id(1),"  Old Oak  "),true);assert.equal(w.farm.names[id(1)],"Old Oak");assert.equal(validFieldNames(w.farm.names),true);assert.equal(nameAnimal(w,id(1),""),true);
});
test("directional cues use camera-relative position",()=>{
 assert.equal(fieldPan(1,0,0),1);assert.equal(fieldPan(-1,0,0),-1);assert.equal(fieldPan(0,-1,0),0);assert.ok(Math.abs(fieldPan(0,-1,Math.PI/2)-1)<1e-9);
});
test("recorded contact replay excludes missing coordinates and clones evidence",()=>{
 const r={impacts:[{zone:"Lungs",contact:[1,2,3]}]},rows=contactReplay(r);assert.equal(rows.length,1);rows[0].contact[0]=9;assert.equal(r.impacts[0].contact[0],1);assert.equal(contactReplay({zones:["Heart"]}).length,0);
});
