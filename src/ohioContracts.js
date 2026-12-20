import {ohio} from "./farm.js";
import {fieldSession} from "./fieldContracts.js";
import {migrateCampaignSave,validCampaignState,storeCampaignAward} from "./v4CampaignSave.js";
import {evaluateObjective,harvestEvent} from "./v4Objectives.js";
import {emptyRegionalReceipt,regionalProgress} from "./v4RegionalProgression.js";

// Only real chapters enter the pilot. It cannot open a later region.
const rule=(kind,where)=>({kind,where:{species:"Whitetail",...where}});
const glass=facts=>rule("sighting",facts);
const harvest=facts=>rule("harvest",facts);
function assignment({rules,count=1,distinctBy="animalId",all=false,...job}){
  const survey=!rules.some(r=>r.kind==="harvest");
  return {...job,xp:40,survey,regionId:"ohio",region:ohio,objective:{
    any:!all&&rules.length>1,protect:survey?["Whitetail"]:[],
    requirements:rules.map(r=>({...r,count,distinctBy}))
  }};
}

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
   task:"Glass a deer eating at the feeding area. If corn runs out, switch on the feeder in Map.",rules:[glass({site:2,mode:"feeding"})],reward:120,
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
].map(assignment);

// Adapted from v4-foundation c965f2e's Ohio catalog and guide briefings.
// Keep its IDs, locations and bonuses. A live two-camera match is evidence
// even when the player elects to leave a watched animal alive.
export const missingLamb=[
  {id:"ohio.fence-check",title:"Fence check",guide:0,site:3,reward:120,
   intro:"One lamb short. Found a tuft of wool on the bottom wire. Before I go banging on the neighbor’s door, check who else fits through that gap.",
   task:"Glass a whitetail on the travel corridor.",rules:[glass({site:3})],
   after:"A deer steps right over it. Whatever crawled under left hair on the barbs."},
  {id:"ohio.ridge-watch",title:"Ridge watch",guide:1,site:4,reward:145,
   intro:"Earl reckons something ran two deer across the ridge at dawn. The trail camera clock’s an hour slow. Could’ve been the same deer twice.",
   task:"Identify two different deer from High ridge in one outing.",rules:[glass({site:4})],count:2,
   after:"Two individuals. I’ll line those frames up with the camera at the barn."},
  {id:"ohio.mud-print",title:"Mud print",guide:1,site:1,reward:135,
   intro:"Fresh mud on both banks. Watch where a deer steps, then let it walk on. I need a clean print for scale.",
   task:"Center binoculars on hoofprints on dry ground at Creek bottom before they fade.",
   rules:[rule("track",{site:1})],after:"Those are split hooves. The other set has four toes and two little nail marks."},
  {id:"ohio.last-light",title:"Last light",guide:0,site:2,reward:150,
   intro:"The sheep bunch up by the barn every afternoon now. Used to be I could set my watch by the deer coming to feed.",
   task:"Glass a deer at the feeding area from 16:00 until dusk on the farm clock.",rules:[glass({site:2,minHour:16})],
   after:"Still coming in. Whatever’s worrying the sheep is sticking close to the barn."},
  {id:"ohio.corridor-pair",title:"Corridor pair",guide:1,site:3,reward:190,
   intro:"Earl promised venison to two families down the road. Take the south trail. I’ll check the fence while you’re out.",
   task:"Recover two different whitetails on the travel corridor in one outing.",rules:[harvest({site:3})],count:2,
   after:"I’ve got both tags. And a strip of gray guard hair caught in the wire."},
  {id:"ohio.close-cover",title:"Close cover",guide:0,site:1,reward:155,
   intro:"I took a long shot through a gap down there three winters ago. I still think about that buck. Wait for a clear, close one.",
   task:"Harvest a whitetail within 65 yards at Creek bottom.",rules:[harvest({site:1,maxDistanceM:65*.9144})],
   after:"That’s how I should’ve done it. Don’t ask me about the arrow tonight."},
  {id:"ohio.feeding-doe",title:"The orchard fence",guide:0,site:2,reward:165,
   intro:"The does are squeezing through the same hole in that orchard fence again. Take one at the feed pile. Leave the little ones.",
   task:"Harvest a doe aged two years or older at the feeding area.",rules:[harvest({site:2,sex:"Female",minAge:2})],
   after:"Got the fence mended. Found a drag mark going the other way, back toward the ridge."},
  {id:"ohio.camera-ridge",title:"Crossed signals",guide:1,site:4,reward:210,
   intro:"Turn on trail cameras at the ridge and along the approaches. A deer on two cameras gives me a time check. Then I can isolate whatever followed it.",
   task:"Use Map to set cameras at multiple sites. Glass a deer on High ridge logged at two different sites.",
   rules:[glass({site:4,minCameraSites:2})],
   after:"Clocks agree now. Look at the next frame. That’s no farm dog. Meet me on the south ridge."}
].map(assignment);

// Silver Streak. Keep the fieldwork playable outside shed season and on
// clear days. Completing both halves of a survey requires one continuous outing.
export const secondShadow=[
  {id:"ohio.ford-watch",title:"Ford watch",guide:1,site:5,reward:145,
   intro:"The latch held. Now Earl says Scragg’s back from the dead. Something small crosses behind the deer at the ford. Stay quiet and watch the bank.",
   task:"Identify a whitetail at Willow ford without firing.",rules:[glass({site:5})],
   after:"There’s the wake from the deer. That second little ripple is what I’m after."},
  {id:"ohio.morning-mist",title:"Morning mist",guide:1,site:1,reward:165,
   intro:"Dad could pick out an ear in fog I couldn’t see my boots through. I want to know how close the deer come to his old hide.",
   task:"Glass a deer at Creek bottom in mist before 10:00, or within 45 yards in any weather.",
   rules:[glass({site:1,weather:"Mist",minHour:6,maxHour:10}),glass({site:1,maxDistanceM:45*.9144})],
   after:"They’re right on top of that old hide. Take a look underneath it next time."},
  {id:"ohio.creek-shed",title:"Under the blind",guide:0,site:1,reward:175,
   intro:"Ruth kept a six-point shed on the windowsill. She found it at the creek. Always wondered if the next buck used the same trail.",
   task:"Collect a shed at Creek bottom or identify a buck with at least six points there.",
   rules:[rule("shed",{site:1}),glass({site:1,sex:"Male",minPoints:6})],
   after:"Ruth had an eye for a buck. Mara found a tuft of black hair down there, too."},
  {id:"ohio.three-trails",title:"Three trails",guide:1,site:3,reward:200,
   intro:"Dad’s trapping map shows three runs on this side of the creek. Half those trees are gone. Let’s see which trails still carry deer.",
   task:"Glass hoofprints at three different locations in one outing. Use Map to travel. Look on dry ground just behind a walking deer.",
   rules:[rule("track",{})],count:3,distinctBy:"site",
   after:"Three live runs. All of them pass the culvert. Dad drew a little star there."},
  {id:"ohio.light-rack",title:"Young timber",guide:0,site:0,reward:185,
   intro:"A young buck’s been stripping bark off the new trees. Leave the old boy with the bad shoulder alone. I know that one.",
   task:"Recover a buck aged two to four years. Check his age in binoculars first.",
   rules:[harvest({sex:"Male",minAge:2,maxAge:4})],
   after:"That’s the age I figured. The old one hardly ever comes out this early anymore."},
  {id:"ohio.one-recovery",title:"One clean recovery",guide:1,site:2,reward:190,
   intro:"The feed crew’s coming back in. One clean recovery before they get here. I’ll keep an eye on that culvert.",
   task:"Recover a whitetail in the feeding area with one recorded hit.",rules:[harvest({site:2,hits:1})],
   after:"The crew found fur on the pipe. Black at the roots, silver at the ends. Dad would’ve kept that in his hat."},
  {id:"ohio.bank-and-field",title:"Bank and field",guide:0,site:5,reward:230,
   intro:"One crew wants a deer for the church supper. The other’s filling the pantry. Split the pressure between the ford and the crops.",
   task:"Recover a deer at Willow ford and another in the crop field in one outing. Switch with Map.",
   all:true,steps:["Willow ford","Crop field"],rules:[harvest({site:5}),harvest({site:0})],
   after:"Two good meals. Mara’s still down by that pipe. Told me to bring her dad’s field glasses."},
  {id:"ohio.clear-glass",title:"Clear glass",guide:1,site:0,reward:175,
   intro:"Dad ground a scratch into the left lens. For years I thought every doe had a white spot on her rump. Help me check two sightings before I trust this pair.",
   task:"Identify a buck in the crop field and a doe at Creek bottom in one outing. Use Map to switch. Keep both alive.",
   all:true,steps:["Crop field buck","Creek bottom doe"],rules:[glass({site:0,sex:"Male"}),glass({site:1,sex:"Female"})],
   after:"Your count matches mine. That flash of white below the bank moved after both deer left. Come down to the creek."}
].map(assignment);

// Ruth's flood ledger leads to The Plow. Each clue belongs to an actual
// observation or recovery. Neither camera pins nor season changes are required.
export const highWater=[
  {id:"ohio.feed-survey",title:"The empty hopper",guide:0,site:2,reward:175,
   intro:"I filled that hopper yesterday. This morning I could see daylight through the damn thing. Stay by the pile and give me a head count.",
   task:"Identify three different deer at the feeding area in one outing. Use Map to set out corn or a feeder.",
   count:3,rules:[glass({site:2})],updates:["That one’s in the book. I’ll watch the back trail.","Two down. Look for a third face before we blame the deer."],
   after:"Even if all three brought friends, they couldn’t put a dent like that in a steel drum."},
  {id:"ohio.ridge-shed",title:"The fence post",guide:1,site:4,reward:180,
   intro:"There’s a top rail missing from the old pen. Bucks rub up here every fall. Get me evidence of a rack before we write that off.",
   task:"On High ridge, collect a shed or identify a buck logged by a trail camera. Set the camera in Map.",
   rules:[glass({site:4,sex:"Male",minCameraSites:1}),rule("shed",{site:4})],
   after:"Bucks use the hill all right. But something pushed the bottom rail uphill, against the current."},
  {id:"ohio.heavy-timber",title:"Deep in the mud",guide:0,site:3,reward:205,
   intro:"My boot sinks halfway to the ankle in those prints. I need a weight for comparison. I’ll bring the big scale.",
   task:"Recover a whitetail weighing at least 165 lb. Check the estimated weight before committing.",
   rules:[harvest({minWeightKg:165*.45359237})],
   after:"Even that much deer barely breaks the crust. Whatever’s been here weighs a hell of a lot more."},
  {id:"ohio.long-look",title:"Across the cut",guide:1,site:4,reward:170,
   intro:"Every time we walk the bottom, the far end goes quiet. Stay on the ridge. I want to watch the whole cut without tipping anything off.",
   task:"Glass a whitetail at least 200 yards away from High ridge. Look beyond the first hedgerow.",
   rules:[glass({site:4,minDistanceM:200*.9144})],
   after:"I can see a trench in the beans from here. It stops at the old north pen."},
  {id:"ohio.hard-antler",title:"Three winters",guide:0,site:0,reward:205,
   intro:"I took my bow out of the case last night. First time in three years. Found a bit of broken shaft in the lining. Leave that old buck with the shoulder scar be.",
   task:"Recover a hard-antlered buck or a two-year-old buck in any season.",
   rules:[harvest({sex:"Male",stage:"Hard"}),harvest({sex:"Male",minAge:2,maxAge:2.99})],
   after:"Thank you for leaving me the time. There’s more to that arrow than I’ve let on."},
  {id:"ohio.crossing-tracks",title:"Above the flood line",guide:1,site:5,reward:210,
   intro:"I’ve got Ruth’s flood notes. She drew a line from the ford to the trail above the barn. See if deer still take that route.",
   task:"Glass hoofprints on dry land at Willow ford and the travel corridor in one outing. Travel with Map.",
   all:true,steps:["Willow ford","Travel corridor"],rules:[rule("track",{site:5}),rule("track",{site:3})],
   after:"Her line fits. There’s another run parallel to it, low enough to go under the wire."},
  {id:"ohio.field-pair",title:"Two rows gone",guide:0,site:0,reward:230,
   intro:"Somebody’s been tearing up my beans. One row nipped off neat, the next dug up by the roots. We need two for the pantry. Let’s take them off the far line.",
   task:"Recover two different whitetails at least 70 yards away in the crop field in one outing.",
   count:2,rules:[harvest({site:0,minDistanceM:70*.9144})],
   after:"That settles the browsing. The roots are another story. Found a piece of an old ear tag in the dirt."},
  {id:"ohio.clouded-ridge",title:"The north pen",guide:1,site:4,reward:185,
   intro:"Earl saw something move below the north pen. In this glare all he could make out was a dark back. Check the ridge when the sun’s in, or get a camera match.",
   task:"On High ridge, glass a deer under cloudy skies or one recorded by a trail camera. Enable cameras in Map.",
   rules:[glass({site:4,weather:"Cloudy"}),glass({site:4,minCameraSites:1})],
   after:"Ruth kept the sale slips in a flour tin. Earl’s coming up with the tin and a dented feed bucket. I think he knows."}
].map(assignment);

export const books=[
  {title:"Ruth’s field book",jobs:opening,trophy:"ohio.copper-king"},
  {title:"The missing lamb",jobs:missingLamb,trophy:"ohio.scragg"},
  {title:"A second shadow",jobs:secondShadow,trophy:"ohio.silver-streak"},
  {title:"High water",jobs:highWater,trophy:"ohio.the-plow"}
];
export const catalog=books.flatMap(b=>b.jobs);
export const definitions=[{id:"ohio",staged:true,gates:books.map(b=>({
  contracts:b.jobs.map(j=>j.id),trophy:b.trophy
}))}];
export function currentBook(receipt){
  return books[Math.min(receipt.trophies.length,books.length-1)];
}
export function bookFinished(receipt){
  return currentBook(receipt).jobs.every(j=>receipt.contracts.includes(j.id));
}
export function validOpening(state){
  if(!Object.hasOwn(state,"v4Campaign"))return true;
  if(!validCampaignState(state.v4Campaign,definitions))return false;
  const trophies=state.v4Campaign.receipts.ohio?.trophies;
  return !trophies?.length || trophies.every(id=>!!state.freeHunt.story?.[ohio]?.trophies?.[books.findIndex(b=>b.trophy===id)]);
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
  // A case in progress is never revoked. Prior story owners without
  // receipts can continue on the legacy path, without new career credit.
  const slot=history?.trophies.length??0;
  if(c!==ohio || history?.stage || !books[slot])return "";
  const receipt=openingReceipt(state);
  if(slot>receipt.trophies.length)return "";
  const gate=regionalProgress(definitions[0],receipt)?.gates[slot];
  if(gate?.trophyAvailable)return "";
  return "Finish "+books[slot].title+" to open this lead · "+(gate?.completedContracts??0)+"/"+books[slot].jobs.length;
}

export function startOpening(state,id,sessionId){
  const job=catalog.find(j=>j.id===id);
  if(!job||!validOpening(state))return;
  const a=state.freeHunt;
  const migrated=migrateCampaignSave(state,definitions,{existingPlayer:!!(state.next||a.wildlife||a.story||a.harvests.length)});
  if(!migrated)return;
  if(!state.v4Campaign)migrated.v4Campaign.receipts.ohio=openingReceipt(state);
  return fieldSession(state,migrated,definitions,catalog,job,sessionId,reconcileOhioTrophies);
}

// Link only actual trophies whose own chapter has been completed. The
// original award already paid for the hunt, including for returning players.
export function reconcileOhioTrophies(state){
  if(!state.v4Campaign)return;
  for(const [i,book] of books.entries()){
    if(!state.freeHunt.story?.[ohio]?.trophies?.[i])break;
    const updated=storeCampaignAward(state,definitions,"ohio","trophy",book.trophy);
    if(updated)state.v4Campaign=updated.v4Campaign;
  }
}
