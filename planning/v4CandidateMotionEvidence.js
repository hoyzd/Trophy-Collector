// Review-only model QA: report completeness and actual deformation flags.
// Numerical QA does not certify anatomy, visual quality, or gameplay readiness.
const hexadecimal=(x,n)=>typeof x==="string"&&new RegExp("^[a-f0-9]{"+n+"}$").test(x);
const finite=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
const zones=["body","head","foreLimb","hindLimb"];
export function auditCandidateMotionEvidence(manifest,report){
 const failure=reason=>({valid:false,reason,reviewOnly:true,releaseAuthorized:false});
 if(!manifest||!report||!hexadecimal(manifest.sha256,64)||!hexadecimal(manifest.sourceCommit,40)||
 manifest.sha256!==report.rawSha256||manifest.sourceCommit!==report.sourceCommit||
 manifest.reviewOnly!==true||manifest.liveRegistration!==false||manifest.visualAcceptance!==false||
 report.visualAcceptance!==false||typeof report.browser!=="string"||!report.browser.trim())return failure("unbound-evidence");
 const d=report.data;if(d?.reviewOnly!==true||d.liveRegistration!==false||d.distinctPoses!==6||
 !Number.isSafeInteger(d.steps)||d.steps<=0||d.restOnly===true)return failure("invalid-motion-coverage");
 if(!Array.isArray(d.poseMetrics)||d.poseMetrics.length!==6||!Array.isArray(d.frameMetrics)||d.frameMetrics.length!==60)return failure("incomplete-motion-coverage");
 const validMetric=m=>m&&Number.isSafeInteger(m.stage)&&m.stage>=0&&m.stage<6&&
 typeof m.requiresRepair==="boolean"&&finite(m.edgeStretchP99)&&Number.isSafeInteger(m.edges)&&m.edges>0&&
 zones.every(z=>finite(m.zoneStretchP99?.[z]))&&Object.keys(m.zoneStretchP99).length===zones.length&&
 m.requiresRepair===(m.edgeStretchP99>1.6||zones.some(z=>m.zoneStretchP99[z]>1.6));
 const poses=new Set(),frames=new Set(),edgeCounts=new Set();
 for(const m of d.poseMetrics){if(!validMetric(m)||poses.has(m.stage))return failure("invalid-pose-metrics");poses.add(m.stage);edgeCounts.add(m.edges);}
 for(const m of d.frameMetrics){if(!validMetric(m)||!Number.isSafeInteger(m.frame)||m.frame<0||m.frame>=10||frames.has(m.stage+":"+m.frame))return failure("invalid-frame-metrics");frames.add(m.stage+":"+m.frame);edgeCounts.add(m.edges);}
 if(edgeCounts.size!==1)return failure("changed-mesh-within-report");
 const flaggedFrames=d.frameMetrics.filter(m=>m.requiresRepair).map(m=>({stage:m.stage,frame:m.frame,edgeStretchP99:m.edgeStretchP99,zoneStretchP99:{...m.zoneStretchP99}}));
 const flaggedPoses=d.poseMetrics.filter(m=>m.requiresRepair).map(m=>m.stage);
 return {valid:true,sourceCommit:manifest.sourceCommit,candidateSha256:manifest.sha256,reviewOnly:true,releaseAuthorized:false,
 browser:report.browser,physicalDeviceVerified:false,sampledPoses:poses.size,sampledFrames:frames.size,uniqueEdges:[...edgeCounts][0],
 flaggedFrames,flaggedPoses,numericalReview:d.frameMetrics.some(m=>m.requiresRepair)||flaggedPoses.length?"repair-required":"no-flags-in-sampled-frames",
 maxZoneStretchP99:Object.fromEntries(zones.map(z=>[z,Math.max(...d.frameMetrics.map(m=>m.zoneStretchP99[z]))])),score:null,rarity:null};
}
