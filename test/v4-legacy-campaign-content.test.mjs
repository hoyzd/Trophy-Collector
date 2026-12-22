import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {cases,order} from "../src/story.js";
import {legacySlots,legacyCampaignCatalog,legacyChapterCards,legacyExistingDraft,legacyCampaignDrafts,legacyCampaignDraft,legacyArchiveBinding,legacyExcludedArchiveKinds} from "../planning/v4LegacyCampaignData.js";

const catalog=legacyCampaignCatalog();
const cards=legacyChapterCards();
test("eight existing regions keep their save slots and sequence; all 40 regular and 5 required IDs are distinct",()=>{
 assert.deepEqual(catalog.map(r=>legacySlots[r.id]),order);
 assert.deepEqual(legacySlots,{ohio:7,reserve:6,serengeti:0,"rift-valley":1,okavango:2,kalahari:3,"west-congo":4,"east-congo":5});
 const ids=[];
 for(const r of catalog){
  assert.equal(r.sites.length,6);
  assert.equal(new Set(r.sites).size,6);
  assert.equal(r.chapters.length,5);
  ids.push(...r.chapters.map(c=>c.trophy.id));
  const draft=legacyExistingDraft(legacySlots[r.id]);
  if(draft){
    assert.equal(draft.jobs.length,40);
    assert.equal(draft.definition.draft,true);
    for(const [i,g] of draft.definition.gates.entries()){
      assert.equal(g.contracts.length,8);
      assert.equal(g.trophy,r.chapters[i].trophy.id);
      assert.deepEqual(g.contracts,draft.jobs.slice(i*8,i*8+8).map(j=>j.id));
    }
    ids.push(...draft.jobs.map(j=>j.id));
  }else{
    assert.equal(cards[r.id].length,5);
    for(const [i,c] of cards[r.id].entries()){
      assert.ok(c.intro&&c.after);
      assert.equal(c.jobs.length,8);
      assert.equal(new Set(c.jobs.map(j=>j[1])).size,8);
      for(const [key,title,kind,species,site,count,weapon,detail,other] of c.jobs){
        assert.ok(key&&title&&detail);
        assert.ok(["sighting","harvest","track","evidence","shed"].includes(kind));
        assert.equal(!!weapon,kind==="harvest");
        assert.ok(r.species.includes(species));
        assert.ok(other==null||r.species.includes(other));
        assert.ok(Number.isSafeInteger(site)&&site>=0&&site<6);
        assert.ok(Number.isSafeInteger(count)&&count>0&&count<=5);
        ids.push(r.id+"."+key);
      }
    }
  }
 }
 assert.equal(ids.length,360);
 assert.equal(new Set(ids).size,360);
});

test("legacy regional trophy bindings match actual story identity, not classic finale or optional White Ghost",()=>{
 for(const r of catalog){
  const slot=legacySlots[r.id],live=cases(slot);
  for(const [i,c] of r.chapters.entries()){
    const binding=legacyArchiveBinding(c.trophy.id);
    if(slot===7&&i===4){
      assert.equal(binding,null);
      assert.equal(c.trophy.id,"ohio.the-survivor");
      assert.equal(c.trophy.requiredClass,"bow");
      assert.equal(live[4].name,"White Ghost");
    }else{
      assert.equal(c.trophy.name,live[i].name);
      assert.deepEqual(binding,{region:slot,regionalBoardIndex:i});
    }
  }
 }
 assert.equal(legacyArchiveBinding("ohio.white-ghost"),null);
 assert.equal(legacyArchiveBinding("serengeti.king-of-embers"),null);
 assert.deepEqual(legacyExcludedArchiveKinds,["classic-campaign-finale","white-ghost-optional-legend"]);
});

test("Ohio preserves all existing 32 authored contract IDs and proof semantics",()=>{
 const d=legacyExistingDraft(7);
 assert.deepEqual(d.jobs.slice(0,32).map(j=>j.id),["ohio.margin","ohio.creek","ohio.table","ohio.tally","ohio.orchard","ohio.skyline","ohio.spurs","ohio.last-row","ohio.fence-check","ohio.ridge-watch","ohio.mud-print","ohio.last-light","ohio.corridor-pair","ohio.close-cover","ohio.feeding-doe","ohio.camera-ridge","ohio.ford-watch","ohio.morning-mist","ohio.creek-shed","ohio.three-trails","ohio.light-rack","ohio.one-recovery","ohio.bank-and-field","ohio.clear-glass","ohio.feed-survey","ohio.ridge-shed","ohio.heavy-timber","ohio.long-look","ohio.hard-antler","ohio.crossing-tracks","ohio.field-pair","ohio.clouded-ridge"]);
 const find=id=>d.jobs.find(j=>j.id===id);
 assert.equal(find("ohio.creek-shed").objective.any,true);
 assert.equal(find("ohio.three-trails").objective.requirements[0].distinctBy,"site");
 assert.equal(find("ohio.camera-ridge").objective.requirements[0].where.minCameraSites,2);
 assert.equal(find("ohio.light-rack").objective.requirements[0].where.maxAge,4);
 assert.equal(find("ohio.one-recovery").objective.requirements[0].where.hits,1);
 assert.equal(find("ohio.hard-antler").objective.requirements[0].where.stage,"Hard");
 assert.ok(d.jobs.slice(32).every(j=>j.readiness==="draft"&&j.dependencies.length));
});

test("Reserve and Ohio keep draft-only contracts and actual proof dependencies",()=>{
 for(const slot of [7,6]){
  const actual=legacyExistingDraft(slot);
  assert.ok(actual.jobs.every(j=>j.readiness==="draft"&&j.region===slot&&j.dependencies.includes("actual-region-viewpoints")));
  assert.ok(actual.jobs.every(j=>j.objective.requirements.every(r=>r.count>0&&!j.objective.protect.includes(r.kind==="harvest"?r.where.species:"nonharvest"))));
  assert.ok(new Set(actual.jobs.flatMap(j=>j.objective.requirements.map(r=>r.kind))).size>=4);
  actual.jobs[0].title="mutated";
  assert.notEqual(legacyExistingDraft(slot).jobs[0].title,"mutated");
 }
 assert.deepEqual(legacyExistingDraft(6).jobs.map(j=>j.id),["reserve.fallen-shed","reserve.old-stand","reserve.thicket-doe","reserve.brow-sign","reserve.meadow-watch","reserve.ridge-glass","reserve.thicket-trace","reserve.stand-return","reserve.hairpin-glass","reserve.mule-tally","reserve.mule-prints","reserve.mule-doe","reserve.mule-feed","reserve.mule-buck","reserve.clear-cut","reserve.lower-crossing","reserve.echo-bowl","reserve.elk-count","reserve.elk-cow","reserve.elk-branches","reserve.elk-feeding","reserve.elk-woodline","reserve.elk-range","reserve.second-voice","reserve.willow-bank","reserve.moose-cow","reserve.moose-mud","reserve.moose-willow","reserve.moose-pair","reserve.moose-palm","reserve.moose-management","reserve.north-bank","reserve.last-pencil","reserve.four-trails","reserve.old-tine","reserve.elk-bull","reserve.meadow-recovery","reserve.pass-distance","reserve.crown-trail","reserve.one-more-day"]);
 assert.throws(()=>legacyCampaignDrafts(),/Canonical campaign draft compiler required/);
 assert.equal(legacyCampaignDraft(19),null);
});

test("African drafts compile into the same canonical gate shape when the shared compiler is integrated", {skip:!existsSync(new URL("../src/v4ExpansionDraftCompiler.js",import.meta.url))},async()=>{
 const {compileDraft}=await import("../src/v4ExpansionDraftCompiler.js");
 const drafts=legacyCampaignDrafts(compileDraft);
 assert.equal(drafts.length,8);
 assert.equal(drafts.flatMap(d=>d.jobs).length,320);
 const {expansionDrafts}=await import("../src/v4ExpansionDrafts.js");
 const twenty=[...drafts,...expansionDrafts()];
 assert.equal(twenty.length,20);
 const contracts=twenty.flatMap(d=>d.jobs.map(j=>j.id));
 const trophies=twenty.flatMap(d=>d.definition.gates.map(g=>g.trophy));
 assert.equal(contracts.length,800);assert.equal(trophies.length,100);
 assert.equal(new Set([...contracts,...trophies]).size,900);
 for(const d of drafts){
  assert.equal(d.definition.gates.flatMap(g=>g.contracts).length,40);
  assert.deepEqual(d.definition.gates.flatMap(g=>g.contracts),d.jobs.map(j=>j.id));
  assert.equal(d.definition.gates.length,5);
  assert.ok(d.jobs.every(j=>j.readiness==="draft"&&j.objective.requirements.length));
 }
});
