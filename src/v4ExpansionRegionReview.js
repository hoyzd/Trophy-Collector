// Planning-only release review: a real runtime registry and independent
// test evidence must be supplied by Codex. No auto-publication, save writes,
// receipts, or fabricated proof. It identifies blockers in order.
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
const text=x=>typeof x==="string"&&x.length>0;
const natural=x=>Number.isSafeInteger(x)&&x>=0;
const list=x=>Array.isArray(x)?x:[];
export function reviewRegionDraft(draft, runtime, engine, bind) {
  const denied=reason=>({regionId:draft?.definition?.id??null,ready:false,reviewedPrefix:0,blockers:[reason],chapters:[]});
  const d=draft?.definition, jobs=draft?.jobs;
  if(!d||d.draft!==true||!engine?.validateRegion?.(d)||!Array.isArray(jobs)||
    jobs.length!==40||new Set(jobs.map(j=>j.id)).size!==40||
    d.gates.length!==5||typeof bind!=="function")return denied("invalid-draft");
  const ordered=d.gates.flatMap(g=>g.contracts);
  if(ordered.some((id,i)=>jobs[i]?.id!==id||jobs[i]?.regionId!==d.id||jobs[i]?.chapter!==Math.floor(i/8)+1))return denied("contract-mapping");
  if(!runtime||runtime.regionId!==d.id||!natural(runtime.region)||!text(runtime.buildId))return denied("missing-runtime-registry");
  const verified=list(runtime.verifiedContracts), reviewedTrophies=list(runtime.verifiedTrophies);
  // Evidence records must refer to this candidate revision and specific job.
  // The caller records these only after real gameplay tests. Strings and
  // review booleans alone cannot stand in for a validation record.
  const evidence=(records,id)=>own(records,id)&&records[id]?.buildId===runtime.buildId&&
      text(records[id]?.testRef)&&records[id]?.passed===true;
  const checks=[];
  let prefix=0,open=true;
  for(const [i,gate] of d.gates.entries()){
    const contracts=gate.contracts.map(id=>{
      const j=jobs.find(x=>x.id===id), blockers=[];
      if(!verified.includes(id)||!evidence(runtime.contractEvidence,id))blockers.push("no-current-contract-test");
      for(const dep of list(j.dependencies))if(!list(runtime.verifiedDependencies).includes(dep))blockers.push(dep);
      if(!bind(j,runtime,engine))blockers.push("runtime-binding");
      return {id,ready:!blockers.length,blockers:[...new Set(blockers)]};
    });
    const trophyBlockers=[];
    if(!reviewedTrophies.includes(gate.trophy)||!evidence(runtime.trophyEvidence,gate.trophy))trophyBlockers.push("no-current-trophy-test");
    const ready=contracts.every(c=>c.ready)&&!trophyBlockers.length;
    if(open&&ready)prefix++;else open=false;
    checks.push({chapter:i+1,ready,contracts,trophy:{id:gate.trophy,ready:!trophyBlockers.length,blockers:trophyBlockers}});
  }
  const global=["save-compatibility","touch-layout","offline-reload","all-route-locks","starter-gear-path","unseeded-campaign","site-navigation","wildlife-persistence","genetics-scoring","animation-review","harvest-replay","population-performance"].filter(k=>!evidence(runtime.regionEvidence,k));
  for(const label of Object.values(runtime.species??{}))if(!evidence(runtime.speciesEvidence,label))global.push("rendered-species:"+label);
  return {regionId:d.id,ready:prefix===5&&!global.length,reviewedPrefix:prefix,blockers:global,chapters:checks};
}
// Give Codex the earliest missing chapter instead of a misleading global
// percentage. Later chapters are never proposed for publication in isolation.
export function nextReviewTasks(review){
  if(!review?.chapters?.length)return list(review?.blockers).map(id=>({scope:"region",id}));
  const first=review.chapters.find(c=>!c.ready);
  if(!first)return list(review.blockers).map(id=>({scope:"region",id}));
  return [...first.contracts.filter(c=>!c.ready).map(c=>({scope:"contract",id:c.id,blockers:c.blockers})),
    ...(!first.trophy.ready?[{scope:"trophy",id:first.trophy.id,blockers:first.trophy.blockers}]:[])];
}
