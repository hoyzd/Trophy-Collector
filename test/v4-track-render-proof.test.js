import test from "node:test";
import assert from "node:assert/strict";
import {tagTrack,readTrackProof,selectVisibleTrack} from "../src/v4TrackProof.js";
const actor={spec:{name:"Whitetail"},genes:{seed:"buck"}};
const meta={slotId:"144",region:7,site:1,time:10,duration:29};
test("ring-buffer serials are scoped to the actual site and blood is not a hoofprint",()=>{
 const a=tagTrack(actor,meta),b=tagTrack(actor,{...meta,site:2});
 assert.notEqual(a.evidenceId,b.evidenceId);
 assert.equal(tagTrack(actor,{...meta,blood:true}),null);
 assert.equal(tagTrack(actor,{...meta,region:-1}),null);
 assert.equal(readTrackProof({...a,time:NaN},{sessionId:"s",region:7,site:1,now:15,visible:true}),null);
});
test("the closest visible footprint wins over a nearer blocked slot",()=>{
 const slot=(x,z=0,t=10)=>({t,duration:29,x,y:0,z});
 const near=slot(.01),clear=slot(.12),behind=slot(0,-2),future=slot(0,0,20);
 assert.equal(selectVisibleTrack([near,clear,behind,future],15,x=>x,x=>x!==near),clear);
 assert.equal(selectVisibleTrack([near],15,x=>x,()=>false),null);
 assert.equal(selectVisibleTrack([clear],39,x=>x),null);
});
test("render-only ripples, invalid projections, and out-of-reticle marks cannot grant evidence",()=>{
 const a={t:10,duration:29,x:0,y:0,z:0};
 assert.equal(selectVisibleTrack([{...a,ripple:true},{...a,x:NaN},{...a,x:.3}],15,x=>x),null);
});
