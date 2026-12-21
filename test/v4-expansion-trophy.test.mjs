import test from "node:test";
import assert from "node:assert/strict";
import {bindExpansionTrophy,createTrophySession} from "../src/v4ExpansionTrophy.js";
import {commitExpansionReward} from "../src/v4ExpansionReward.js";
import {expansionDraft} from "../src/v4ExpansionCampaign.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {species} from "../src/game.js";
import {genetics} from "../src/genetics.js";
const spec=species.find(s=>s.name==="Mule"),authored=expansionCatalog[0].chapters[0].trophy;
const p={id:authored.id,region:8,site:0,species:"Mule",bodyVersion:"mule-1",genes:genetics(spec,"ab".repeat(16)),requiredClass:"rifle",reward:300,xp:80,hp:100,time:120};
const runtime={region:8,species:{[authored.species]:"Mule"},trophyProfiles:{[authored.id]:p},modelsByClass:{rifle:[0]}};
test("trophy launch requires the exact reviewed target, valid genetics and weapon class",()=>{
 const profile=bindExpansionTrophy(authored,runtime);assert.ok(profile);assert.notEqual(profile.genes,p.genes);
 assert.equal(bindExpansionTrophy(authored,{...runtime,modelsByClass:{}}),null);
 assert.equal(createTrophySession(profile,1,species.indexOf(spec)),null);
 const session=createTrophySession(profile,0,species.indexOf(spec));assert.equal(session.completedResult(),null);
 assert.equal(session.recover({mode:"down",spec,genes:p.genes,bodyVersion:p.bodyVersion},{distance:30,region:8,site:0}),false);
 assert.equal(session.finish().complete,false);
});
test("trophy gate and receipt are committed together or neither is retained",()=>{
 const id=expansionDraft(8).definition.gates[0].trophy,before={version:1,completed:{8:8}},after={version:1,completed:{8:9}};
 const a={credits:100,xp:10,expansionProgress:before,harvests:[]},report={expansionTrophy:id,c:8,reward:300,xp:80};
 assert.equal(commitExpansionReward(a,after,before,300,80,()=>true),false);
 assert.equal(commitExpansionReward(a,after,before,300,80,()=>false,report),false);
 assert.equal(a.credits,100);assert.deepEqual(a.harvests,[]);assert.deepEqual(a.expansionProgress,before);
 assert.equal(commitExpansionReward(a,after,before,300,80,()=>true,report),true);
 assert.equal(a.harvests.length,1);assert.equal(a.credits,400);assert.equal(a.expansionProgress.completed[8],9);
 assert.equal(commitExpansionReward(a,after,before,300,80,()=>true,report),false);
});

test("reviewed trophies require a settled animated actor and immutable actual contacts",()=>{
 const profile=bindExpansionTrophy(authored,runtime);assert.ok(profile);
 assert.equal(bindExpansionTrophy(authored,{...runtime,trophyProfiles:{[authored.id]:{...p,bodyVersion:"wrong-rig"}}}),null);
 const s=createTrophySession(profile,0,species.indexOf(spec));
 const hit={zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]};
 const actor={mode:"down",settled:false,expansionTrophy:p.id,spec,bodyVersion:p.bodyVersion,genes:p.genes,zones:["Lungs"],impacts:[hit]};
 const facts={distance:81,region:8,site:0,date:120};
 assert.equal(s.recover(actor,facts),false);actor.settled=true;
 assert.equal(s.recover(actor,facts),true);hit.point[0]=42;
 assert.equal(s.recover(actor,facts),false);assert.equal(s.finish().complete,true);
 const result=s.completedResult();assert.equal(result.report.impacts[0].point[0],0);result.report.impacts[0].point[0]=17;
 assert.equal(s.completedResult().report.impacts[0].point[0],0);
});
