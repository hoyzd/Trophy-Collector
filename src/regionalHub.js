import {catalog,currentBook,openingGate,openingReceipt} from "./ohioContracts.js";
import {hunts,regions,rifles,species,stats,cost,upgradeStep,unlocked} from "./game.js";
import {cases,names,order,objective,progress,finalReport,lastPage} from "./story.js";
import {series,permitCost} from "./series.js";
import {trials,trialReport} from "./trials.js";
import {specialists,marsh} from "./specialists.js";
import {shells} from "./shells.js";
import {fieldSupplies,selectedScope} from "./supplies.js";
import {ready} from "./whiteGhost.js";
import {ohio} from "./farm.js";
import {canPlay} from "./progression.js";
import {icon} from "./icons.js";

const rewardText=(credits,xp,tc)=>[
  credits&&credits.toLocaleString("en-US")+" CR",
  xp&&xp+" XP",tc&&tc+" TC"
].filter(Boolean).join(" · ");
const chapterNumber=c=>String(order.indexOf(c)+1).padStart(2,"0");
export const regionName=c=>c===ohio?"Big Buck Farm":names[c];
const habitats=["Open savanna","Escarpment and grassland","Floodplain and channels","Dry pans and scrub",
  "Western rainforest","Eastern rainforest","Upland woods and wetlands","Fields, hardwoods and creek bottoms"];
const seriesTitle=["Hunting series","Trophy hunts","Free hunt","Rifle series","Shotgun series","Special contracts"];
const groupMark=["Campaign","Trophies","aim","Armory","clip","Contracts"];
const weaponImage=kind=>'<img class="atlasWeapon" src="src/ui/'+kind+'.webp" alt="">';
const activity=(id,title,entries,done,total)=>({id,title,entries,done,total});

function classicMission(state,h){
  const allowed=canPlay(state.next,h.n,hunts.length);
  return {
    id:"classic"+h.n,title:h.boss?h.title:"Hunt "+(h.i+1)+" · "+h.animal.name,
    animal:h.animal.name,description:h.boss?"The final hunt of this chapter.":"Classic campaign · Hunt "+(h.i+1)+" of 11",
    objective:"Harvest "+h.count+" × "+h.animal.name+(h.minimum?" at "+h.minimum+" points or higher.":"."),
    reward:h.pay.toLocaleString("en-US")+" CR base per trophy",
    gate:allowed?"":h.i===0?"Complete the "+regionName(h.c-1)+" campaign finale.":"Complete Hunt "+h.i+" in this region.",
    route:"hunt"+h.n,mode:"campaign",power:h.hp
  };
}

function regionalCase(state,c){
  const a=state.freeHunt,p=progress(a,c),entry=p.entry;
  if(!entry){
    const index=c===ohio?4:p.index-1;
    const prize=cases(c)[index];
    return {id:"trophy",title:prize.name,animal:prize.animal,print:index,description:"All five regional plaques are earned.",
      objective:"Return to the Trophy Board to inspect your trophies.",route:"board"+c,cta:"Trophy Board",mode:"field"};
  }
  const locked=openingGate(state,c);
  if(locked)return {id:"trophy",title:entry.title,description:p.index?"Mara needs field evidence from the farm.":"Earl has a lead on the old fence line.",
    gate:locked,route:"atlasBook",cta:"FIELD BOOK",mode:"field"};
  const revealed=p.stage>=2, final=c===ohio&&p.index===4;
  const dedicated=p.stage===3 && (!final||ready(a));
  let gate="";
  if(p.stage===2)gate="Review the evidence on the Trophy Board to unlock the dedicated hunt.";
  if(final && p.stage===3 && !dedicated)gate=a.field?.white?
    "Finish the creek and travel corridor surveys.":"Earn "+permitCost+" TC for the permanent White Ghost permit.";
  return {
    id:"trophy",title:revealed?entry.name:entry.title,animal:revealed?entry.animal:undefined,
    print:revealed?p.index:undefined,description:p.stage<2?entry.intro:entry.event,
    objective:p.stage<2?objective(entry):p.stage===3?entry.tactic:"Review the field evidence.",
    reward:final?rewardText(2000,300):rewardText([320,440,570,760,1200][p.index],[80,100,120,160,220][p.index],1),
    rewardNote:!dedicated?"First harvest":undefined,exclusive:final?"Frost Birch weapon finish":undefined,
    gate,route:p.stage===2 || (final&&p.stage===3&&!dedicated)?"board"+c:"atlasCase",
    cta:gate?"Trophy Board":"GO HUNT",mode:"field",survey:p.stage<3,
    power:dedicated?(final?78:Math.round(55+(regions[c].find(s=>s.name===entry.animal)?.size??1)*23)):0,
    fixedBlind:c===ohio&&!final&&dedicated
  };
}

function loan(state,entry){
  const model=specialists[entry.gun],earned=trialReport(state.freeHunt,entry.gun);
  return {id:"loan"+entry.gun,title:entry.title,animal:entry.animal,description:entry.intro,
    objective:"Confirm the "+entry.animal.toLowerCase()+" with binoculars. Keep the other animals protected.",
    reward:earned?"First-win reward earned":rewardText(entry.reward,entry.xp),
    route:"atlasTrial"+entry.gun,mode:"field",power:entry.hp,gun:entry.gun,loan:true,shell:entry.shell,range:entry.distance};
}

export function dossier(state,c){
  const a=state.freeHunt,classic=hunts.filter(h=>h.c===c);
  const tasks=series(state,species).tasks.filter(t=>t.region===c||t.region===4&&c===5);
  const p=progress(a,c),trophies=c===ohio?p.index+Number(!!finalReport(a)):p.index;
  const done=classic.filter(h=>h.n<state.next).length;
  const loaners=trials.filter(e=>specialists[e.gun].region===c);
  const activities=[];
  const book=c===ohio?openingReceipt(state):null;
  if(book){
    const chapter=currentBook(book);
    const entries=chapter.jobs.map(job=>{
      const finished=book.contracts.includes(job.id);
      return {id:job.id,title:(finished?"✓ ":"")+job.title,animal:"Whitetail",
        description:finished?job.after:job.intro,objective:job.task,
        reward:finished?"Recorded":rewardText(job.reward,job.xp),mode:"field",
        route:"fieldContract",survey:job.survey,freePrep:!job.survey,power:78,
        gate:finished?"Already credited. No repeat payout.":""};
    });
    activities.push(activity(0,chapter.title,entries,chapter.jobs.filter(j=>book.contracts.includes(j.id)).length,entries.length));
  }
  if(classic.length){
    activities.push(activity(0,seriesTitle[0],classic.map(h=>classicMission(state,h)),done,classic.length));
  }
  activities.push(activity(1,seriesTitle[1],[regionalCase(state,c)],trophies,5));
  activities.push(activity(2,seriesTitle[2],[{
    id:"free",title:regionName(c),animal:regions[c][0].name,description:habitats[c],
    objective:"Choose a loadout and hunt the resident wildlife.",
    route:c===ohio?"farm":"region"+c,mode:"field",freePrep:true,
    power:Math.round(46+Math.max(...regions[c].map(s=>s.size))*32),
    reward:"Cash and XP per harvest"
  }],0,0));
  for(const entry of loaners){
    const id=entry.gun===marsh?4:3;
    activities.push(activity(id,seriesTitle[id],[loan(state,entry)],Number(!!trialReport(a,entry.gun)),1));
  }
  if(tasks.length)activities.push(activity(5,seriesTitle[5],tasks.map((t,index)=>({
    id:"task"+index,title:t.title,description:t.count+" / "+t.target+" complete",
    objective:t.description,reward:t.done?"Reward earned":rewardText(0,0,t.award),
    route:t.gun?"atlasContract"+t.gun:c===ohio?"farm":"region"+c,mode:"field",
    required:t.gun??(t.title==="Desert sprint"?0:undefined),freePrep:true,
    animal:t.gun?specialists[t.gun].targets[0]:undefined,loads:t.gun?specialists[t.gun].loads:undefined,
    gate:t.gun&&!a.gear[t.gun]?"Contract requires the "+rifles[t.gun]+". The loaner trial is separate.":"",
    cta:t.gun&&!a.gear[t.gun]?"VIEW REQUIRED WEAPON":"GO HUNT"
  })),tasks.filter(t=>t.done).length,tasks.length));
  const earned=(book?.contracts.length??0)+done+trophies+tasks.filter(t=>t.done).length+loaners.filter(e=>trialReport(a,e.gun)).length;
  const total=(book?catalog.length:0)+classic.length+5+tasks.length+loaners.length;
  return {activities,earned,total,percent:Math.floor(earned/total*100),locked:!!classic.length&&state.next<classic[0].n};
}

export function recommendations(state,c,mission){
  const field=mission.mode==="field",a=field?state.freeHunt:state;
  const gun=mission.loan?mission.gun:a.gun;
  const shell=mission.shell??(mission.fixedBlind?"slug":a.shell??"slug");
  const load=stats(a,gun,shell);
  const scopeId=field&&c===ohio&&!mission.loan?
    mission.freePrep?selectedScope(a,gun):a.stock.scope2?"scope2":a.stock.scope1?"scope1":"":"";
  const scope=fieldSupplies.find(item=>item.id===scopeId);
  const power=mission.loan?specialists[gun].power+(gun===marsh?shells[shell].bonus:0):load.power;
  const status=(actual,target)=>actual>=target?"good":actual>=target*.75?"warn":"low";
  const rows=[];
  if(mission.power&&!mission.survey){
    const next=power+(cost(a,gun,0)<Infinity?upgradeStep[0]:0);
    const alternative=power<mission.power&&!mission.loan?rifles
      .map((name,index)=>({name,index,value:stats(a,index).power}))
      .filter(item=>item.index!==gun && item.value>=mission.power &&
        (a.gear[item.index]||unlocked(a,item.index)))
      .sort((first,second)=>Number(!!a.gear[second.index])-Number(!!a.gear[first.index])||
        first.value-second.value)[0]:undefined;
    rows.push({kind:"power",alternative,label:"Power",icon:"Armory",actual:power,desired:mission.power,
      status:status(power,mission.power),
      detail:mission.loan?rifles[gun]+" is supplied for this trial.":
        power>=mission.power?rifles[gun]+" meets the suggested power for this encounter.":
        next>=mission.power?"A power upgrade on your "+rifles[gun]+" reaches the suggested value.":
        "Compare higher-power weapons in the Arsenal, or take your "+rifles[gun]+" on this hunt."});
  }
  if(mission.freePrep&&c===ohio){
    const magnification=scope?Math.max(...scope.powers):gun===marsh?2:4;
    rows.push({kind:"scope",label:"Scope",icon:"optics",actual:magnification+"×",desired:"9×",
      status:status(magnification,9),detail:"A variable scope helps survey distant fields. Choose a compatible scope for this weapon in the farm loadout."});
  }
  if(mission.survey){
    const magnification=c===ohio?(a.stock.optics?12:8):8;
    rows.push({kind:"optics",label:"Binoculars",icon:"optics",actual:magnification+"×",
      status:"good",detail:"Binoculars are included. Use them to confirm wildlife or survey evidence."});
  }
  if(!mission.survey && (gun===marsh || mission.loads)){
    const desired=mission.loads?.[mission.animal]??(mission.freePrep&&c===ohio?"slug":shell);
    rows.push({kind:"load",label:"Load",icon:"clip",actual:gun===marsh?shells[shell].label:"Rifle",
      desired:shells[desired].label,status:gun!==marsh?"low":shell===desired?"good":"warn",
      detail:mission.loads?Object.entries(mission.loads).map(([animal,load])=>animal+" · "+shells[load].label).join(" / "):
        "Slugs keep a single point of impact at distance. Buckshot spreads its impacts. Switch loads in the Arsenal or Free Hunt loadout."});
  }
  return rows;
}

const btn=(label,action,cls="",attr="")=>'<button class="'+cls+'" data-action="'+action+'" '+attr+'>'+label+'</button>';
export function landscape(c,cls=""){
  return '<span class="atlasLandscape '+cls+'" style="--tile-x:'+(c%4)*100/3+'%;--tile-y:'+(c>=4?100:0)+'%"></span>';
}
function animalArt(c,animal,index){
  const legacy=legacyAnimalArt(c,animal,index);
  // Revealed mission portraits can use the new species art; sealed entries
  // never supply an animal. Special named variants retain their unique art.
  if(!species.some(spec=>spec.name===animal))return legacy;
  const marker=' data-atlas-species="'+animal+'"';
  return legacy?legacy.replace(/^(<img|<span)/,"$1"+marker):
    '<span class="atlasAnimal"'+marker+'>'+icon("Trophies")+'</span>';
}
function legacyAnimalArt(c,animal,index){
  if(!animal)return "";
  if(animal==="Giraffe"||(c===ohio&&animal==="Whitetail"&&index!==4))
    return '<img class="atlasAnimal photograph" src="src/ui/'+animal.toLowerCase()+'.webp" alt="">';
  const entry=cases(c).find(e=>e.animal===animal);
  if(c===ohio){
    const src=(animal==="Whitetail"&&index===4)||animal==="Albino whitetail"?"src/ghost.webp":entry?.art?"src/story/"+entry.art+".webp":"";
    return src?'<img class="atlasAnimal photograph" src="'+src+'" alt="">':"";
  }
  let i=index??cases(c).findIndex(e=>e.animal===animal);
  if(i<0){
    const alternate=order.filter(n=>n!==ohio&&n!==c).find(n=>cases(n).some(e=>e.animal===animal));
    if(alternate===undefined)return "";
    c=alternate;
    i=cases(c).findIndex(e=>e.animal===animal);
  }
  return i>=0?'<span class="atlasAnimal sprite" style="--animal-x:'+i*25+'%;--animal-y:'+c*100/6+'%"></span>':"";
}
function emblem(c,a){
  const representative=a.id===0?cases(c)[0].animal:regions[c][0].name;
  const art=a.id===0||a.id===2?animalArt(c,representative):a.id===3?weaponImage("rifle"):a.id===4?weaponImage("shotgun"):"";
  const plate=art||icon(groupMark[a.id]);
  return '<span class="atlasBadge shape'+a.id+'"><i></i>'+plate+'</span>';
}
const meter=(label,done,total)=>'<progress aria-label="'+label+'" value="'+done+'" max="'+total+'"></progress>';
export function regionalHub(state,c,active,picked,gearKey){
  const data=dossier(state,c);
  const a=data.activities.find(item=>item.id===active)??data.activities[0];
  const mission=activeMission(state,a,picked);
  const rows=recommendations(state,c,mission);
  const selected=rows.find(row=>row.kind===gearKey);
  const previewArt=animalArt(c,mission.animal,mission.print);
  const art=previewArt||(!mission.animal&&a.id===1?icon("Trophies"):"");
  const required=mission.required===undefined?"":"Contract credit requires "+rifles[mission.required]+". Other harvests still count as Free Hunt.";
  const list=a.entries.length>1?'<label class="atlasMissionSelect">Mission<select id="atlasMission">'+a.entries.map(e=>
    '<option value="'+e.id+'" '+(e===mission?"selected":"")+'>'+e.title+(e.gate&&!e.cta?" · Locked":"")+'</option>').join("")+'</select></label>':"";
  return `<div class="regionalAtlas" data-region="${c}">
    <section class="atlasMap" aria-label="Regional activity map">
      <div class="atlasMapHead">
        ${btn("‹","atlasPrev","atlasArrow",'aria-label="Previous region"')}
        <div><span>REGION ${chapterNumber(c)} · ${c===ohio?"OHIO":c<6?"AFRICA":"NORTH AMERICA"}</span><h1>${regionName(c)}</h1></div>
        ${btn("›","atlasNext","atlasArrow",'aria-label="Next region"')}
      </div>
      <div class="atlasTerrain">
        ${landscape(c,"atlasVignette")}
        <div class="atlasCompass" aria-hidden="true">N<span>✧</span></div>
        <div class="atlasPins">${data.activities.map(item=>btn(emblem(c,item)+
          '<span class="atlasRibbon">'+item.title+'</span>'+
          (item.total?'<span class="atlasPinProgress">'+meter(item.title,item.done,item.total)+'<b>'+item.done+'/'+item.total+'</b></span>':
          '<span class="atlasPinProgress open">OPEN</span>'),"atlasActivity"+item.id,"atlasPin",
          'aria-pressed="'+(item===a)+'"')).join("")}</div>
      </div>
      <div class="atlasMapFoot">
        <span>${habitats[c]}</span><b>${data.percent}% COMPLETE</b>
        ${meter("Regional completion",data.earned,data.total)}
      </div>
      <div class="atlasDirections">
        ${btn(icon("Campaign")+" Region selection","page13")}
        ${btn(icon("Trophies")+" Trophy Board","board"+c)}
        ${btn("Legendary Expeditions","page14")}
      </div>
    </section>
    <div class="atlasBrief" role="complementary" aria-label="Mission information">
      <div class="atlasBriefBody">
        <div class="atlasClass"><span>${a.title}</span><b>${a.total?a.done+" / "+a.total:"Free roam"}</b></div>
        <div class="atlasPreview ${previewArt?"hasAnimal":""}">${!previewArt&&mission.animal?landscape(c):""}${art}
          ${mission.animal?'<span class="atlasSpecies">'+mission.animal+'</span>':""}</div>
        <h2>${mission.title}</h2>
        ${list}
        <p>${mission.description}</p>
        <b class="atlasObjective">${mission.objective||""}</b>
        ${mission.range?'<p>Starting distance · about '+Math.round(mission.range/.9144)+' yd</p>':""}
        ${mission.reward?'<div class="atlasReward">'+icon("coin")+'<div><small>'+(mission.rewardNote??"Rewards")+'</small><b>'+mission.reward+'</b></div></div>':""}
        ${mission.exclusive?'<div class="atlasExclusive">'+icon("Trophies")+' '+mission.exclusive+'</div>':""}
        ${mission.gate?'<p class="atlasGate">🔒 '+mission.gate+'</p>':""}
        ${required?'<p class="atlasGate">'+required+'</p>':""}
      </div>
      <div class="atlasBriefFoot">
        ${rows.length?'<div class="atlasGear"><div><b>Recommended gear</b><span>Optional</span></div><div class="atlasGearTiles">'+rows.map(row=>btn(
          (row.kind==="power"?weaponImage((mission.loan?mission.gun:(mission.mode==="field"?state.freeHunt:state).gun)===marsh?"shotgun":"rifle"):icon(row.icon))+'<span>'+row.label+'<small>'+row.actual+(row.desired===undefined?"":" / "+row.desired)+'</small></span><i>'+
          ({good:"✓",warn:"!",low:"×"})[row.status]+'</i>',"atlasGear"+row.kind,"gearTile "+row.status,
          'aria-pressed="'+(selected===row)+'" aria-label="'+row.label+' · '+({good:"Meets recommendation",warn:"Slightly below recommendation",low:"Below recommendation"})[row.status]+'"' )).join("")+'</div>'+
          (selected?'<div class="atlasGearDetail"><p>'+selected.detail+'</p>'+btn(selected.kind==="scope"||selected.kind==="optics"?"View compatible equipment":"View weapons and upgrades","atlasGearShop")+
            (selected.alternative?btn("Compare "+selected.alternative.name,"atlasGearCompare"+selected.alternative.index):"")+'</div>':"")+'</div>':""}
        ${btn((mission.cta??"GO HUNT")+icon("arrow"),"atlasGo","atlasLaunch",mission.gate&&!mission.cta?"disabled":"")}
      </div>
    </div>
  </div>`;
}
function activeMission(state,activity,id){
  return activity.entries.find(e=>e.id===id)??activity.entries.find(e=>e.route==="hunt"+state.next)??activity.entries.find(e=>!e.gate&&e.route==="fieldContract")??activity.entries[0];
}
export function selectedMission(state,c,activityId,missionId){
  const list=dossier(state,c).activities;
  const a=list.find(entry=>entry.id===activityId)??list[0];
  return activeMission(state,a,missionId);
}

export function regionalSelection(state,current){
  return '<div class="atlasDirectory"><h1>Region selection</h1><div class="atlasRegionGrid">'+order.map(c=>{
    const d=dossier(state,c);
    return btn(landscape(c)+'<span class="atlasRegionNumber">'+chapterNumber(c)+'</span>'+
      '<span class="atlasRegionText"><b>'+regionName(c)+'</b><small>'+habitats[c]+'</small>'+
      '<span>'+regions[c].slice(0,4).map(s=>s.name).join(" · ")+'</span>'+
      (d.locked?'<span class="atlasRegionGate">Classic series locked · '+regionName(c-1)+' finale</span>':"")+
      '<span>'+d.percent+'% complete</span></span>',"atlasRegion"+c,"atlasDestination", 'aria-current="'+(current===c)+'"');
  }).join("")+'</div></div>';
}

export function expeditionPage(state){
  const a=state.freeHunt,prize=finalReport(a),unsealed=lastPage(a)||!!prize;
  return `<div class="atlasExpeditions"><div><h1>Legendary Expeditions</h1>
    <p>Special permits and legendary outings are tracked separately from standard hunts.</p></div>
    <article class="atlasExpedition">
      ${unsealed?'<img src="src/ghost.webp" alt="">':icon("Trophies")}
      <div><small>Ohio · Special permit</small><h2>${unsealed?"White Ghost":"Sealed regional legend"}</h2>
      <p>${prize?"Your trophy and earned Frost Birch finish are available.":
        ready(a)?"The permanent permit and field surveys are complete.":
        unsealed?"Earn the permanent permit and finish both field surveys to begin the hunt.":
        "Complete Ohio’s first four cases and investigate the final lead to unlock the permit."}</p>
      ${btn(prize?"View trophy":ready(a)?"GO HUNT":"Ohio Trophy Board",prize?"atlasGhostReport":ready(a)?"atlasGhost":"board7","gold")}</div>
    </article></div>`;
}
