import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,existsSync} from "node:fs";
const base=new URL("../dev/model-intake/authored-textures/",import.meta.url),read=f=>readFileSync(new URL(f,base)),hash=b=>createHash("sha256").update(b).digest("hex");
test("original hair material is source-pinned, compact and exists only in review assets",()=>{
 const rows=JSON.parse(read("fur-detail-report.json")),srcHash=hash(read("fur-detail-source.png"));assert.equal(rows.length,2);
 assert.equal(new Set(rows.map(r=>r.species)).size,2);let total=0;
 for(const r of rows){const b=read(r.asset);total+=b.length;assert.equal(hash(b),r.sha256);assert.equal(r.sourceSha256,srcHash);assert.equal(r.bytes,b.length);assert.equal(r.reviewOnly,true);assert.equal(r.liveRegistration,false);assert.equal(r.width,384);assert.equal(r.height,384);assert.ok(!existsSync(new URL("../src/assets/"+r.asset,import.meta.url)));}
 assert.ok(total<120*1024);assert.ok(!readFileSync(new URL("../sw.js",import.meta.url),"utf8").includes("pronghorn-fur.webp"));
});
