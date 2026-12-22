import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {generate} from "../dev/authoredWildlife.mjs";

const fixtures=[
 ["Buffalo",27228,19,"973033b01072dcf4acfd465db40d7bb20f8bce2fe7428458f999ab4defdc447e"],
 ["Bushpig",31328,19,"0ccf43646b9caabc427e62b28c04bdcb4625c31857b941787f0f7d96cf757fb3"],
 ["Ostrich",45084,14,"04fa0df4911e0f9e725366fdb55a564a93afe3fc5c282c4dbed49f3844ed5188"]
];
const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
for(const [name,triangles,joints,hash] of fixtures){
 test(name+" shipped model exactly matches the original sculptor and pinned review bytes",()=>{
  const {bytes,stats}=generate(name);
  const shipped=readFileSync(new URL("../src/assets/"+name.toLowerCase()+"-v2.glb",import.meta.url));
  assert.equal(stats.triangles,triangles);
  assert.equal(stats.joints,joints);
  assert.equal(stats.bytes,shipped.length);
  assert.equal(digest(shipped),hash);
  assert.deepEqual(Buffer.from(bytes),shipped);
  assert.ok(stats.bounds[1][0]>-.02,"feet should start near the support plane");
  assert.ok(stats.bounds[1][1]>1);
 });
}
