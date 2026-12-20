import test from "node:test";
import assert from "node:assert/strict";
import {packCrown,unpackCrown} from "../src/v4PackedCrown.js";
const part={side:1,kind:"Beam",radius:2.71,palm:true,tip:.047,broken:false,path:Array.from({length:100},(_,i)=>[Math.sin(i)*10,Math.cos(i)*i,i/7])};
test("packed crown preserves every coordinate and renderer metadata without rounding",()=>{
 const original=[part],packed=packCrown(original),decoded=unpackCrown(packed);
 assert.deepEqual(decoded,original);
 assert.equal(JSON.stringify(packed).length<JSON.stringify(original).length,true);
});
test("malformed, truncated and oversized archives fail closed",()=>{
 const packed=packCrown([part]);
 assert.equal(unpackCrown({...packed,coordinates:packed.coordinates.slice(1)}),null);
 assert.equal(unpackCrown({...packed,segments:[{...packed.segments[0],count:513}]}),null);
 assert.equal(packCrown([{...part,path:[[0,0,NaN],[1,2,3]]}]),null);
 assert.deepEqual(unpackCrown(packCrown([])),[]);
});
