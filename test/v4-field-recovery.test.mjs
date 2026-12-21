import test from "node:test";import assert from "node:assert/strict";
import {createFieldRecovery} from "../src/v4FieldRecovery.js";
test("recovery requires settled visible downed wildlife and cannot pay twice",()=>{
 const book=createFieldRecovery(),a={mode:"down",impacts:[{}]},facts={distance:80,weather:"Clear"};
 assert.equal(book.mark(a,facts),true);facts.distance=1;
 assert.equal(book.mark(a,facts),false);assert.equal(book.claim(a,true),null);
 a.settled=true;assert.equal(book.claim(a,false),null);
 assert.equal(book.claim(a,true).distance,80);assert.equal(book.claim(a,true),null);
 assert.equal(book.mark({mode:"down",naturalLoss:true,impacts:[{}]},facts),false);
 assert.deepEqual(book.outstanding(),[]);
});
