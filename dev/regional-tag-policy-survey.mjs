// Reproduce the staged fictional policy balance evidence. Stdout only;
// does not read or write any player account/save, register a region, or pay.
import {species,regions} from "../src/game.js";
import {legacyCampaignCatalog} from "../planning/v4LegacyCampaignData.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {draftRegionalCervidPolicies,simulateCervidTagPolicy} from "../planning/v4RegionalTagPolicyPlan.js";
const seeds=Number(process.argv[2]??32),years=Number(process.argv[3]??3);
const p=draftRegionalCervidPolicies([...legacyCampaignCatalog(),...expansionCatalog],species),result=[];
for(const slot of [...new Set(p.policies.map(p=>p.region))]){
 const policies=p.policies.filter(x=>x.region===slot);
 // Existing Reserve uses entire actual registered roster. Expansion worlds
 // are test-only known exact species fixtures, not runtime registration.
 const roster=slot===6?regions[6]:policies.map(x=>species.find(s=>s.name===x.species));
 for(const mode of ["maximum","control"])result.push(...simulateCervidTagPolicy({slot,policies,roster,canonicalRosters:regions,seeds,years,mode}));
}
const pending=p.regions.flatMap(r=>r.species.filter(x=>x.policy===null).map(x=>({region:r.region,species:x.species,status:x.status})));
console.log(JSON.stringify({sourceCommit:process.env.PHASE7_SOURCE_COMMIT??null,seeds,years,policies:p.policies,pending,result,releaseAuthorized:false},null,2));
