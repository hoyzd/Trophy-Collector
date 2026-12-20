import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {outputs} from "../dev/build.mjs";

test("the worker and displayed build fingerprint match every shipped game file",()=>{
  for(const [file,expected] of Object.entries(outputs())){
    assert.ok(readFileSync(new URL("../"+file,import.meta.url),"utf8")===expected,
      file+" stale, run npm run build and commit both generated files");
  }
});
