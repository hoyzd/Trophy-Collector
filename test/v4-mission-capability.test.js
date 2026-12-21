import {confirmAdult} from "./tag-fixture.js";
import test from "node:test";
import assert from "node:assert/strict";
import {missionCapability} from "../dev/v4MissionCapability.js";
const mission={objective:{requirements:[{kind:"sighting",where:{species:"Whitetail",minAge:5,site:1},distinctBy:"animalId"}]}};
test("unverified hooks or missing actual fields cannot expose a mission",()=>{
 const c={sighting:{verified:true,fields:["species","site","animalId"]}};
 assert.equal(missionCapability(mission,c).ready,false);
 assert.deepEqual(missionCapability(mission,c).missing[0].fields,["age"]);
 assert.equal(missionCapability(mission,{sighting:{verified:true,fields:["species","site","animalId","age"]}}).ready,true);
});
test("alternative objectives and protected surveys report unavailable mechanics",()=>{
 const m={objective:{any:true,protect:["Whitetail"],requirements:[{kind:"sighting",where:{}},{kind:"track",where:{species:"Whitetail"}}]}};
 const c={sighting:{verified:true,fields:[]}};
 assert.equal(missionCapability(m,c).ready,false);
 const p=missionCapability(m,{...c,protectedSurvey:true});
 assert.equal(p.ready,true);assert.equal(p.alternativesReady,false);
});

import {catalog} from "../src/ohioContracts.js";
import {fresh,regions,species} from "../src/game.js";
import {conditions,ohio} from "../src/farm.js";
import {plan,deploy,harvest} from "../src/free.js";
import {habitat,express} from "../src/population.js";
import {createFieldEvidence} from "../src/v4FieldEvidence.js";
import {tagTrack,readTrackProof} from "../src/v4TrackProof.js";

// Exercise the actual event producers. New objectives must not rely on a
// field supplied only by a test fixture, or optional boss/evidence hooks.
test("every advertised Ohio contract and alternative has a field evidence source",()=>{
  const state=fresh(),account=state.freeHunt,sessionId="trip";
  const world=habitat(account,ohio,regions[ohio],"7".repeat(32));
  const spec=regions[ohio][0],record=world.regions[ohio].Whitetail[0];
  record.sex="Male";record.born=-63;
  const hunt=plan(state,"ohio",[],0);
  deploy(account,hunt);
  const site=world.farm.site;
  world.farm.plots[site].log=[{seed:record.seed,at:world.seconds,sex:record.sex}];
  const actor={spec,record,genes:express(world,spec,record),mode:"watch"};
  const capabilities={protectedSurvey:true};
  const capture=e=>{
    capabilities[e.kind]={verified:true,fields:Object.keys(e).filter(k=>e[k]!==undefined)};
    return e;
  };
  const field=createFieldEvidence({region:ohio,sessionId,world,account,species,
    readConditions:conditions,cameras:true,emit:capture});
  for(const t of [0,.35,.7])field.observe(actor,20,t,true);
  const track=tagTrack(actor,{slotId:"print",region:ohio,site,time:10,duration:6});
  field.trackReader.submit(readTrackProof(track,{sessionId,region:ohio,site,now:11,visible:true}));
  const shed={genes:actor.genes,season:1,side:1,species:spec.name,site,c:ohio,date:1};
  world.sheds.push(shed);
  field.shed(shed);
  harvest(account,hunt,confirmAdult(account,{...actor,zones:["Lungs"]}),35);
  field.recover(account.harvests[0]);
  for(const job of catalog){
    const proof=missionCapability(job,capabilities);
    assert.ok(proof.ready&&proof.alternativesReady,job.id+" "+JSON.stringify(proof.missing));
    assert.equal(job.survey,!job.objective.requirements.some(r=>r.kind==="harvest"));
    assert.equal(job.survey,job.objective.protect.includes("Whitetail"));
    if(job.steps)assert.equal(job.steps.length,job.objective.requirements.length);
  }
});
