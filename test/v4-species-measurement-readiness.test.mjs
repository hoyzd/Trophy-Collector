import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {candidateMeasurementMethods,inspectCandidateDonorBounds,inspectIndividualMeasurement,inspectEasternAppendageMeasurement,auditCandidateRarityCalibration,auditEasternAgeSequence,auditEasternSexGeometry,auditDuskyGrouseDisplayGeometry} from "../planning/v4SpeciesMeasurementReadiness.js";
import {genome} from "../src/dna.js";
import {trophyRarities,trophyScoreCutoffs} from "../src/genetics.js";
const id="1".repeat(32),commit="a".repeat(40),hex="a".repeat(64);
async function manifest(name,t){
 const env=process.env.PHASE7_MEASUREMENT_MANIFESTS;
 if(env)return JSON.parse(env).find(m=>m.species===name)??null;
 try{return JSON.parse(await readFile(new URL("../dev/model-intake/"+(name==="Marmot"?"marmot":"pronghorn")+"-original-manifest.json",import.meta.url),"utf8"));}
 catch(err){if(err.code==="ENOENT"){t.skip("Independent exact donor manifest not present");return null;}throw err;}
}
test("neutral actual donor bounding boxes are geometry facts, not individual weight, age, score, or rarity",async t=>{
 for(const name of ["Pronghorn","Marmot"]){
  const m=await manifest(name,t);if(!m)return;
  const opts={manifestCommit:process.env.PHASE7_MEASUREMENT_MANIFEST_COMMIT??commit,axes:"x-forward-y-up-z-width",units:"m"},r=inspectCandidateDonorBounds(m,opts);
  assert.equal(r.supported,true);assert.equal(r.score,null);assert.equal(r.rarity,null);assert.equal(r.releaseAuthorized,false);
  assert.equal(r.measurement.extentXcm,(m.bounds[0][1]-m.bounds[0][0])*100);
  assert.equal(r.measurement.unit,"cm");assert.equal(r.storedWeightKg,undefined);
  assert.equal(inspectCandidateDonorBounds(m,{...opts,units:"unknown"}).supported,false);
  assert.equal(inspectCandidateDonorBounds({...m,sourceCommit:null},opts).supported,false);
 }
});
const g={seed:id,age:4,maturity:1,sex:"Male",kg:3.6,version:2},body={identity:id,species:"Marmot",bodyVersion:"review-marmot-fixture",complete:true,partsUnit:"cm",parts:[],measured:true,lengthCm:55,heightCm:20,widthCm:15};
test("canonical body measurement needs exact rendered dimensions, never inferred weight or generic antler metrics",()=>{
 const r=inspectIndividualMeasurement({spec:{name:"Marmot"},genes:g,rendered:body});
 assert.equal(r.measurement.method,"body-volume-proxy-v1");assert.equal(r.measurement.value,16500);assert.equal(r.storedWeightKg,3.6);
 assert.equal(r.weightMeasured,false);assert.equal(r.score,null);assert.equal(r.rarity,null);
 assert.equal(inspectIndividualMeasurement({spec:{name:"Marmot"},genes:g,rendered:{...body,measured:false}}).supported,false);
 assert.equal(inspectIndividualMeasurement({spec:{name:"Marmot"},genes:g,rendered:{...body,identity:"wrong"}}).supported,false);
 assert.equal(inspectIndividualMeasurement({spec:{name:"Marmot"},genes:{...g,maturity:.3},rendered:body}).cohortEligibleForCalibration,false);
 assert.equal(inspectIndividualMeasurement({spec:{name:"Warbler"},genes:g,rendered:body}).supported,false);
});
test("canonical horn path capture is geometry-first and shed sheaths cannot acquire a score",()=>{
 const horn={side:-1,kind:"Horn",radius:1,path:[[0,0,0],[0,20,0]]};
 const r={...body,species:"Pronghorn",bodyVersion:"review-pronghorn-fixture",parts:[horn]};
 const v=inspectIndividualMeasurement({spec:{name:"Pronghorn"},genes:g,rendered:r});
 assert.equal(v.measurement.method,"geometry-raw-v1");assert.equal(v.rarity,null);
 assert.equal(inspectIndividualMeasurement({spec:{name:"Pronghorn"},genes:{...g,sex:"Female"},rendered:r}).cohortEligibleForCalibration,false);
 assert.equal(inspectIndividualMeasurement({spec:{name:"Pronghorn"},genes:g,rendered:{...r,parts:[]}}).supported,false);
 assert.equal(inspectIndividualMeasurement({spec:{name:"Pronghorn"},genes:g,rendered:{...r,partsUnit:"m"}}).supported,false);
});
test("Eastern adult male appendage spans remain separate physical geometry values; no invented game points",()=>{
 const identity={seed:id,sex:"Male",months:36,dna:genome(id)};
 const candidate={id,months:36,dna:identity.dna,reviewOnly:true,releaseReady:false};
 const measurement={identity:id,reviewOnly:true,trophyScore:null,rarity:null,actualModelLengthsM:{Beard:.22,SpurL:.03,SpurR:.027}};
 const args={candidate,identity,measurement,bodyVersion:"review-eastern-fixture",sourceCommit:commit};
 const r=inspectEasternAppendageMeasurement(args);
 assert.equal(r.measurement.beardSpanCm,22);assert.equal(r.measurement.leftSpurSpanCm,3);assert.equal(r.measurement.rightSpurSpanCm,2.7);
 assert.equal(r.cohortEligibleForCalibration,false);assert.equal(r.score,null);assert.equal(r.rarity,null);
 assert.equal(inspectEasternAppendageMeasurement({...args,identity:{...identity,sex:"Female"}}).supported,false);
 assert.equal(inspectEasternAppendageMeasurement({...args,measurement:{...measurement,identity:"other"}}).supported,false);
 assert.equal(inspectEasternAppendageMeasurement({...args,measurement:{...measurement,trophyScore:90}}).supported,false);
});
test("calibration never accepts unsupported age or sex, stale points thresholds, or raw geometry units",()=>{
 assert.deepEqual(trophyRarities,["Common","Uncommon","Rare","Super Rare","Legendary","Mythical","Once in a Lifetime","Unicorn"]);
 const args={spec:{name:"Pronghorn"},genes:{...g,sex:"Female"},sourceCommit:commit,generatorVersion:0,cohort:"mature-female",method:"canonical-game-points-v1",cutoffs:[100,120,140],scoreHistogram:[[80,65536]]};
 assert.equal(auditCandidateRarityCalibration(args).reason,"female-pronghorn-upper-tiers-disabled");
 const mature={...args,genes:{...g,stage:"Hard sheath"},cohort:"mature-male"};
 assert.equal(auditCandidateRarityCalibration({...mature,genes:{...g,maturity:.4}}).ready,false);
 assert.equal(auditCandidateRarityCalibration({...mature,spec:{name:"Eastern wild turkey"}}).ready,false);
 assert.equal(auditCandidateRarityCalibration({...mature,method:"geometry-raw-v1"}).reason,"wrong-calibration-measurement-method");
 assert.equal(auditCandidateRarityCalibration({...mature,cutoffs:[100,120,110]}).ready,false);
 const cut=trophyScoreCutoffs(mature.spec,mature.genes);
 if(cut){
  // This is a fixture regression for the validator, NOT actual calibration.
  const h=[[Math.floor(cut[0])-1,65209],[cut[0],295],[cut[1],26],[cut[2],6]];
  const v=auditCandidateRarityCalibration({...mature,cutoffs:cut,scoreHistogram:h});
  assert.equal(v.ready,true);assert.equal(v.releaseAuthorized,false);assert.deepEqual(v.observed,[327,32,6]);
  assert.equal(auditCandidateRarityCalibration({...mature,cutoffs:cut,scoreHistogram:[[cut[2],65536]]}).ready,false);
 }
});

test("exact staged Eastern phenotype preserves recorded identity and does not grant female/juvenile measurement",async t=>{
 let mod;
 try{mod=await import("../dev/model-intake/phase7-eastern-turkey/individual.mjs");}
 catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"){t.skip("Independent Eastern review module absent");return;}throw err;}
 const identity={seed:id,sex:"Male",months:36,dna:genome(id),condition:1};
 const c=mod.easternAdultMale(identity);
 assert.equal(c.id,id);assert.equal(c.rarity,null);assert.equal(c.score,null);
 for(const i of [{...identity,months:12},{...identity,sex:"Female"}])assert.equal(mod.easternAdultMale(i),null);
 // Fixture vertices exercise the actual staged measurement API only; real
 // GPU geometry is required separately before promoting measurement evidence.
 const q={anchor:[0,0,0],points:Array.from({length:30},(_,n)=>[n*.001,0,0])};
 const m=mod.measuredEasternAppendages(c,{Beard:q,SpurL:q,SpurR:q});
 const r=inspectEasternAppendageMeasurement({candidate:c,identity,measurement:m,bodyVersion:"eastern-review-fixture",sourceCommit:commit});
 assert.equal(r.supported,true);assert.equal(r.score,null);assert.equal(r.rarity,null);
});

test("exact Pronghorn shared formation and recorded metrics stay identical; mature histogram diagnostics use canonical cutoffs",async t=>{
 let review,genetics,trophy,report;
 try{
  review=await import("../src/v4ExpansionSpeciesReview.js");
  genetics=await import("../src/genetics.js");
  trophy=await import("../src/trophy.js");
  const env=process.env.PHASE7_RARITY_REPORT;
  report=env?JSON.parse(env):JSON.parse(await readFile(new URL("../dev/model-intake/review-rarity-report.json",import.meta.url),"utf8"));
 }catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"||err.code==="ENOENT"){t.skip("Independent candidate genetics/histogram source absent");return;}throw err;}
 const spec=review.expansionSpeciesReview.Pronghorn,life={sex:"Male",months:72,month:8,year:3,generatorVersion:2},g=genetics.genetics(spec,id,1,false,life);
 const rendered={species:spec.name,identity:id,bodyVersion:"pronghorn-review-shared-path",complete:true,partsUnit:"cm",parts:trophy.formation(spec,g)};
 assert.equal(rendered.parts.filter(p=>p.kind==="Prong").length,2);
 const m=inspectIndividualMeasurement({spec,genes:g,rendered});assert.equal(m.supported,true);assert.equal(m.cohortEligibleForCalibration,true);
 assert.equal(m.measurement.value,g.metrics.total+.42*g.metrics.spread+.9*g.metrics.mass-.24*g.metrics.difference);
 const bad=structuredClone(rendered);bad.parts[0].path.at(-1)[1]+=10;
 assert.equal(inspectIndividualMeasurement({spec,genes:g,rendered:bad}).reason,"rendered-measurement-diverges-from-recorded-phenotype");
 const shed=genetics.genetics(spec,id,1,false,{...life,month:0});
 assert.equal(inspectIndividualMeasurement({spec,genes:shed,rendered:{...rendered,parts:trophy.formation(spec,shed)}}).supported,false);
 assert.equal(report.length,6);
 let count=0;
 for(const row of report){
  const species=review.expansionSpeciesReview[row.species],rev=row.revision==="legacy"?0:row.revision,genes=genetics.genetics(species,id,1,false,{...life,sex:row.sex,generatorVersion:rev||null});
  const scoreHistogram=Object.entries(row.histogram).map(([n,c])=>[Number(n),c]);
  const r=auditCandidateRarityCalibration({spec:species,genes,sourceCommit:process.env.PHASE7_RARITY_SOURCE_COMMIT??commit,generatorVersion:rev,cohort:"mature-"+row.sex.toLowerCase(),method:"canonical-game-points-v1",cutoffs:row.cutoffs,scoreHistogram});
  assert.equal(r.ready,true,JSON.stringify({species:row.species,sex:row.sex,rev,result:r}));
  assert.equal(r.count,row.adultCount);assert.deepEqual(r.observed,row.counts);assert.equal(r.releaseAuthorized,false);count+=r.count;
 }
 assert.equal(count,393216);
});

test("paired Eastern same-individual age report checks exact candidate/source hashes, skinned counts and separate growth",async t=>{
 let mod;
 try{mod=await import("../dev/model-intake/phase7-eastern-turkey/individual.mjs");}
 catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"){t.skip("Independent Eastern review module absent");return;}throw err;}
 let exact=process.env.PHASE7_EASTERN_MEASUREMENT_REPORT;
 let pinned=false;
 if(!exact)try{exact=await readFile(new URL("../docs/phase7/evidence/eastern-partial-measurement-fc73da8c.json",import.meta.url),"utf8");pinned=true;assert.equal(createHash("sha256").update(exact).digest("hex"),"baed2f9faca3f130270466a39e513e9a45b821b5284c74215417111133b78fd2");}catch(err){if(err.code!=="ENOENT")throw err;}
 const youngIdentity={seed:exact?"ab".repeat(16):id,dna:exact?"aa".repeat(46):genome(id),months:24,sex:"Male",condition:1};
 const oldIdentity={...youngIdentity,months:72},youngCandidate=mod.easternAdultMale(youngIdentity),oldCandidate=mod.easternAdultMale(oldIdentity);
 const fixture=m=>({m:{identity:youngIdentity.seed,actualModelLengthsM:{Beard:m,SpurL:m/8,SpurR:m/9},reviewOnly:true,trophyScore:null,rarity:null},counts:{Beard:50,SpurL:24,SpurR:24}});
 const report=exact?JSON.parse(exact):{young:fixture(.18),old:fixture(.25)};
 const args={report,youngIdentity,oldIdentity,youngCandidate,oldCandidate,bodyVersion:"eastern-adult-male-review-v1",
  sourceCommit:process.env.PHASE7_EASTERN_SOURCE_COMMIT??(pinned?"a93687bd01a96bae6ae4f428616f11f2fa878356":commit),candidateSha256:process.env.PHASE7_EASTERN_CANDIDATE_SHA??(pinned?"ebb45857100598a558189cb200c47fe92a0dc5ccb1c5ab25aed3a5ae502e0ce7":hex),
  measurementReportSha256:process.env.PHASE7_EASTERN_MEASUREMENT_SHA??(pinned?"baed2f9faca3f130270466a39e513e9a45b821b5284c74215417111133b78fd2":hex),visualStatus:process.env.PHASE7_EASTERN_VISUAL_STATUS??(exact?"partial-review":"unreviewed")};
 if(exact)assert.equal(createHash("sha256").update(exact).digest("hex"),args.measurementReportSha256);
 const r=auditEasternAgeSequence(args);assert.equal(r.supported,true,JSON.stringify(r));assert.equal(r.score,null);assert.equal(r.rarity,null);assert.equal(r.releaseAuthorized,false);assert.equal(r.visualStatus,args.visualStatus);
 assert.equal(auditEasternAgeSequence({...args,visualStatus:"approved"}).supported,false);
 const bad=structuredClone(report);bad.old.counts.SpurL+=1;
 assert.equal(auditEasternAgeSequence({...args,report:bad}).supported,false);
 const noGrowth=structuredClone(report);noGrowth.old.m.actualModelLengthsM.Beard=noGrowth.young.m.actualModelLengthsM.Beard;
 assert.equal(auditEasternAgeSequence({...args,report:noGrowth}).supported,false);
 assert.equal(auditEasternAgeSequence({...args,oldIdentity:{...oldIdentity,seed:"99".repeat(16)}}).supported,false);
 if(args.visualStatus==="partial-review"){
  assert.ok(r.attachmentMm?.every(v=>v.left<12&&v.right<12));
  const detached=structuredClone(report);detached.old.attachmentM.SpurL=.021;
  assert.equal(auditEasternAgeSequence({...args,report:detached}).reason,"missing-or-detached-spur-geometry");
  const noAttachment=structuredClone(report);delete noAttachment.young.attachmentM;
  assert.equal(auditEasternAgeSequence({...args,report:noAttachment}).supported,false);
 }
 if(exact)console.log("Exact Eastern paired measured geometry",JSON.stringify({young:r.young,old:r.old,vertexCounts:r.vertexCounts,attachmentMm:r.attachmentMm,visualStatus:r.visualStatus}));
});

test("actual Eastern male/hen folded sampled extents are separate adult sex cohorts, not the same living animal changing sex",async t=>{
 let mod;
 try{mod=await import("../dev/model-intake/phase7-eastern-turkey/hen_variant.mjs");}catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"){t.skip("Independent hen review module absent");return;}throw err;}
 const identity={seed:"ab".repeat(16),dna:"aa".repeat(46),months:36,condition:1};
 const male=mod.reviewEasternAdult({...identity,sex:"Male"}),female=mod.reviewEasternAdult({...identity,sex:"Female"});
 assert.ok(male&&female);assert.equal(mod.reviewEasternAdult({...identity,sex:"Female",months:3}),null);
 let raw=process.env.PHASE7_EASTERN_SEX_REPORT;
 if(!raw)try{raw=await readFile(new URL("../docs/phase7/evidence/eastern-adult-sex-a723a22e.json",import.meta.url),"utf8");}catch(err){if(err.code==="ENOENT"){t.skip("Exact adult sex browser report absent");return;}throw err;}
 const reportSha=createHash("sha256").update(raw).digest("hex");assert.equal(reportSha,"49352dca9a58a22c24ae073ff886f6215247f401e2f9f267c52b84079e132246");
 const args={male,female,report:JSON.parse(raw),sourceCommit:"a723a22ec9077dfb848a3ce2fef02fa0d361f06f",
  assetShaBySex:{Male:"ebb45857100598a558189cb200c47fe92a0dc5ccb1c5ab25aed3a5ae502e0ce7",Female:"29578f875051768c781c2f6259466df907b25b5072deba79704d34d74538e643"},
  measurementReportSha256:reportSha,visualStatus:"partial-review"};
 const r=auditEasternSexGeometry(args);assert.equal(r.supported,true,JSON.stringify(r));assert.equal(r.score,null);assert.equal(r.rarity,null);
 assert.deepEqual(r.male,{lengthExtentCm:118.3,heightExtentCm:91.8,joints:34});
 assert.deepEqual(r.female,{lengthExtentCm:85.7,heightExtentCm:71.5,joints:31});
 assert.equal(r.releaseAuthorized,false);assert.equal(r.method,"sampled-folded-skinned-model-bounds-v1");
 assert.equal(auditEasternSexGeometry({...args,female:male}).supported,false);
 assert.equal(auditEasternSexGeometry({...args,visualStatus:"approved"}).supported,false);
});
test("actual original Dusky sex-specific skinned glide spans and male display extent, no invented female display or score",async t=>{
 let mod;
 try{mod=await import("../dev/model-intake/phase7-dusky-grouse/adult_variant.mjs");}catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"){t.skip("Independent Dusky review module absent");return;}throw err;}
 const identity={seed:"ab".repeat(16),dna:"aa".repeat(46),months:36,condition:1};
 const male=mod.reviewDuskyAdult({...identity,sex:"Male"}),female=mod.reviewDuskyAdult({...identity,sex:"Female"});
 assert.ok(male&&female);assert.equal(mod.reviewDuskyAdult({...identity,sex:"Male",months:1}),null);
 let raw=process.env.PHASE7_DUSKY_SEX_REPORT;
 if(!raw)try{raw=await readFile(new URL("../docs/phase7/evidence/dusky-adult-sex-a723a22e.json",import.meta.url),"utf8");}catch(err){if(err.code==="ENOENT"){t.skip("Exact Dusky browser report absent");return;}throw err;}
 const reportSha=createHash("sha256").update(raw).digest("hex");assert.equal(reportSha,"aeb9aca3b8ff6edcbace7ae6d249f90340fe37320c2467a247f92ac7f6000076");
 const args={male,female,report:JSON.parse(raw),sourceCommit:"a723a22ec9077dfb848a3ce2fef02fa0d361f06f",
  assetShaBySex:{Male:"eb08279463e3fb5387a01ede833c53881ce3b6e83aa5a6b0276ebf7148ff4645",Female:"e168f6e235d283d7b680856ccbb3be3bb51b4082fd9941465dae45941d5e3c32"},
  measurementReportSha256:reportSha,visualStatus:"partial-review"};
 const r=auditDuskyGrouseDisplayGeometry(args);assert.equal(r.supported,true,JSON.stringify(r));assert.equal(r.score,null);assert.equal(r.rarity,null);assert.equal(r.releaseAuthorized,false);
 assert.equal(r.male.glideSpanCm,69.1);assert.equal(r.female.glideSpanCm,63.7);assert.ok(r.male.displaySacExtentMm>r.male.foldedSacExtentMm*40);assert.equal(r.female.displaySacExtentMm,null);
 const wrong=structuredClone(args.report);wrong[1].reveal=.05;
 assert.equal(auditDuskyGrouseDisplayGeometry({...args,report:wrong}).supported,false);
});
