import test from "node:test";
import assert from "node:assert/strict";
import {initialStory,discoverStory,recordStoryEvidence,dedicatedStoryReady,completeStory,validStoryState} from "../src/v4StoryEncounter.js";
const def={id:"ohio.protector",bossIdentity:"protector-buck",evidenceIds:["track","camera"]};
const empty=initialStory(def),intro=discoverStory(def,empty);
test("introduction persists before playback and never permits a harvest or resource loss",()=>{
 assert.equal(intro.state.seen,true);assert.equal(empty.seen,false);
 assert.equal(intro.scene.shootable,false);assert.equal(intro.scene.harvestable,false);
 assert.equal(intro.scene.resourceCost,0);assert.equal(discoverStory(def,intro.state),null);
 assert.equal(dedicatedStoryReady(def,intro.state,true,true),false);
});
test("evidence is confirmed, story-specific and saved exactly once",()=>{
 const p={storyId:def.id,evidenceId:"track",confirmed:true};
 assert.equal(recordStoryEvidence(def,empty,p),null);
 assert.equal(recordStoryEvidence(def,intro.state,{...p,storyId:"wrong"}),null);
 const one=recordStoryEvidence(def,intro.state,p);
 assert.equal(recordStoryEvidence(def,one,p),null);
 const two=recordStoryEvidence(def,one,{...p,evidenceId:"camera"});
 assert.equal(validStoryState(def,JSON.parse(JSON.stringify(two))),true);
 assert.equal(dedicatedStoryReady(def,two,true,false),false);
 assert.equal(dedicatedStoryReady(def,two,false,true),false);
 assert.equal(dedicatedStoryReady(def,two,true,true),true);
});
test("a protected sighting or wrong animal can never become a boss trophy",()=>{
 const s={...intro.state,evidence:["track","camera"]};
 const p={storyId:def.id,identity:def.bossIdentity,dedicated:true,confirmed:true,recovered:true};
 assert.equal(completeStory(def,s,{...p,renderOnly:true},true,true),null);
 assert.equal(completeStory(def,s,{...p,identity:"other"},true,true),null);
 assert.equal(completeStory(def,s,{...p,dedicated:false},true,true),null);
 const done=completeStory(def,s,p,true,true);
 assert.equal(done.harvested,true);assert.equal(completeStory(def,done,p,true,true),null);
});
