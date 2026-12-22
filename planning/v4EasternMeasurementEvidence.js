// Review-only exact evidence package binding. This verifies the submitted
// report bytes and model identity, not visual approval or physical-device QA.
import {createHash} from "node:crypto";
const digest=b=>createHash("sha256").update(b).digest("hex");
const hash=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
export function bindEasternMeasurementEvidence({evidence,maleManifest,femaleManifest,measurementBytes,sexBytes}){
 const fail=reason=>({valid:false,reason,releaseAuthorized:false,reviewOnly:true});
 const pair=[maleManifest,femaleManifest],files=["eastern-wild-turkey.glb","eastern-turkey-hen.glb"];
 if(!evidence||typeof evidence.status!=="string"||!evidence.status.startsWith("review-only;")||
 !/software WebGL/.test(evidence.renderer??"")||!pair.every(p=>p?.status==="review-only"&&p.releaseReady===false&&p.species==="Meleagris gallopavo"&&hash(p.sha256))||
 maleManifest.id!=="eastern-wild-turkey"||femaleManifest.id!=="eastern-turkey-hen"||maleManifest.sha256===femaleManifest.sha256||
 pair.some((p,i)=>evidence.models?.[files[i]]!==p.sha256||!p.path.endsWith("/"+files[i])))return fail("unbound-models");
 for(const [name,bytes] of [["measurement-report.json",measurementBytes],["sex-report.json",sexBytes]])if(!(typeof bytes==="string"||bytes instanceof Uint8Array)||digest(bytes)!==evidence.files?.[name])return fail("report-sha-mismatch");
 let measurement,sexReport;try{measurement=JSON.parse(measurementBytes);sexReport=JSON.parse(sexBytes);}catch{return fail("invalid-json-report");}
 if(sexReport?.reviewOnly!==true||sexReport.releaseReady!==false||sexReport.report?.Male?.path!==maleManifest.path||sexReport.report?.Female?.path!==femaleManifest.path)return fail("unbound-sex-report");
 const young=measurement?.young?.m,old=measurement?.old?.m;
 if(!young||!old||young.identity!==old.identity||young.identity!==sexReport.report.Male.id||young.reviewOnly!==true||old.reviewOnly!==true||
 young.trophyScore!==null||old.trophyScore!==null||young.rarity!==null||old.rarity!==null)return fail("unbound-age-report");
 return {valid:true,modelShaBySex:{Male:maleManifest.sha256,Female:femaleManifest.sha256},measurement,sexReport,measurementReportSha256:evidence.files["measurement-report.json"],sexReportSha256:evidence.files["sex-report.json"],reviewOnly:true,releaseAuthorized:false,visualStatus:"partial-review",physicalDeviceVerified:false,score:null,rarity:null};
}
