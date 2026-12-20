import test from "node:test";
import assert from "node:assert/strict";
import {migrateCampaignSave,validCampaignState,storeCampaignAward,LEGACY_REGION_IDS} from "../src/v4CampaignSave.js";
const region=id=>({id,gates:Array.from({length:5},(_,i)=>({contracts:Array.from({length:8},(_,j)=>"c"+i+"-"+j),trophy:"t"+i}))});
const defs=[region("ohio"),region("reserve")];
const old={version:2,credits:400,gear:[[0,0,0,0]],reports:[{n:0}],freeHunt:{credits:999,harvests:[{id:0}],field:{white:true},wildlife:{seed:"preserve"}}};
test("migration adds a separate versioned field without altering existing save",()=>{
  const before=JSON.stringify(old),m=migrateCampaignSave(old,defs,{existingPlayer:true});
  assert.equal(JSON.stringify(old),before);assert.equal(m.freeHunt,old.freeHunt);
  assert.equal(m.reports,old.reports);assert.equal(m.credits,400);
  assert.deepEqual(m.v4Campaign.legacyRegions,LEGACY_REGION_IDS);
  assert.deepEqual(m.v4Campaign.receipts,{});
  assert.equal(migrateCampaignSave(m,defs),m);
});
test("fresh players receive no grandfathered access; malformed extension is never reset",()=>{
  const m=migrateCampaignSave(old,defs);
  assert.deepEqual(m.v4Campaign.legacyRegions,[]);
  assert.equal(migrateCampaignSave({...m,v4Campaign:{version:99}},defs),null);
});
test("awards update only the new receipt, never wallets or archived data",()=>{
  const m=migrateCampaignSave(old,defs),n=storeCampaignAward(m,defs,"ohio","contract","c0-0");
  assert.deepEqual(n.v4Campaign.receipts.ohio.contracts,["c0-0"]);
  assert.deepEqual(m.v4Campaign.receipts,{});assert.equal(n.freeHunt,old.freeHunt);
  assert.equal(storeCampaignAward(n,defs,"ohio","contract","c0-0"),null);
  assert.equal(storeCampaignAward(n,defs,"reserve","contract","c0-0"),null);
  assert.equal(validCampaignState({...n.v4Campaign,receipts:{reserve:n.v4Campaign.receipts.ohio}},defs),false);
});
