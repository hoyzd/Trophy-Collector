// Historical 18-map target; use v4TwentyRegionAudit.js for the current release.
// Planning-only audit. Call from a reviewed runtime registry; synthetic fixtures are not release evidence.
const retained=Object.freeze(["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve","ohio"]);
const additions=Object.freeze(["colorado","florida","brazil","canada","texas","alaska","australian-outback","montana","siberia","louisiana"]);
export {retained, additions};
export function auditEighteenMaps(registry,buildId,proof={}) {
  const blockers=[];
  const all=[...retained,...additions];
  if(!Array.isArray(registry)||typeof buildId!=="string"||!buildId.trim())return {ready:false,blockers:["invalid-registry-or-build"],retained:0,added:0,total:0};
  const ids=new Set(),slots=new Set(),names=new Set(),verified=new Set();
  const facts=["physical-sites","campaign","trophy-hunts","save-migration","offline","touch","launch-locks"];
  for(const map of registry){
    if(!map||typeof map.id!=="string"||!all.includes(map.id)){blockers.push("unexpected-map:"+String(map?.id));continue;}
    if(ids.has(map.id))blockers.push("duplicate-id:"+map.id);
    ids.add(map.id);
    if(!Number.isSafeInteger(map.slot)||map.slot<0||slots.has(map.slot))blockers.push("invalid-or-duplicate-slot:"+map.id);
    slots.add(map.slot);
    const legacy=retained.indexOf(map.id);
    if(legacy>=0&&map.slot!==legacy)blockers.push("changed-legacy-slot:"+map.id);
    if(legacy<0&&map.slot<retained.length)blockers.push("new-map-overwrites-legacy:"+map.id);
    const name=typeof map.name==="string"?map.name.normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase():"";
    if(!name||names.has(name))blockers.push("duplicate-or-empty-name:"+map.id);
    names.add(name);
    if(map.playable!==true||map.draft===true||map.placeholder===true){blockers.push("not-playable:"+map.id);continue;}
    const evidence=Object.hasOwn(proof,map.id)?proof[map.id]:null;
    const required=legacy<0?facts:["save-migration","offline","launch-locks"];
    if(!evidence||required.some(k=>!Object.hasOwn(evidence,k)||evidence[k]?.buildId!==buildId||evidence[k]?.passed!==true||typeof evidence[k]?.testRef!=="string"||!evidence[k].testRef.trim())){blockers.push("missing-current-build-evidence:"+map.id);continue;}
    verified.add(map.id);
  }
  for(const id of all)if(!ids.has(id))blockers.push("missing-map:"+id);
  if(registry.length!==18||ids.size!==18)blockers.push("wrong-map-count");
  return {ready:blockers.length===0&&verified.size===18,blockers,retained:retained.filter(id=>verified.has(id)).length,added:additions.filter(id=>verified.has(id)).length,total:verified.size};
}
