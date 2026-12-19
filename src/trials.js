import {alder,bastion,marsh,specialists} from "./specialists.js";
import {genetics,validGenes} from "./genetics.js";

// Standalone regional outings. The loan exists only on the mission object.
// Stable seeds make retries the same hunt. Never debit a reserve or reroll a prize.
export const trials=[
  {gun:alder,title:"The lookout",guide:2,animal:"Gazelle",guest:"Impala",
    seed:"3118db35f492620ea75760887a48c641",body:"antelope-1",
    i:0,distance:20,glass:3,hp:64,reward:225,xp:90,
    intro:"See those two by the road? The impala on the left always spots my truck first. Glass him, then find the smaller gazelle on the right. Only the gazelle. Here, take my Alder.",
    cue:"Glass the impala on the left first.",ready:"There he goes. Now find the gazelle to the right.",
    clear:"That’s the gazelle. The road’s clear.",
    after:"I’ve spent six months trying to fix that damn exhaust. That impala could hear a bicycle.",
    retry:"The tall one’s our lookout. Take your time with the binoculars."},
  {gun:bastion,title:"The last crossing",guide:2,animal:"Hippo",guest:"Lechwe",
    seed:"1730fe8c835528d66e13a9b6de991a35",body:"hippo-1",
    i:3,distance:22,glass:2,hp:116,reward:360,xp:125,
    intro:"My brother’s ferry is tied up again. A hippo punched a hole clean through the bow. Take my Bastion. Glass the bull left of center and keep an eye on the lechwe. When they run, he’s coming.",
    cue:"Glass the hippo left of center.",clear:"The lechwe are running. He’s turning on us!",
    after:"That’s my brother waving from the dock. He owes us a ride. And he owes me a new pair of trousers.",
    retry:"You all right? Next time, put the glasses down as soon as the herd breaks."},
  {gun:marsh,title:"Right of way",guide:2,animal:"Springbok",guest:"Oryx",
    seed:"92be997dac532a873c557fa518d3ed59",body:"antelope-1",
    guestSeed:"5a9b5a165ba5693b0612ec21b5f55f14",guestSex:"Female",
    i:0,distance:16,glass:3,hp:66,reward:285,xp:105,shell:"buck",
    intro:"That springbok keeps coming back to the pump. Glass him just right of center. The oryx has a calf beyond the road, so give her room. My Marsh is loaded with buckshot. You can switch to a slug from Pause.",
    cue:"Glass the springbok right of center.",
    crossing:"Hold up. Here comes the oryx.",
    clear:"She’s across. The springbok is clear.",
    after:"I sat in that truck for half an hour yesterday waiting for her to cross. She knows damn well she owns the road.",
    retry:"Let the oryx clear the road. The springbok will still be there."}
];

export function trialHunt(entry,regions){
  const c=specialists[entry.gun].region;
  const animal=regions[c].find(s=>s.name===entry.animal);
  const guest=regions[c].find(s=>s.name===entry.guest);
  return {regional:true,trial:true,entry,c,animal,gun:entry.gun,title:entry.title,
    guests:entry.ready||entry.crossing?[guest]:[guest,guest],i:entry.i,time:90,hp:entry.hp,
    count:1,minimum:0,pay:entry.reward,framing:{glass:entry.glass,distance:entry.distance},
    guestProfile:entry.guestSeed?genetics(guest,entry.guestSeed,0,false,{sex:entry.guestSex}):null,
    profile:genetics(animal,entry.seed)};
}

export const trialReport=(a,gun)=>a.trials?.find(r=>r.gun===gun);

export function validTrials(a,species,validReport,ratings){
  if(a.trials===undefined)return true;
  if(!Array.isArray(a.trials)||a.trials.length>trials.length)return false;
  const used=new Set();
  return a.trials.every(r=>{
    const e=trials.find(entry=>entry.gun===r?.gun);
    if(!e||used.has(e.gun))return false;
    used.add(e.gun);
    return validReport(r)&&Number.isSafeInteger(r.id)&&species[r.id]?.name===e.animal&&
      r.c===specialists[e.gun].region&&r.genes?.seed===e.seed&&validGenes(r.genes)&&
      r.reward===e.reward&&r.xp===e.xp&&Number.isSafeInteger(r.date)&&r.date>=0&&
      Number.isSafeInteger(r.distance)&&r.distance>=0&&
      (r.bodyVersion===undefined||r.bodyVersion===e.body)&&
      Array.isArray(r.impacts)&&r.impacts.length>0&&Array.isArray(r.zones)&&
      r.zones.every(z=>typeof z==="string"&&Object.hasOwn(ratings,z));
  });
}

export function awardTrial(a,h,hit,species){
  const e=h.entry;
  if(!h.trial||!h.confirmed||!trials.includes(e)||trialReport(a,e.gun)||
     hit?.genes?.seed!==e.seed||!hit.impacts?.length||h.gun!==e.gun)return;
  const report={...hit,gun:e.gun,id:species.indexOf(h.animal),c:h.c,reward:e.reward,xp:e.xp};
  if(e.shell)report.shell=hit.impacts.at(-1).shell??h.shell??e.shell;
  (a.trials??=[]).push(report);
  a.credits+=e.reward;
  a.xp+=e.xp;
  return report;
}
