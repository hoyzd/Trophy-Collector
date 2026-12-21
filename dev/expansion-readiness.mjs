// Local development report. Emits counts, not story or trophy names.
import {expansionRoster,expansionWeaponModels} from "../src/v4ExpansionRuntimeCatalog.js";
import {expansionDependencies} from "../src/v4ExpansionCampaign.js";
const weaponClasses=Object.keys(expansionWeaponModels()),proofs=["sighting","harvest","track"];
const rows=Array.from({length:12},(_,i)=>{
 const slot=i+8,roster=expansionRoster(slot),deps=expansionDependencies(slot,{species:Object.keys(roster.mapping),proofs,weaponClasses});
 return {slot,unregisteredSpecies:roster.missing.length,unriggedSpecies:roster.unrigged.length,
 missingWeaponClasses:deps.missingWeaponClasses.length,missingProofTypes:deps.missingProofs.length,
 terrainSites:deps.sites.filter(Boolean).length,contracts:deps.contracts,trophies:deps.trophies};
});
console.table(rows);
console.log("Dependency counts only; a zero is not a release or gameplay validation.");
