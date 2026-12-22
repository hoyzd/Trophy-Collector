import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {fieldPan} from "../src/v4ImmersionKit.js";
import {regionalAtmosphereProfile,regionalLighting,applyRegionalLighting,regionalSoundEnvironment,regionalAmbientFrame,scheduleRegionalAmbientFrame,regionalAmbientPlayer} from "../src/v4RegionalAtmosphere.js";
const ids=["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve","ohio","colorado","florida","brazil","canada","texas","alaska","australian-outback","montana","siberia","louisiana","new-zealand","himalayas"];
const sky={weather:"Clear",wind:1,phase:"Day",precipitation:null,season:"Summer",light:.85,fog:1.14};
const listener={x:0,z:0,yaw:0};
const dry={cover:.1,water:null,waterDistance:null};
const wet={cover:.1,water:{x:6,z:-8},waterDistance:10};

test("all twenty exact stable IDs provide distinct original atmosphere/audio profiles without indexing or fallback",()=>{
 const profiles=ids.map(id=>regionalAtmosphereProfile(id));
 assert.ok(profiles.every(p=>Object.isFrozen(p)&&Object.isFrozen(p.wind)));
 assert.equal(new Set(profiles.map(p=>JSON.stringify(p))).size,20);
 assert.equal(new Set(profiles.map(p=>p.wind[0]+":"+p.texture[0])).size,20);
 assert.equal(new Set(ids.map(id=>regionalLighting(id,sky).fogColor)).size,20);
 assert.equal(regionalAtmosphereProfile(7),null);assert.equal(regionalAtmosphereProfile("constructor"),null);
 assert.equal(regionalAmbientFrame("not-a-region",sky,listener,dry,1,"seed"),null);
});
test("environment uses actual nearby water and bounded physical cover, never paints invented creek",()=>{
 let queries=0;
 const world={water(x,z){queries++;return x===0&&z===-8;},obstacles:Array.from({length:7},()=>({x:2,z:-2,r:1}))};
 const env=regionalSoundEnvironment(world,listener);
 assert.equal(env.cover,.5);assert.deepEqual(env.water,{x:0,z:-8});assert.equal(env.waterDistance,8);assert.ok(queries<=177);
 const absent=regionalSoundEnvironment({water:()=>false,obstacles:[]},listener);
 assert.equal(absent.water,null);assert.equal(absent.waterDistance,null);
 assert.equal(regionalSoundEnvironment({water:()=>true,obstacles:[]},{x:NaN,z:0,yaw:0}),null);
 assert.ok(!regionalAmbientFrame("florida",sky,listener,absent,3,"world").layers.some(v=>v.kind==="water"));
});
test("existing weather, season and positional math shape deterministic ambient plans without mutating sky or wildlife",()=>{
 const original=JSON.stringify(sky),f=regionalAmbientFrame("ohio",sky,listener,wet,3.20,"world");
 assert.deepEqual(f,regionalAmbientFrame("ohio",sky,listener,wet,3.3,"world"));
 const water=f.layers.find(v=>v.kind==="water"),wind=f.layers.find(v=>v.kind==="wind");
 assert.equal(water.pan,fieldPan(6,-8,listener.yaw));
 assert.ok(wind.pan>0);
 const moved=regionalAmbientFrame("ohio",sky,{...listener,yaw:Math.PI},wet,3.2,"world");
 assert.ok(moved.layers.find(v=>v.kind==="water").pan<0);
 const rain=regionalAmbientFrame("ohio",{...sky,weather:"Rain",precipitation:"Rain"},listener,wet,3.2,"world");
 assert.ok(rain.layers.some(v=>v.kind==="rain"));
 assert.ok(rain.layers.find(v=>v.kind==="texture").gain<f.layers.find(v=>v.kind==="texture").gain);
 const polar=regionalAmbientFrame("alaska",{...sky,weather:"Snow",precipitation:"Snow",season:"Winter"},listener,dry,3.2,"world");
 assert.ok(polar.layers.some(v=>v.kind==="snow"));assert.ok(!polar.layers.some(v=>v.kind==="chirp"));
 const marsh=Array.from({length:80},(_,i)=>regionalAmbientFrame("florida",{...sky,phase:"Night"},listener,wet,i*1.2,"night-wet")).flatMap(f=>f.layers);
 assert.ok(marsh.some(v=>v.kind==="marsh"&&v.evidence===false));
 const motifs=(id)=>Array.from({length:80},(_,i)=>regionalAmbientFrame(id,sky,listener,dry,i*1.2,"native-motif")).flatMap(f=>f.layers);
 assert.ok(motifs("colorado").some(v=>v.kind==="whistle"));
 assert.ok(motifs("australian-outback").some(v=>v.kind==="trill"));
 assert.ok(motifs("ohio").some(v=>v.kind==="chirp"));
 assert.ok(f.layers.every(v=>v.evidence===false&&v.gain<=.08));
 assert.equal(JSON.stringify(sky),original);
 assert.equal(regionalAmbientFrame("ohio",{...sky,wind:42},listener,dry,1,"world"),null);
});
test("lighting adapts hue only, preserving existing real weather intensity and density",()=>{
 const scene=new T.Scene(),hemi=new T.HemisphereLight(0xffffff,0xffffff,1.45),sun=new T.DirectionalLight(0xffffff,2.1);
 scene.add(hemi,sun);scene.fog=new T.FogExp2(0xffffff,.014);
 const daytime=regionalLighting("himalayas",sky),night=regionalLighting("himalayas",{...sky,phase:"Night"});
 assert.notDeepEqual(daytime,night);assert.equal(applyRegionalLighting(scene,daytime),true);
 assert.equal(scene.children.length,2);assert.equal(hemi.intensity,1.45);assert.equal(sun.intensity,2.1);assert.equal(scene.fog.density,.014);
 assert.equal(hemi.color.getHex(),daytime.hemisphere);assert.equal(scene.fog.color.getHex(),daytime.fogColor);
 assert.equal(applyRegionalLighting(scene,night),true);assert.equal(sun.color.getHex(),night.sunlight);
 assert.equal(applyRegionalLighting(scene,{...night,sunlight:-1}),false);
});
function audioMock(){
 const events=[],nodes=[];
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},setValueCurveAtTime(){}});
 const node=kind=>{const o={kind,frequency:param(),gain:param(),Q:param(),pan:param(),connect(){return this;},disconnect(){events.push(["disconnect",kind]);},
 start(t){events.push(["start",kind,t]);},stop(t){events.push(["stop",kind,t]);}};nodes.push(o);return o;};
 const ctx={currentTime:1,state:"running",destination:{},createBufferSource:()=>node("noise"),createOscillator:()=>node("oscillator"),
 createGain:()=>node("gain"),createBiquadFilter:()=>node("filter"),createStereoPanner:()=>node("pan")};
 return {ctx,events,nodes};
}
test("existing-context renderer has bounded finite sources, deduplicates ticks, and stops on mute/exit without touching other audio",()=>{
 const {ctx,events}=audioMock(),noise={duration:1};let muted=false;
 const f=regionalAmbientFrame("louisiana",sky,listener,wet,2.7,"world");
 const player=regionalAmbientPlayer(ctx,noise,{isMuted:()=>muted});
 assert.equal(player.update(f),f.layers.length);
 const starts=events.filter(e=>e[0]==="start").length;
 assert.equal(player.update(f),starts);
 assert.equal(events.filter(e=>e[0]==="start").length,starts);
 for(let i=3;i<20;i++)assert.ok(player.update(regionalAmbientFrame("brazil",sky,listener,wet,i*1.2,"world"))<=12);
 muted=true;assert.equal(player.update(f),0);
 assert.equal(ctx.state,"running");player.stop();
 const denied=scheduleRegionalAmbientFrame(ctx,noise,{...f,layers:[{...f.layers[0],evidence:true}]});
 assert.equal(denied.length,0);
 assert.ok(events.some(e=>e[0]==="stop"&&e[2]!==undefined&&e[2]<=2.51));
});
