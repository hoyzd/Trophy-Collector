import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {auditCandidateMotionEvidence} from "../planning/v4CandidateMotionEvidence.js";
const rows=JSON.parse(process.env.PHASE7_MOTION_RECORDS??await readFile(new URL("../docs/phase7/evidence/original-motion-review-2-metrics.json",import.meta.url),"utf8"));
test("actual 120 sampled browser frames validate exact asset/source and retain failures",()=>{
 const [p,m]=rows.map(({manifest,report})=>auditCandidateMotionEvidence(manifest,report));
 assert.equal(p.valid,true);assert.equal(m.valid,true);
 assert.deepEqual(p.flaggedFrames.map(x=>[x.stage,x.frame]),[[5,0],[5,5]]);
 assert.equal(m.flaggedFrames.length,0);
 assert.equal(p.uniqueEdges,42390);assert.equal(m.uniqueEdges,48654);
 for(const r of [p,m]){assert.equal(r.sampledFrames,60);assert.equal(r.sampledPoses,6);assert.equal(r.score,null);assert.equal(r.rarity,null);assert.equal(r.physicalDeviceVerified,false);assert.equal(r.releaseAuthorized,false);}
 assert.equal(p.numericalReview,"repair-required");assert.equal(m.numericalReview,"no-flags-in-sampled-frames");
});
test("truncated duplicates, false clear flags, mismatched source and unbound approval fail closed",()=>{
 const {manifest,report}=rows[0];const check=mut=>{const r=structuredClone(report);mut(r);assert.equal(auditCandidateMotionEvidence(manifest,r).valid,false);};
 check(r=>r.data.frameMetrics.pop());
 check(r=>r.data.frameMetrics[1]=r.data.frameMetrics[0]);
 check(r=>r.data.frameMetrics.find(f=>f.requiresRepair).requiresRepair=false);
 check(r=>r.data.frameMetrics[0].edges++);
 check(r=>r.rawSha256="0".repeat(64));
 check(r=>r.sourceCommit="0".repeat(40));
 check(r=>r.visualAcceptance=true);
});
