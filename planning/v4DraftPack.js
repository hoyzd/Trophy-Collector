// One entry point for the authored planning pack. No runtime imports and no
// auto-publication. Ohio's canonical campaign belongs to active development.
import {worldCatalog} from "./v4WorldCatalog.js";
import {reserveContracts,reserveDraftDefinition} from "./v4ReserveContracts.js";
import {regionalChapterCards} from "./v4RegionalChapterCards.js";
import {mountainRiverChapterCards} from "./v4MountainRiverChapterCards.js";
import {deltaFrontierChapterCards} from "./v4DeltaFrontierChapterCards.js";
import {heritageWetlandsChapterCards} from "./v4HeritageWetlandsChapterCards.js";
import {highlandIslandChapterCards} from "./v4HighlandIslandChapterCards.js";
import {moorSteppeChapterCards} from "./v4MoorSteppeChapterCards.js";
import {expandCompactBriefs} from "./v4CompactBriefs.js";
import {desertForestBriefs} from "./v4DesertForestBriefs.js";
import {coastHighlandBriefs} from "./v4CoastHighlandBriefs.js";
import {finalFrontierBriefs} from "./v4FinalFrontierBriefs.js";
import {compileDraft} from "./v4DraftCompiler.js";

export const legacyIndices=Object.freeze({ohio:7,reserve:6,serengeti:0,"rift-valley":1,okavango:2,kalahari:3,"west-congo":4,"east-congo":5});
const cardSets=[regionalChapterCards,mountainRiverChapterCards,deltaFrontierChapterCards,heritageWetlandsChapterCards,highlandIslandChapterCards,moorSteppeChapterCards,
 ...[desertForestBriefs,coastHighlandBriefs,finalFrontierBriefs].map(b=>expandCompactBriefs(worldCatalog,b))];
export function loadDraftPack(){
  const byRegion=new Map();
  byRegion.set("reserve",{jobs:reserveContracts,definition:reserveDraftDefinition});
  for(const set of cardSets)for(const [id,cards] of Object.entries(set)){
    if(byRegion.has(id))throw Error("Duplicate regional draft "+id);
    const region=worldCatalog.find(r=>r.id===id);
    if(!region||id==="ohio")throw Error("Invalid draft region "+id);
    byRegion.set(id,compileDraft(region,cards,legacyIndices[id]??null));
  }
  const drafts=worldCatalog.filter(r=>byRegion.has(r.id)).map(r=>byRegion.get(r.id));
  return {drafts,jobs:drafts.flatMap(d=>d.jobs),missing:worldCatalog.filter(r=>!byRegion.has(r.id)).map(r=>r.id)};
}
// Produce an actionable dependency inventory. This is NOT a readiness score:
// a declared model/proof does not establish actual in-game reachability.
export function dependencyReport(pack){
  const output={};
  for(const d of pack.drafts){
    const counts=new Map();
    for(const j of d.jobs)for(const dep of new Set(j.dependencies??[]))counts.set(dep,(counts.get(dep)??0)+1);
    output[d.definition.id]={contracts:d.jobs.length,dependencies:[...counts].sort((a,b)=>a[0].localeCompare(b[0])).map(([id,contracts])=>({id,contracts}))};
  }
  return output;
}
