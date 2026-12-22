import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
const report=JSON.parse(readFileSync(new URL("../dev/scenery-intake/pine-card-report.json",import.meta.url)));
test("region pine cards are distinct pinned, licensed alpha WebP derivatives inside mobile transfer budget",()=>{
 assert.equal(report.length,3);
 assert.equal(new Set(report.map(v=>v.sourceMesh)).size,3);
 let total=0;
 for(const row of report){
  const data=readFileSync(new URL("../src/assets/"+row.asset,import.meta.url));total+=data.length;
  assert.equal(createHash("sha256").update(data).digest("hex"),row.sha256);
  assert.equal(data.subarray(0,4).toString(),"RIFF");assert.equal(data.subarray(8,12).toString(),"WEBP");
  assert.equal(data.subarray(12,16).toString(),"VP8X");
  assert.ok(data[20]&16); // WebP extended header alpha bit
  assert.ok(row.height<=576&&row.width<=384&&row.sourceTriangles>100000);
 }
 assert.ok(total<350*1024);
 const credits=readFileSync(new URL("../src/assets/README.md",import.meta.url),"utf8");
 assert.ok(credits.includes("pine_sapling_small")&&credits.includes("CC0"));
});
