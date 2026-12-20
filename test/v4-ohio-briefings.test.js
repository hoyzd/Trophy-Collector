import test from "node:test";
import assert from "node:assert/strict";
import {ohioContinuationBriefings} from "../src/v4OhioBriefings.js";
import {ohioChapters} from "../src/v4OhioCampaign.js";
test("all thirty-two continuation assignments have distinct briefings, rewards and valid sites",()=>{
 const jobs=ohioChapters.slice(1).flatMap(c=>c.contracts);
 assert.equal(Object.keys(ohioContinuationBriefings).length,32);
 assert.equal(new Set(Object.values(ohioContinuationBriefings).map(b=>b.intro)).size,32);
 assert.equal(new Set(Object.values(ohioContinuationBriefings).map(b=>b.after)).size,32);
 for(const job of jobs){
  const b=ohioContinuationBriefings[job.id];
  assert.ok(b&&b.site>=0&&b.site<6&&b.reward>=100&&b.reward<=300&&b.xp===40);
 }
});
