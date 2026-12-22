import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
const sourceReport=JSON.parse(readFileSync(new URL("../dev/scenery-intake/pine-card-report.json",import.meta.url)));
const report=JSON.parse(readFileSync(new URL("../dev/scenery-intake/woodland-card-report.json",import.meta.url)));
const coastal=JSON.parse(readFileSync(new URL("../dev/scenery-intake/coastal-card-report.json",import.meta.url)));
const forest=JSON.parse(readFileSync(new URL("../dev/scenery-intake/forest-card-report.json",import.meta.url)));
test("region pine cards are distinct pinned, licensed alpha WebP derivatives inside mobile transfer budget",()=>{
 assert.equal(report.length,5);
 assert.equal(new Set(sourceReport.map(v=>v.sourceMesh)).size,3);
 assert.deepEqual(report.slice(0,3).map(v=>v.sourceSha256),sourceReport.map(v=>v.sha256));
 assert.ok(report.slice(3).every(v=>v.sourceKind.startsWith("original mature")));
 let total=0;
 assert.equal(coastal.length,2);
 assert.ok(coastal.every(v=>v.source.startsWith("original generated")));
 const source=readFileSync(new URL("../dev/scenery-intake/sources/coastal-original.png",import.meta.url));
 assert.ok(coastal.every(v=>v.sourceSha256===createHash("sha256").update(source).digest("hex")));
 const forestSource=readFileSync(new URL("../dev/scenery-intake/sources/forest-original.png",import.meta.url));
 assert.equal(forest.length,4);assert.ok(forest.every(v=>v.sourceSha256===createHash("sha256").update(forestSource).digest("hex")));
 for(const row of [...report,...coastal,...forest]){
  const data=readFileSync(new URL("../src/assets/"+row.asset,import.meta.url));total+=data.length;
  assert.equal(createHash("sha256").update(data).digest("hex"),row.sha256);
  assert.equal(data.subarray(0,4).toString(),"RIFF");assert.equal(data.subarray(8,12).toString(),"WEBP");
  if(row.alpha!==false){assert.equal(data.subarray(12,16).toString(),"VP8X");assert.ok(data[20]&16);} // exact alpha cards; bark tiles intentionally opaque
  assert.ok(row.height<=520&&row.width<=340&&row.bytes===data.length);
 }
 assert.ok(total<=320*1024);
 const credits=readFileSync(new URL("../src/assets/README.md",import.meta.url),"utf8");
 assert.ok(credits.includes("pine_sapling_small")&&credits.includes("CC0"));
});
