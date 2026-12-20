import test from "node:test";
import assert from "node:assert/strict";
import {tagTrack,readTrackProof} from "../src/v4TrackProof.js";
const a={spec:{name:"Whitetail"},genes:{seed:"buck"}};
const t=tagTrack(a,{slotId:"37",region:7,site:1,time:10,duration:29});
const c={sessionId:"s",region:7,site:1,now:15,visible:true};
test("track objective proof is tied to the rendered track's actual animal",()=>{
 assert.equal(readTrackProof(t,c).animalId,"buck");assert.equal(readTrackProof(t,c).species,"Whitetail");
 assert.equal(readTrackProof(t,{...c,visible:false}),null);
 assert.equal(readTrackProof(t,{...c,site:2}),null);
});
test("expired tracks and water ripples cannot grant evidence",()=>{
 assert.equal(readTrackProof(t,{...c,now:39}),null);
 assert.equal(tagTrack(a,{slotId:"1",region:7,site:1,time:10,duration:29,ripple:true}),null);
});
