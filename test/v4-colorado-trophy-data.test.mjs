import test from "node:test";import assert from "node:assert/strict";
import {species} from "../src/game.js";
import {expansionMammals} from "../src/v4ExpansionMammals.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {genetics} from "../src/genetics.js";
import {wildlifeRevision} from "../src/v4WildlifeFoundation.js";
import {validTrophyIdentity} from "../src/v4ExpansionTrophyIdentity.js";
import {formation} from "../src/trophy.js";
import {measureCrownV1} from "../src/v4CrownMeasure.js";
import {coloradoRequiredTrophyDrafts,validColoradoTrophyDrafts} from "../planning/v4ColoradoTrophyData.js";
test("five exact Colorado authored trophies; two reused models, two candidate mammals, one expressly blocked",()=>{
 const rows=coloradoRequiredTrophyDrafts(species),r=expansionCatalog.find(r=>r.id==="colorado");
 assert.deepEqual(rows.map(x=>[x.id,x.species,x.advisorySeries]),r.chapters.map(c=>[c.trophy.id,canonicalExpansionSpecies(c.trophy.species),c.series]));
 assert.equal(rows.filter(x=>x.profile).length,2);assert.equal(rows.filter(x=>x.candidateProfile).length,2);
 assert.equal(rows[2].profile,null);assert.equal(rows[2].candidateProfile,null);
 assert.ok(rows.every(x=>x.readiness==="draft"&&!x.reviewed&&x.blocking.length));
 assert.ok(rows[3].candidateAsset&&!rows[3].candidateAsset.reviewed);
 assert.ok(validColoradoTrophyDrafts(rows,species));
 for(const [i,row] of rows.entries()){
  const profile=row.profile??row.candidateProfile;
  if(profile){assert.equal(profile.requiredClass,null);assert.deepEqual(profile.permittedModels,[]);assert.equal(validTrophyIdentity(profile,r.chapters[i].trophy,8),false);}
 }
 assert.equal(new Set(rows.flatMap(x=>[x.profile?.genes?.seed,x.candidateProfile?.genes?.seed].filter(Boolean))).size,4);
});
test("actual canonical genetics produced each pinned phenotype, exact split geometry and measured crowns",()=>{
 const rows=coloradoRequiredTrophyDrafts(species);
 for(const row of rows){
  const p=row.profile??row.candidateProfile;if(!p)continue;
  const spec=[...species,...expansionMammals].find(x=>x.name===p.species);
  const life={months:p.genes.age*12,month:9,sex:"Male",generatorVersion:wildlifeRevision,...(p.species==="Mule"?{form:"Non-typical"}:{})};
  assert.deepEqual(genetics(spec,p.genes.seed,0,false,life),p.genes);
  if(p.genes.metrics)assert.deepEqual(measureCrownV1(formation(spec,p.genes)),p.genes.metrics);
  if(p.species==="Mule")assert.ok(formation(spec,p.genes).some(part=>part.kind==="Split"));
 }
 rows[0].profile.genes.score=400;assert.equal(validColoradoTrophyDrafts(rows,species),false);
 const fresh=coloradoRequiredTrophyDrafts(species);assert.notEqual(fresh[0].profile.genes.score,400);
 fresh[1].profile.requiredClass="bow";assert.equal(validColoradoTrophyDrafts(fresh,species),false);
});
