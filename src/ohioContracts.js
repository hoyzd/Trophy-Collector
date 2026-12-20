import {ohio} from "./farm.js";
import {beginContract,finishContract,recordContractEvent} from "./v4MissionSession.js";
import {migrateCampaignSave,validCampaignState,storeCampaignAward} from "./v4CampaignSave.js";
import {evaluateObjective,matches,harvestEvent} from "./v4Objectives.js";
import {emptyRegionalReceipt,regionalProgress} from "./v4RegionalProgression.js";

// Only real chapters enter the pilot. It cannot open a later region.
const rule=(kind,where)=>({kind,where:{species:"Whitetail",...where}});
const glass=facts=>rule("sighting",facts);
const harvest=facts=>rule("harvest",facts);
export const opening=[
  {id:"ohio.margin",title:"Notes in the margin",site:0,guide:0,
   intro:"Ruth drew a little ear of corn every time the deer beat me to a row. Damn near filled the whole margin.",
   task:"Glass a whitetail in the crop field.",rules:[glass({site:0})],reward:80,
   after:"Same row. She could’ve saved me a fortune in seed."},
  {id:"ohio.creek",title:"The low bridge",site:1,guide:1,
   intro:"Earl wants to pull the old bridge. Before he puts the tractor down there, I need to know if the does still use the bank.",
   task:"Identify a doe at the creek bottom.",rules:[glass({site:1,sex:"Female"})],reward:100,
   after:"There she is. I’ll keep him out of the creek till the fawns move on."},
  {id:"ohio.table",title:"An extra mouth",site:2,guide:0,
   intro:"Something’s picking the pile clean. Don’t count a deer just passing through. Wait till you see one put its head down.",
   task:"Watch a deer feeding at the feeding area.",rules:[glass({site:2,mode:"feeding"})],reward:120,
   after:"That accounts for some of it. What’s making those three-toed tracks?"},
  {id:"ohio.tally",title:"Double entry",site:5,guide:1,
   intro:"Last flood we counted the same doe six times. Take the ford and check the creek if you lose sight of the herd.",
   task:"Glass two different deer at Willow ford or the creek bottom in one outing.",count:2,
   rules:[glass({sites:[1,5]})],reward:140,after:"Two different faces. That’s a count I can stand behind."},
  {id:"ohio.orchard",title:"The last apple trees",site:0,guide:0,
   intro:"Ten trees left on the west end. The does stripped the rest clean. Put some venison in the freezer, but leave the youngsters be.",
   task:"Harvest a doe aged two years or older anywhere on the farm.",
   rules:[harvest({sex:"Female",minAge:2})],reward:160,
   after:"I’ll take it from here. Ruth used to trade a roast for a whole pie."},
  {id:"ohio.skyline",title:"Above the wire",site:4,guide:1,
   intro:"That wire fence disappears in the stubble. Get up on the high ground and watch where a deer cuts across the far side.",
   task:"Glass a whitetail at least 100 yards away from High ridge.",rules:[glass({site:4,minDistanceM:91.44})],
   reward:135,after:"There’s a gap. And something bright on the bottom strand. I’ll go look."},
  {id:"ohio.spurs",title:"Spurs in the dust",site:3,guide:0,
   intro:"Mara brought back a copper feather. I found a line of scrapes up the trail. If it’s bucks tearing it up, I want to see the headgear.",
   task:"Glass a buck with at least four points or collect a whitetail shed anywhere on the farm.",
   rules:[glass({sex:"Male",minPoints:4}),rule("shed",{})],reward:155,
   after:"That rake’s wider than the marks. Those aren’t antler scratches."},
  {id:"ohio.last-row",title:"The quiet cut",site:3,guide:0,
   intro:"I hear that bird again every time the deer leave the cut. We need one deer off that trail. Make it a clean one and listen.",
   task:"Recover a whitetail in the travel corridor with a single recorded hit.",
   rules:[harvest({site:3,hits:1})],reward:190,
   after:"There’s a feather on the fence again. Get Ruth’s book. I know which page we need."}
].map(({rules,count=1,...job})=>{
  const survey=!rules.some(r=>r.kind==="harvest");
  return {...job,xp:40,survey,regionId:"ohio",region:ohio,objective:{
    any:rules.length>1,protect:survey?["Whitetail"]:[],
    requirements:rules.map(r=>({...r,count,distinctBy:"animalId"}))
  }};
});

export const definitions=[{id:"ohio",staged:true,gates:[
  {contracts:opening.map(j=>j.id),trophy:"ohio.copper-king"}
]}];
export function validOpening(state){
  if(!Object.hasOwn(state,"v4Campaign"))return true;
  if(!validCampaignState(state.v4Campaign,definitions))return false;
  const trophies=state.v4Campaign.receipts.ohio?.trophies;
  return !trophies?.length || !!state.freeHunt.story?.[ohio]?.trophies?.[0];
}

// This view does not mutate saves. A historic report only qualifies for the
// same objective, never a fresh mission payout or a different trophy.
export function openingReceipt(state){
  if(state.v4Campaign)return state.v4Campaign.receipts.ohio??emptyRegionalReceipt();
  const a=state.freeHunt,receipt=emptyRegionalReceipt();
  const session={id:"archive",region:ohio,events:[]};
  const record=event=>{
    if(!event)return;
    session.events=[event];
    for(const job of opening){
      if(!receipt.contracts.includes(job.id)&&evaluateObjective(job.objective,session)?.complete)
        receipt.contracts.push(job.id);
    }
  };
  // The survey bit records a deer and site only. It does not verify sex,
  // distance, headgear or the number of distinct animals in one outing.
  if(a.field?.survey&1)record({kind:"sighting",sessionId:"archive",id:"survey",region:ohio,
    species:"Whitetail",site:0,animalId:"historic-survey"});
  if(a.wildlife?.sheds.some(s=>s.c===ohio&&s.species==="Whitetail"))
    record({kind:"shed",sessionId:"archive",id:"shed",region:ohio,species:"Whitetail",animalId:"historic-shed"});
  // restore() already verified the species of every Ohio field report.
  for(const report of a.harvests){
    if(report.c===ohio&&!report.legend)
      record(harvestEvent(report,{[report.id]:{name:"Whitetail"}},"archive","recovery"));
  }
  return receipt;
}

export function openingGate(state,c){
  const history=state.freeHunt.story?.[c];
  // Existing active surveys, hunts and harvested bosses remain accessible.
  if(c!==ohio || history?.stage || history?.trophies.length)return "";
  const receipt=openingReceipt(state);
  const gate=regionalProgress(definitions[0],receipt)?.gates[0];
  if(gate?.trophyAvailable)return "";
  return "Finish Ruth’s field book to open this lead · "+(gate?.completedContracts??0)+"/"+opening.length;
}

export function startOpening(state,id,sessionId){
  const job=opening.find(j=>j.id===id);
  if(!job||!validOpening(state))return;
  const a=state.freeHunt;
  const migrated=migrateCampaignSave(state,definitions,{existingPlayer:!!(state.next||a.wildlife||a.story||a.harvests.length)});
  if(!migrated)return;
  if(!state.v4Campaign)migrated.v4Campaign.receipts.ohio=openingReceipt(state);
  let session=beginContract(migrated,definitions,opening,"ohio",id,sessionId);
  if(!session)return;
  state.v4Campaign=migrated.v4Campaign;
  function submit(proof){
    if(!session||!proof||proof.legend||!proof.animalId||proof.region!==job.region)return;
    if(!job.objective.requirements.some(r=>r.kind===proof.kind&&matches(proof,r.where)))return;
    const next=recordContractEvent(session,proof);
    if(!next)return;
    session=next;
    const result=evaluateObjective(job.objective,session);
    if(!result?.complete){
      const {completed,target}=result.requirements[0];
      return {count:completed,target,complete:false};
    }
    const updated=finishContract(state,definitions,opening,session);
    if(!updated)return;
    session=null;
    state.v4Campaign=updated.v4Campaign;
    a.credits+=job.reward;
    a.xp+=job.xp;
    reconcileCopperKing(state);
    return {complete:true};
  }
  return {job,sessionId,submit};
}

// Reuse the actual first regional trophy. Even an archived Copper King may
// only occupy this gate after the eight contracts. No repeated payment.
export function reconcileCopperKing(state){
  if(!state.v4Campaign || !state.freeHunt.story?.[ohio]?.trophies?.[0])return;
  const updated=storeCampaignAward(state,definitions,"ohio","trophy","ohio.copper-king");
  if(updated)state.v4Campaign=updated.v4Campaign;
}
