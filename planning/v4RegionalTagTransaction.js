// Staged transaction bridge only. Not imported by app/hunt/free game routes.
// Uses the existing exact regional recovery and its canonical rollback;
// neither a new economy nor a second population transaction.
import {harvestExpansionVerified} from "../src/free.js";
import {prepareRegionalTagRecoveryWitness,validRegionalTagArchive} from "./v4RegionalHuntingTags.js";

export function commitRegionalTaggedRecovery(args,distance,persist){
 const {account,h,actor,book,speciesTable}=args??{};
 if(typeof persist!=="function"||!h||h.c<8)return null;
 const witness=prepareRegionalTagRecoveryWitness(args);
 if(!witness)return null;
 // Canonical harvest verifies exact registered roster, captured contacts,
 // resident membership, recovery state, equipment, and appends report before
 // calling this persistence callback. It restores report, wallet, lineage
 // and resident on failure. Add only the validated receipt to that exact
 // same archive object so rollback remains the existing single transaction.
 return harvestExpansionVerified(account,h,actor,distance,report=>{
  const group=account.wildlife?.regions?.[witness.region]?.[witness.species];
  if(!Array.isArray(group)||group.includes(actor.record)||actor.paid!==true||
    account.harvests.length!==witness.priorHarvestCount+1||
    account.harvests[witness.priorHarvestCount]!==report)return false;
  const bound=witness.bindReport(report);
  if(!bound)return false;
  report.regionalTag=bound.receipt;
  if(!validRegionalTagArchive(account,book,speciesTable))return false;
  return persist(report)===true;
 });
}
