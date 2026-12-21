import test from "node:test";
import assert from "node:assert/strict";
import {bindReviewedContract} from "../src/v4ExpansionContractBinding.js";
import {expansionObjectiveEngine as engine} from "../src/v4ExpansionObjectives.js";
const job={id:"fixture.job",regionId:"fixture",region:8,site:0,readiness:"draft",survey:false,requiredClass:"rifle",objective:{protect:["Fox"],requirements:[{kind:"harvest",count:1,distinctBy:"animalId",where:{species:"Deer",site:0}}]}};
const runtime={regionId:"fixture",region:8,species:{Deer:"Mule",Fox:"Red fox"},sites:{0:2},proofs:["harvest"],verifiedContracts:[job.id],modelsByClass:{rifle:[0]}};
test("reviewed binding translates actual site and species but not incompatible loadout",()=>{
 const b=bindReviewedContract(job,runtime,engine);assert.ok(b);assert.equal(b.contract.site,2);
 assert.equal(b.contract.objective.requirements[0].where.species,"Mule");
 assert.equal(b.loadoutAllowed(0,[0]),true);assert.equal(b.loadoutAllowed(1,[0,1]),false);
 assert.equal(b.loadoutAllowed(0,[]),false);
 const event={kind:"harvest",animalId:"a",sessionId:"s",region:8,site:2,species:"Mule",weapon:0,hits:1,recovered:true};
 const assess=events=>b.assess({id:"s",region:8,events});
 assert.equal(assess([event]).complete,true);
 assert.equal(assess([{...event,weapon:1}]).complete,false);
 assert.equal(assess([{...event,site:0}]).complete,false);
 assert.equal(assess([event,{...event,animalId:"b",species:"Red fox"}]).failed,true);
});
test("binding fails if aliases merge protected and target species or proof is missing",()=>{
 assert.equal(bindReviewedContract(job,{...runtime,species:{Deer:"Mule",Fox:"Mule"}},engine),null);
 assert.equal(bindReviewedContract(job,{...runtime,proofs:[]},engine),null);
 assert.equal(bindReviewedContract(job,{...runtime,verifiedContracts:[]},engine),null);
});
