import test from "node:test";
import assert from "node:assert/strict";
import {observationMemory} from "../src/v4ObservationMemory.js";
test("retains a detached snapshot for eight seconds without pretending it is live",()=>{
 const m=observationMemory(),profile={name:"Whitetail",rows:[["Rack","140–150 in"]]};
 assert.equal(m.observe("buck-a",profile,5).live,true);
 profile.rows[0][1]="changed";
 assert.equal(m.recall(13).profile.rows[0][1],"140–150 in");
 assert.equal(m.recall(13).live,false);
 assert.equal(m.recall(13.01),null);
});
test("pin preserves the identified animal until unpin or explicit clear",()=>{
 const m=observationMemory();
 m.observe("buck-a",{name:"A"},2);
 assert.equal(m.pin(3),true);
 assert.equal(m.observe("buck-b",{name:"B"},20).identity,"buck-a");
 assert.equal(m.recall(20).pinned,true);
 assert.equal(m.unpin(20),null);
 m.observe("buck-b",{name:"B"},21);m.pin(22);m.clear();
 assert.equal(m.recall(23),null);
});
test("rejects time regression and invalid or expired observations",()=>{
 const m=observationMemory();m.observe("buck-a",{name:"A"},10);
 assert.equal(m.observe("buck-b",{name:"B"},9),null);
 assert.equal(m.recall(9),null);
 assert.equal(m.observe("",{},11),null);
 assert.equal(m.pin(19),false);
});
