import test from "node:test";import assert from "node:assert/strict";
import {readFileSync} from "node:fs";import {createHash} from "node:crypto";
import {expansionMammalModels} from "../src/v4ExpansionMammalModels.js";
import {species,regions} from "../src/game.js";
import {currentBodyVersion,supported} from "../src/wildlife.js";
test("all four registered revisions load immutable local GLB files, not remote donors",()=>{
 for(const [name,entry] of Object.entries(expansionMammalModels)){
  const b=readFileSync(new URL("../src/assets/"+entry.file,import.meta.url));
  assert.equal(b.subarray(0,4).toString(),"glTF");
  assert.equal(createHash("sha256").update(b).digest("hex"),entry.sha256);
  const spec=species.find(s=>s.name===name);
  assert.ok(supported(spec));assert.equal(currentBodyVersion(spec),entry.revision);
  assert.ok(regions.slice(8).every(r=>!r.includes(spec))); // partial rosters remain locked
 }
});
