import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {crocodileMotion} from "./crocodile-motion.mjs";
const bytes=readFileSync(new URL("./candidates/crocodile-archive-rig-v2.glb",import.meta.url));
const doc=JSON.parse(bytes.toString("utf8",20,20+bytes.readUInt32LE(12)));
test("candidate motion addresses the actual 19-joint donor",()=>{const p=crocodileMotion()(0,0,"watch");assert.equal(Object.keys(p).length,19);for(const name of Object.keys(p))assert.ok(doc.skins[0].joints.some(j=>doc.nodes[j].name===name));});
test("moving crocodile alternates legs and tail, then settles into rest and alert",()=>{const sim=crocodileMotion();let p;for(let i=0;i<120;i++){p=sim(1/60,1.5,"walk");assert.ok(Object.values(p).flat().every(Number.isFinite));}assert.ok(Math.abs(p.Tail[1])+Math.abs(p.TailMid[1])>.01);assert.ok(Math.abs(p.ForeL[1]+p.ForeR[1])>.001);for(let i=0;i<240;i++)p=sim(1/60,0,"rest");assert.ok(Math.abs(p.Tail[1])<1e-5&&p.Jaw[0]>.13);for(let i=0;i<120;i++)p=sim(1/60,0,"alert");assert.ok(p.Jaw[0]<-.17);});
test("fixed input and time give identical poses; bad values fail",()=>{const a=crocodileMotion(),b=crocodileMotion();for(let i=0;i<150;i++)assert.deepEqual(a(.02,1,"walk"),b(.02,1,"walk"));assert.throws(()=>a(NaN,1,"walk"));assert.throws(()=>a(.02,-1,"walk"));});

test("ordinary rest closes jaw while basking opens it without locomotion",()=>{const sim=crocodileMotion();let p;for(let i=0;i<240;i++)p=sim(1/60,0,"rest");assert.ok(p.Jaw[0]>.29);for(let i=0;i<240;i++)p=sim(1/60,1,"bask");assert.ok(p.Jaw[0]>.07&&p.Jaw[0]<.09);assert.ok(Math.abs(p.Tail[1])<1e-5);});
