// Build-time measurement evidence only. No gameplay award, live registration,
// rarity promotion, score override or historical animal reroll is authorized.
import {capturePhenotype} from "../src/v4Phenotype.js";
import {captureBodyDimensions,trophyMeasurement} from "../src/v4TrophyMeasurement.js";
import {validDNA} from "../src/dna.js";
import {trophyRarities,trophyScoreCutoffs} from "../src/genetics.js";
const finite=x=>typeof x==="number"&&Number.isFinite(x);
const positive=x=>finite(x)&&x>0;
const text=x=>typeof x==="string"&&x.length>0;
const sha=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
const sha256=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const seed=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
const natural=x=>Number.isSafeInteger(x)&&x>=0;
const sex=x=>["Male","Female"].includes(x);
const speciesMethods=Object.freeze({"Pronghorn":"geometry-raw-v1","Marmot":"body-volume-proxy-v1","Eastern wild turkey":"eastern-appendage-spans-v1"});
export const candidateMeasurementMethods=speciesMethods;
const unsupported=(species,reason)=>({species,supported:false,reason,measurement:null,score:null,rarity:null,reviewOnly:true,releaseAuthorized:false});
export function inspectCandidateDonorBounds(manifest,{manifestCommit,axes,units}={}){
 const name=manifest?.species;
 if(!Object.hasOwn(speciesMethods,name))return unsupported(name,"unsupported-species");
 if(!sha(manifestCommit)||!sha(manifest.sourceCommit)||!sha256(manifest.sha256)||manifest.reviewOnly!==true||
    manifest.liveRegistration!==false||manifest.visualAcceptance!==false||!text(manifest.provenance)||
    axes!=="x-forward-y-up-z-width"||units!=="m"||!Array.isArray(manifest.bounds)||manifest.bounds.length!==3||
    manifest.bounds.some(p=>!Array.isArray(p)||p.length!==2||!p.every(finite)||p[1]<=p[0]))
  return unsupported(name,"invalid-pinned-donor-geometry");
 // A neutral candidate's model bounding box can distinguish huge/squashed
 // assets. These are extents, not a measured animal's nose-tail/body length,
 // live weight, sex/age identity, or record-book measurements.
 const [extentXcm,extentYcm,extentZcm]=manifest.bounds.map(([min,max])=>(max-min)*100);
 return {species:name,supported:true,measurement:{method:"neutral-donor-bounds-v1",unit:"cm",extentXcm,extentYcm,extentZcm},
  candidateSha256:manifest.sha256,manifestCommit,sourceCommit:manifest.sourceCommit,score:null,rarity:null,reviewOnly:true,releaseAuthorized:false};
}
function individualCohort(g){
 if(!seed(g?.seed)||!sex(g.sex)||!finite(g.age)||g.age<0||!finite(g.maturity)||g.maturity<0||g.maturity>1)return null;
 return (g.maturity>=.95?"mature":"immature")+"-"+g.sex.toLowerCase();
}
export function inspectIndividualMeasurement({spec,genes,rendered}={}){
 const name=spec?.name,method=Object.hasOwn(speciesMethods,name)?speciesMethods[name]:null;
 if(!method||name==="Eastern wild turkey")return unsupported(name,"unsupported-canonical-individual-method");
 const cohort=individualCohort(genes);
 if(!cohort||rendered?.identity!==genes.seed||!text(rendered.bodyVersion)||rendered.complete!==true||
    rendered.species!==name||rendered.partsUnit!=="cm"||!Array.isArray(rendered.parts))return unsupported(name,"missing-exact-rendered-identity");
 let p=capturePhenotype(spec,genes,rendered);
 if(!p)return unsupported(name,"canonical-phenotype-capture-failed");
 if(name==="Pronghorn"){
  // Only the horn/prong parts actually captured by the shared renderer
  // are valid. A shed sheath, socket, or gene-derived length is not a trophy.
  if(!p.metrics||!p.parts.some(x=>x.kind==="Horn")||p.parts.some(x=>!["Horn","Prong"].includes(x.kind)))
   return unsupported(name,"no-exact-sheath-geometry");
  if(genes.sheathRevision===1&&(!genes.metrics||Object.keys(p.metrics).some(k=>k==="segments"?JSON.stringify(p.metrics[k])!==JSON.stringify(genes.metrics[k]):p.metrics[k]!==genes.metrics[k])))
   return unsupported(name,"rendered-measurement-diverges-from-recorded-phenotype");
 }else{
  if(p.parts.length)return unsupported(name,"body-species-unexpected-crown");
  p=captureBodyDimensions(p,rendered);
  if(!p)return unsupported(name,"actual-body-dimensions-required");
 }
 const m=trophyMeasurement(p,cohort);
 if(!m||m.method!==method)return unsupported(name,"wrong-canonical-measurement-method");
 // The measured raw geometry or body volume proxy is demonstrably not the
 // legacy points index, measured mass, or an upper-tier rarity classification.
 return {species:name,supported:true,measurement:m,bodyVersion:p.bodyVersion,
  storedWeightKg:p.storedWeightKg,weightMeasured:false,cohortEligibleForCalibration:cohort.startsWith("mature-")&&!(name==="Pronghorn"&&(genes.sex==="Female"||genes.stage!=="Hard sheath")),
  score:null,rarity:null,reviewOnly:true,releaseAuthorized:false};
}
export function inspectEasternAppendageMeasurement({candidate,identity,measurement,bodyVersion,sourceCommit}={}){
 const name="Eastern wild turkey";
 if(!seed(identity?.seed)||identity.sex!=="Male"||!validDNA(identity.dna)||!natural(identity.months)||identity.months<24||
    candidate?.id!==identity.seed||candidate.months!==identity.months||candidate.dna!==identity.dna||candidate.reviewOnly!==true||candidate.releaseReady!==false||
    measurement?.identity!==identity.seed||measurement.reviewOnly!==true||measurement.trophyScore!==null||measurement.rarity!==null||
    !sha(sourceCommit)||!text(bodyVersion))return unsupported(name,"missing-exact-eastern-adult-male-evidence");
 const v=measurement.actualModelLengthsM;
 if(!v||!["Beard","SpurL","SpurR"].every(k=>positive(v[k]))||Object.keys(v).length!==3)return unsupported(name,"actual-three-appendage-spans-required");
 // Preserve all three measured spans, no fabricated weighted score or
 // empirical rarity estimate before cohort distribution and visual review.
 return {species:name,supported:true,measurement:{species:name,identity:identity.seed,cohort:"adult-male-review",
   method:speciesMethods[name],unit:"cm",beardSpanCm:Math.round(v.Beard*1000)/10,leftSpurSpanCm:Math.round(v.SpurL*1000)/10,rightSpurSpanCm:Math.round(v.SpurR*1000)/10},
   bodyVersion,sourceCommit,weightMeasured:false,cohortEligibleForCalibration:false,score:null,rarity:null,reviewOnly:true,releaseAuthorized:false};
}
// Validate an independently generated canonical game-score calibration
// distribution; must not compare points with physical cm or volume proxies.
export function auditCandidateRarityCalibration({spec,genes,sourceCommit,generatorVersion,cohort,method,cutoffs,scoreHistogram,minimumSamples=65536}={}){
 const name=spec?.name,notReady=reason=>({species:name,cohort,ready:false,reason,rarities:[...trophyRarities],reviewOnly:true,releaseAuthorized:false});
 if(!["Pronghorn","Marmot"].includes(name)||!sha(sourceCommit)||!natural(minimumSamples)||minimumSamples<65536||
    !genes||genes.version!==2||!sex(genes.sex)||!finite(genes.age)||genes.age<0||genes.maturity<.95||genes.maturity>1||!finite(genes.maturity)||(genes.generatorVersion??0)!==generatorVersion||!natural(generatorVersion)||
    cohort!=="mature-"+genes.sex.toLowerCase())return notReady("unsupported-exact-calibration-cohort");
 if(name==="Pronghorn"&&genes.sex==="Female")return notReady("female-pronghorn-upper-tiers-disabled");
 if(name==="Pronghorn"&&genes.stage!=="Hard sheath")return notReady("pronghorn-hard-sheath-cohort-required");
 if(method!=="canonical-game-points-v1")return notReady("wrong-calibration-measurement-method");
 const canonical=trophyScoreCutoffs(spec,genes);
 if(!Array.isArray(canonical)||canonical.length!==3||!Array.isArray(cutoffs)||cutoffs.length!==3||
    cutoffs.some((v,i)=>!positive(v)||v!==canonical[i]||(i>0&&v<=cutoffs[i-1])))return notReady("unbound-canonical-cutoffs");
 if(!Array.isArray(scoreHistogram)||!scoreHistogram.length||scoreHistogram.some(r=>!Array.isArray(r)||r.length!==2||!natural(r[0])||!natural(r[1])||r[1]===0)||
    new Set(scoreHistogram.map(r=>r[0])).size!==scoreHistogram.length)return notReady("invalid-exact-score-distribution");
 const count=scoreHistogram.reduce((n,r)=>n+r[1],0);
 if(!natural(count)||count<minimumSamples)return notReady("insufficient-mature-sample");
 const observed=cutoffs.map(v=>scoreHistogram.reduce((n,r)=>n+(r[0]>=v?r[1]:0),0));
 // Preserve existing intended diagnostic bands for these three upper tiers.
 // No promotions or threshold mutation; rare must remain nonzero and
 // exceptionally rare. Discrete game scores may produce conservative ties.
 const maxRates=[.005,.0005,.0001],rates=observed.map(n=>n/count);
 if(rates.some((r,i)=>r<=0||r>maxRates[i])||observed[0]<=observed[1]||observed[1]<=observed[2])
  return {...notReady("upper-tier-distribution-outside-review-band"),count,observed,rates};
 return {species:name,cohort,method,ready:true,sourceCommit,generatorVersion,count,cutoffs:[...cutoffs],observed,rates,
  rarities:[...trophyRarities],reviewOnly:true,releaseAuthorized:false};
}

// Exact paired browser-skinned geometry report: linked to immutable model
// bytes and measurement report checksum by the calling evidence verifier.
// This checks report consistency, not visual naturalness or physical device
// performance. Same saved identity/DNA, different recorded ages only.
export function auditEasternAgeSequence({report,youngIdentity,oldIdentity,youngCandidate,oldCandidate,bodyVersion,sourceCommit,candidateSha256,measurementReportSha256,visualStatus}={}){
 const name="Eastern wild turkey",fail=reason=>unsupported(name,reason);
 if(!["unreviewed","rejected","partial-review"].includes(visualStatus)||!sha(sourceCommit)||!sha256(candidateSha256)||!sha256(measurementReportSha256)||!youngIdentity||!oldIdentity||
    youngIdentity.seed!==oldIdentity.seed||youngIdentity.dna!==oldIdentity.dna||
    !natural(youngIdentity.months)||!natural(oldIdentity.months)||oldIdentity.months<=youngIdentity.months)
  return fail("missing-same-individual-age-evidence");
 const young=inspectEasternAppendageMeasurement({candidate:youngCandidate,identity:youngIdentity,measurement:report?.young?.m,bodyVersion,sourceCommit});
 const old=inspectEasternAppendageMeasurement({candidate:oldCandidate,identity:oldIdentity,measurement:report?.old?.m,bodyVersion,sourceCommit});
 if(!young.supported||!old.supported)return fail("invalid-paired-measurement");
 const parts=["Beard","SpurL","SpurR"],fields=["beardSpanCm","leftSpurSpanCm","rightSpurSpanCm"];
 if(!parts.every(k=>natural(report.young.counts?.[k])&&report.young.counts[k]>=20&&report.young.counts[k]===report.old.counts?.[k])||
    !fields.every(k=>old.measurement[k]>young.measurement[k]))return fail("paired-geometry-count-or-growth-mismatch");
 const attaches=[report.young.attachmentM,report.old.attachmentM];
 const hasAttachment=attaches.some(v=>v!==undefined);
 // The exact candidate browser review uses a <12 mm nearest *model vertex*
 // threshold. This is a rig/geometry continuity observation, not proof of
 // correct anatomy; duplicate source projections and stylization can pass.
 if((hasAttachment||visualStatus==="partial-review")&&!attaches.every(v=>v&&Object.keys(v).length===2&&["SpurL","SpurR"].every(k=>finite(v[k])&&v[k]>=0&&v[k]<.012)))return fail("missing-or-detached-spur-geometry");
 const attachmentMm=hasAttachment?attaches.map(v=>({left:Math.round(v.SpurL*10000)/10,right:Math.round(v.SpurR*10000)/10})):null;
 return {species:name,supported:true,sourceCommit,candidateSha256,measurementReportSha256,visualStatus,bodyVersion,identity:youngIdentity.seed,
  young:{months:youngIdentity.months,measurement:young.measurement},old:{months:oldIdentity.months,measurement:old.measurement},
  vertexCounts:{...report.young.counts},attachmentMm,score:null,rarity:null,cohortEligibleForCalibration:false,reviewOnly:true,releaseAuthorized:false};
}

// Sex comparison uses the same fixture seed/DNA only as a controlled model
// reference across two DISTINCT sex cohorts; it is not a persistent living
// animal changing sex. Exact adult candidate source is verified separately.
function pairedAdultCandidates({male,female,sourceCommit,assetShaBySex,measurementReportSha256,visualStatus}={}){
 const validCandidate=(p,expected)=>p&&p.sex===expected&&p.reviewOnly===true&&p.releaseReady===false&&
  p.months===36&&validDNA(p.dna)&&text(p.path)&&p.score==null&&p.trophyScore==null&&p.rarity===null;
 if(!validCandidate(male,"Male")||!validCandidate(female,"Female")||male.dna!==female.dna||male.path===female.path||
    !sha(sourceCommit)||!sha256(assetShaBySex?.Male)||!sha256(assetShaBySex?.Female)||assetShaBySex.Male===assetShaBySex.Female||
    !sha256(measurementReportSha256)||!["unreviewed","rejected","partial-review"].includes(visualStatus))return false;
 return true;
}
export function auditEasternSexGeometry(args={}){
 const species="Eastern wild turkey",fail=r=>unsupported(species,r);
 const {male,female,report,sourceCommit,assetShaBySex,measurementReportSha256,visualStatus}=args;
 if(!pairedAdultCandidates(args)||!seed(male.id)||male.id!==female.id||report?.reviewOnly!==true||report.releaseReady!==false)return fail("missing-exact-adult-sex-cohort");
 const a=report.report?.Male,b=report.report?.Female;
 if(!a||!b||a.id!==male.id||b.id!==female.id||a.path!==male.path||b.path!==female.path||
    ![a.lengthM,a.heightM,b.lengthM,b.heightM].every(positive)||!natural(a.joints)||!natural(b.joints)||a.joints<1||b.joints<1||
    !(b.lengthM<a.lengthM&&b.heightM<a.heightM))return fail("male-female-model-geometry-mismatch");
 const row=x=>({lengthExtentCm:Math.round(x.lengthM*1000)/10,heightExtentCm:Math.round(x.heightM*1000)/10,joints:x.joints});
 // Browser comparison samples approximate skinned AABB extents in Idle
 // pose. These include visible feathers/appendages, not exact animal body
 // length, wingspan, anatomical measurement, weight or trophy points.
 return {species,supported:true,sourceCommit,assetShaBySex,measurementReportSha256,visualStatus,
  templateIdentity:male.id,cohortAgeMonths:36,method:"sampled-folded-skinned-model-bounds-v1",male:row(a),female:row(b),
  score:null,rarity:null,cohortEligibleForCalibration:false,reviewOnly:true,releaseAuthorized:false};
}
export function auditDuskyGrouseDisplayGeometry(args={}){
 const species="Dusky grouse",fail=r=>unsupported(species,r);
 const {male,female,report,sourceCommit,assetShaBySex,measurementReportSha256,visualStatus}=args;
 if(!pairedAdultCandidates(args)||!seed(male.identity)||male.identity!==female.identity||
    male.id!=="dusky-grouse-male"||female.id!=="dusky-grouse-female"||!Array.isArray(report)||report.length!==2)
  return fail("missing-exact-adult-sex-cohort");
 const a=report.find(x=>x.id===male.id),b=report.find(x=>x.id===female.id);
 if(!a||!b||a.identity!==male.identity||b.identity!==female.identity||a.reviewOnly!==true||b.reviewOnly!==true||
    !positive(a.wingspan)||!positive(b.wingspan)||a.wingspan<.45||b.wingspan<.45||
    !positive(a.hide)||!positive(a.reveal)||!(a.reveal>a.hide*40)||b.hide!==null||b.reveal!==null)
  return fail("exact-skinned-flight-or-sex-display-check-failed");
 // Technical thresholds match the independent actual model review. Wings
 // are measured in the Glide pose; display-sac extents use skinned vertex
 // bounds, not anatomical volume or a real trophy scoring convention.
 return {species,supported:true,sourceCommit,assetShaBySex,measurementReportSha256,visualStatus,templateIdentity:male.identity,cohortAgeMonths:36,
  method:"skinned-model-glide-and-display-extents-v1",male:{glideSpanCm:Math.round(a.wingspan*1000)/10,
    foldedSacExtentMm:Math.round(a.hide*10000)/10,displaySacExtentMm:Math.round(a.reveal*10000)/10},
  female:{glideSpanCm:Math.round(b.wingspan*1000)/10,foldedSacExtentMm:null,displaySacExtentMm:null},
  score:null,rarity:null,cohortEligibleForCalibration:false,reviewOnly:true,releaseAuthorized:false};
}
