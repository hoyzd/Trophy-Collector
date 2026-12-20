import {ohio} from "./farm.js";
import {proves,harvestProof} from "./fieldContracts.js";
import {emptyRegionalReceipt, REGIONAL_RECEIPT_VERSION} from "./v4RegionalProgression.js";

// Chapter one of the Ohio conversion. Keep legacy story slots independent
// until their complete replacements are ready. Never synthesize later gates.
const rule=(kind,facts)=>({kind,c:ohio,animal:"Whitetail",...facts});
const glass=facts=>rule("observe",facts);
const harvest=facts=>rule("harvest",facts);
export const opening=[
  {id:"ohio.margin",title:"Notes in the margin",site:0,guide:0,
   intro:"Ruth drew a little ear of corn every time the deer beat me to a row. Damn near filled the whole margin.",
   objective:"Glass a whitetail in the crop field.",rules:[glass({site:0})],reward:80,
   after:"Same row. She could’ve saved me a fortune in seed."},
  {id:"ohio.creek",title:"The low bridge",site:1,guide:1,
   intro:"Earl wants to pull the old bridge. Before he puts the tractor down there, I need to know if the does still use the bank.",
   objective:"Identify a doe at the creek bottom.",rules:[glass({site:1,sex:"Female"})],reward:100,
   after:"There she is. I’ll keep him out of the creek till the fawns move on."},
  {id:"ohio.table",title:"An extra mouth",site:2,guide:0,
   intro:"Something’s picking the pile clean. Don’t count a deer just passing through. Wait till you see one put its head down.",
   objective:"Watch a deer feeding at the feeding area.",rules:[glass({site:2,mode:"feeding"})],reward:120,
   after:"That accounts for some of it. What’s making those three-toed tracks?"},
  {id:"ohio.tally",title:"Double entry",site:5,guide:1,
   intro:"Last flood we counted the same doe six times. Take the ford and check the creek if you lose sight of the herd.",
   objective:"Glass two different deer at Willow ford or the creek bottom in one outing.",count:2,
   rules:[glass({site:[1,5]})],reward:140,after:"Two different faces. That’s a count I can stand behind."},
  {id:"ohio.orchard",title:"The last apple trees",site:0,guide:0,
   intro:"Ten trees left on the west end. The does stripped the rest clean. Put some venison in the freezer, but leave the youngsters be.",
   objective:"Harvest a doe aged two years or older anywhere on the farm.",
   rules:[harvest({sex:"Female",age:{min:2}})],reward:160,
   after:"I’ll take it from here. Ruth used to trade a roast for a whole pie."},
  {id:"ohio.skyline",title:"Above the wire",site:4,guide:1,
   intro:"That wire fence disappears in the stubble. Get up on the high ground and watch where a deer cuts across the far side.",
   objective:"Glass a whitetail at least 100 yards away from High ridge.",rules:[glass({site:4,meters:{min:91.44}})],
   reward:135,after:"There’s a gap. And something bright on the bottom strand. I’ll go look."},
  {id:"ohio.spurs",title:"Spurs in the dust",site:3,guide:0,
   intro:"Mara brought back a copper feather. I found a line of scrapes up the trail. If it’s bucks tearing it up, I want to see the headgear.",
   objective:"Glass a buck with at least four points or collect a whitetail shed anywhere on the farm.",
   rules:[glass({sex:"Male",points:{min:4}}),rule("shed",{})],reward:155,
   after:"That rake’s wider than the marks. Those aren’t antler scratches."},
  {id:"ohio.last-row",title:"The quiet cut",site:3,guide:0,
   intro:"I hear that bird again every time the deer leave the cut. We need one deer off that trail. Make it a clean one and listen.",
   objective:"Recover a whitetail in the travel corridor with a single recorded hit.",
   rules:[harvest({site:3,hits:1})],reward:190,
   after:"Hear that double note? Get Ruth’s book. I know which page we need."}
].map(job=>({...job,xp:40,survey:!job.rules.some(r=>r.kind==="harvest")}));

const ids=new Set(opening.map(job=>job.id));
export function validOpening(a){
  const book=a.campaignV4;
  if(book===undefined)return true;
  const r=book?.ohio;
  return !!r && r.version===REGIONAL_RECEIPT_VERSION &&
    Array.isArray(r.contracts) && new Set(r.contracts).size===r.contracts.length &&
    Array.from(r.contracts).every(id=>ids.has(id)) &&
    Array.isArray(r.trophies) && r.trophies.length===0;
}

// Only exact pre-existing field evidence counts. Old binocular logs do not
// establish sex at a particular site, distance, posture or a continuous outing.
export function openingReceipt(account){
  if(account.campaignV4)return account.campaignV4.ohio;
  const r=emptyRegionalReceipt();
  const evidence=[];
  if(account.field?.survey&1)evidence.push(glass({site:0}));
  if(account.wildlife?.sheds.some(s=>s.c===ohio&&s.species==="Whitetail"))
    evidence.push(rule("shed",{}));
  for(const report of account.harvests){
    // restore() validates Ohio's species ID. Never treat special hunts as stock.
    if(report.c===ohio&&!report.legend)evidence.push(harvestProof(report,"Whitetail"));
  }
  for(const job of opening)if(!job.count && job.rules.some(rule=>evidence.some(e=>proves(rule,e))))
    r.contracts.push(job.id);
  return r;
}
export function startOpening(account,id){
  const job=opening.find(j=>j.id===id);
  if(!job||!validOpening(account))return;
  const receipt=openingReceipt(account);
  if(receipt.contracts.includes(id))return;
  account.campaignV4??={ohio:receipt};
  return job;
}
export function completeOpening(account,job){
  if(!account.campaignV4 || !opening.includes(job) || !startOpening(account,job.id))return false;
  account.campaignV4.ohio.contracts.push(job.id);
  account.credits+=job.reward;
  account.xp+=job.xp;
  return true;
}
