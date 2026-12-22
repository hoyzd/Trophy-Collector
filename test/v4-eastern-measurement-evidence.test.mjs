import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {bindEasternMeasurementEvidence} from "../planning/v4EasternMeasurementEvidence.js";
import {auditEasternAgeSequence,auditEasternSexGeometry} from "../planning/v4SpeciesMeasurementReadiness.js";
let moduleDir=process.env.PHASE7_EASTERN_MODULE_DIR;
const dir=moduleDir?new URL(moduleDir):new URL("../dev/model-intake/phase7-eastern-turkey/",import.meta.url);
const packageFile=process.env.PHASE7_EASTERN_BOUND_PACKAGE??await readFile(new URL("../docs/phase7/evidence/eastern-motion-measurement-bdf44567.json",import.meta.url),"utf8");
const fixture=JSON.parse(packageFile),bound=bindEasternMeasurementEvidence(fixture);
test("new actual software browser reports bind exact male/female model and raw evidence, not approval",()=>{
 assert.equal(bound.valid,true);assert.equal(bound.physicalDeviceVerified,false);assert.equal(bound.releaseAuthorized,false);
 assert.equal(bound.score,null);assert.equal(bound.rarity,null);
 assert.equal(bindEasternMeasurementEvidence({...fixture,measurementBytes:fixture.measurementBytes+" "}).valid,false);
 assert.equal(bindEasternMeasurementEvidence({...fixture,maleManifest:{...fixture.maleManifest,sha256:"0".repeat(64)}}).valid,false);
 assert.equal(bindEasternMeasurementEvidence({...fixture,evidence:{...fixture.evidence,status:"approved"}}).valid,false);
});
test("latest same-individual age and separate sex cohort geometry are physically measured, still review-only",async t=>{
 let maleModule,sexModule;try{maleModule=await import(new URL("individual.mjs",dir));sexModule=await import(new URL("hen_variant.mjs",dir));}catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"){t.skip("Exact independent Eastern model modules absent");return;}throw err;}
 const seed="ab".repeat(16),dna="aa".repeat(46),youngIdentity={seed,dna,months:24,sex:"Male",condition:1},oldIdentity={...youngIdentity,months:72};
 const ages=auditEasternAgeSequence({report:bound.measurement,youngIdentity,oldIdentity,youngCandidate:maleModule.easternAdultMale(youngIdentity),oldCandidate:maleModule.easternAdultMale(oldIdentity),bodyVersion:"eastern-adult-male-review-v2",sourceCommit:fixture.sourceCommit,candidateSha256:bound.modelShaBySex.Male,measurementReportSha256:bound.measurementReportSha256,visualStatus:bound.visualStatus});
 assert.equal(ages.supported,true);assert.deepEqual(ages.attachmentMm,[{left:5.1,right:5},{left:5.1,right:5}]);
 const identity={seed,dna,months:36,condition:1},male=sexModule.reviewEasternAdult({...identity,sex:"Male"}),female=sexModule.reviewEasternAdult({...identity,sex:"Female"});
 const sex=auditEasternSexGeometry({male,female,report:bound.sexReport,sourceCommit:fixture.sourceCommit,assetShaBySex:bound.modelShaBySex,measurementReportSha256:bound.sexReportSha256,visualStatus:bound.visualStatus});
 assert.equal(sex.supported,true);assert.deepEqual(sex.male,{lengthExtentCm:116.5,heightExtentCm:97.7,joints:34});assert.deepEqual(sex.female,{lengthExtentCm:85.5,heightExtentCm:72.2,joints:31});
 for(const r of [ages,sex]){assert.equal(r.score,null);assert.equal(r.rarity,null);assert.equal(r.releaseAuthorized,false);}
});
