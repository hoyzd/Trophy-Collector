import {loadDraftPack} from "./v4DraftPack.js";
import {worldCatalog} from "./v4WorldCatalog.js";
import {reviewRegionDraft,nextReviewTasks} from "./v4RegionReview.js";
import {bindReviewedContract} from "./v4RuntimeContractBinding.js";
import {validateRegion} from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
const engine={validateRegion,validObjective,evaluateObjective};
let checks=0;
const check=(v,m)=>{if(!v)throw Error(m);checks++};
const draft=loadDraftPack().drafts.find(d=>d.definition.id==="montana");
const region=worldCatalog.find(r=>r.id==="montana");
const d=draft.definition;
const proof={buildId:"fixture-1",testRef:"synthetic-fixture",passed:true};
const allJobs=draft.jobs.map(j=>j.id), allTrophies=d.gates.map(g=>g.trophy);
const runtime={regionId:d.id,region:18,buildId:"fixture-1",
 species:Object.fromEntries(region.species.map(s=>[s,s])),
 sites:Object.fromEntries(region.sites.map((_,i)=>[i,i])),
 proofs:["harvest","sighting","track","evidence","shed"],
 verifiedContracts:allJobs,verifiedTrophies:allTrophies,
 verifiedDependencies:[...new Set(draft.jobs.flatMap(j=>j.dependencies))],
 modelsByClass:Object.fromEntries([...new Set(draft.jobs.map(j=>j.requiredClass).filter(Boolean))].map((c,i)=>[c,[i]])),
 evidenceIds:draft.jobs.flatMap(j=>j.objective.requirements.map(r=>r.where.evidenceId).filter(Boolean)),
 contractEvidence:Object.fromEntries(allJobs.map(id=>[id,proof])),
 trophyEvidence:Object.fromEntries(allTrophies.map(id=>[id,proof])),
 regionEvidence:Object.fromEntries(["save-compatibility","touch-layout","offline-reload","all-route-locks","starter-gear-path","unseeded-campaign"].map(id=>[id,proof]))};
const review=(r=runtime,x=draft)=>reviewRegionDraft(x,r,engine,bindReviewedContract);
check(!review(null).ready,"missing runtime");
check(!review({...runtime,regionId:"other"}).ready,"wrong runtime");
check(!review(runtime,{...draft,definition:{...d,draft:false}}).ready,"not draft");
check(!review(runtime,{...draft,jobs:[...draft.jobs].reverse()}).ready,"misordered jobs");
check(review().ready&&review().reviewedPrefix===5,"synthetic fully reviewed region");
check(nextReviewTasks(review()).length===0,"no remaining blockers");
const missing=allJobs[8];
let a=review({...runtime,contractEvidence:{...runtime.contractEvidence,[missing]:{...proof,buildId:"old"}}});
check(!a.ready&&a.reviewedPrefix===1,"stale evidence stops contiguous prefix");
check(nextReviewTasks(a)[0].id===missing,"next contract identified");
check(nextReviewTasks(a)[0].blockers.includes("no-current-contract-test"),"current build required");
a=review({...runtime,verifiedContracts:allJobs.filter(id=>id!==allJobs[0])});
check(!a.ready&&a.reviewedPrefix===0,"review flag required");
a=review({...runtime,verifiedTrophies:allTrophies.filter(id=>id!==allTrophies[1])});
check(a.reviewedPrefix===1,"trophy blocks later chapters");
check(nextReviewTasks(a).some(t=>t.scope==="trophy"&&t.id===allTrophies[1]),"trophy task");
a=review({...runtime,verifiedDependencies:[]});
check(a.reviewedPrefix===0&&!a.ready,"dependency evidence required");
a=review({...runtime,regionEvidence:{...runtime.regionEvidence,"unseeded-campaign":{...proof,passed:false}}});
check(!a.ready&&a.reviewedPrefix===5,"full career test required");
check(nextReviewTasks(a).some(t=>t.id==="unseeded-campaign"),"global blocker shown");
a=review({...runtime,modelsByClass:{}});
check(!a.ready&&a.reviewedPrefix===0,"missing actual models");
a=review({...runtime,proofs:["sighting","harvest","track"]});
check(!a.ready&&a.reviewedPrefix===0,"missing physical clue implementation");
check(draft.definition.draft===true,"review never publishes");
console.log(checks+" review assertions passed.");
