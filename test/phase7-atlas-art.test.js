import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {landscapeArt,landscapeForRegion,landscapeSheet,reviewedLandscapeForRegion} from "../src/ui/expansion/landscapes.js";

const expected=["colorado","florida","brazil","canada","texas","alaska","australian-outback","montana","siberia","louisiana","new-zealand","himalayas"];
const legacy=["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve","ohio"];

test("Phase 7 artwork has twelve append-only region IDs with no legacy fallback or content unlock",()=>{
  assert.deepEqual(Object.keys(landscapeArt),expected);
  assert.ok(Object.isFrozen(landscapeArt));
  for(const id of legacy)assert.equal(landscapeForRegion(id),null);
  for(const id of ["",null,undefined,"constructor","__proto__","../../ohio",8,["colorado"]])assert.equal(landscapeForRegion(id),null);
});

test("Phase 7 artwork resolves to one unique and correctly ordered sprite position per region",()=>{
  const positions=new Set();
  for(const [i,id] of expected.entries()){
    const a=landscapeForRegion(id);
    assert.ok(Object.isFrozen(a));
    assert.equal(a.src,landscapeSheet);
    assert.equal(a.col,i%4);
    assert.equal(a.row,Math.floor(i/4));
    assert.equal(a.size,"400% 300%");
    assert.equal(a.position,(i%4)*100/3+"% "+Math.floor(i/4)*50+"%");
    assert.ok(!positions.has(a.position),id);
    positions.add(a.position);
  }
});

test("Phase 7 WebP sprite has exact 384x256 tiles and mobile payload budget",()=>{
  const data=readFileSync(new URL("../"+landscapeSheet,import.meta.url));
  assert.equal(data.toString("ascii",0,4),"RIFF");
  assert.equal(data.toString("ascii",8,12),"WEBP");
  assert.ok(data.length>100000&&data.length<=450000,`sprite payload: ${data.length} bytes`);
  const chunk=data.toString("ascii",12,16);
  let width,height;
  if(chunk==="VP8 "){
    assert.deepEqual([...data.subarray(23,26)],[0x9d,1,0x2a]);
    width=data.readUInt16LE(26)&0x3fff;height=data.readUInt16LE(28)&0x3fff;
  }else if(chunk==="VP8X"){
    width=data.readUIntLE(24,3)+1;height=data.readUIntLE(27,3)+1;
  }else if(chunk==="VP8L"){
    assert.equal(data[20],0x2f);const bits=data.readUInt32LE(21);
    width=(bits&0x3fff)+1;height=((bits>>>14)&0x3fff)+1;
  }else assert.fail("unsupported WebP header "+chunk);
  assert.equal(width,4*384);assert.equal(height,3*256);
});

test("player-facing atlas art requires both reviewed content and the current campaign availability",()=>{
  const states=new Map([[8,{available:true}],[9,{available:false,reason:"previous"}],[10,{available:true}],[11,{available:"true"}]]);
  const controller={readySlots:()=>[8,9,11],status:slot=>states.get(slot)};
  assert.equal(reviewedLandscapeForRegion("colorado",controller),landscapeForRegion("colorado"));
  assert.equal(reviewedLandscapeForRegion("florida",controller),null,"reviewed but progression locked");
  assert.equal(reviewedLandscapeForRegion("brazil",controller),null,"status cannot substitute for review");
  assert.equal(reviewedLandscapeForRegion("canada",controller),null,"availability must be boolean true");
  assert.equal(reviewedLandscapeForRegion("texas",controller),null);
  for(const id of [...legacy,"__proto__","unknown",null,8])assert.equal(reviewedLandscapeForRegion(id,controller),null);
  for(const c of [null,undefined,{readySlots:[8],status:()=>({available:true})},{readySlots:()=>["8"],status:()=>({available:true})}])
    assert.equal(reviewedLandscapeForRegion("colorado",c),null);
  // Reevaluate the actual live controller, never cache a previous gate result.
  states.set(8,{available:false,reason:"archive"});
  assert.equal(reviewedLandscapeForRegion("colorado",controller),null);
});
