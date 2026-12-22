import {archeryWeapon,archeryAllowed} from "./v4Archery.js";
import {manufacturer,heritage,selectFinish,appearance,weaponUse,finishWorkspace,renderFinishWorkspace} from "./v4ImmersionKit.js";
import {lodgeScene} from "./v4LodgeScene.js";
import {careerGoals,validLegacy,claimLegacy,careerTitles,selectTitle,earnPermit,lodgePrice,expandLodge,lodgeWalls,moveDisplay,toggleHall,selectedHall,relatedTrophies,benchmark,trophyId,individuals} from "./v4Legacy.js";
import {speciesRecords,regionalRecords,collectionBook,hallOfFame,antlerHistory} from "./v4RecordBooks.js";
import {traits} from "./genetics.js";
import {lineageView} from "./v4FarmEvidence.js";
import {availableTags} from "./ohioTags.js";
import { scopeWorkspace, commitScopeSelection } from "./v4ArmoryOptics.js";
import {partCategories,partView,isPartCategory,partSlot,renderPartWorkspace} from "./v4AttachmentWorkspace.js";
import {commitAttachment,attachmentLook} from "./v4AttachmentInventory.js";
import { armoryCategories, upgradeWorkspace, commitUpgradeSelection, renderArmoryCategories, renderAttachmentWorkspace } from "./v4ArmoryUpgrades.js";
import {readLocalProfile,exportLocalProfile,installLocalProfile,persistLocalProfile,prepareProfileRelease,saveKey} from "./v4LocalProfile.js";
import {startUpdates,campBuild,updatePanel,checkRelease} from "./updates.js";
import {regionalHub,regionalSelection,selectedMission,expeditionPage,regionName} from "./regionalHub.js";
import {createExpansionController} from "./v4ExpansionController.js";
import {expansionBuildRegistry} from "./v4ExpansionRegistry.js";
import {legacySurveyField} from "./v4LegacySurveyField.js";
import {createLegacyRequiredController,canonicalLegacyVerifier} from "./v4LegacyRequiredRuntime.js";
import {legacyExpansionComplete} from "./v4ExpansionLegacyGate.js";
import {expansionAtlasRows,expansionSurveyMenu} from "./v4ExpansionSurveyMenu.js";
import {expansionSurveyField} from "./v4ExpansionSurveyField.js";
import {expansionHuntField,expansionFreeField} from "./v4ExpansionHuntField.js";
import {fieldRegionName} from "./v4ExpansionRegionName.js";
import {loadExpansionEvidence} from "./v4ExpansionEvidenceField.js";
import {hydrateAtlasAnimals} from "./atlasWildlife.js";
import {ammoOptions,selectAmmoProfile} from "./v4AmmoProfiles.js";
import {sightStyle,setSightStyle,sightOptions} from "./v4SightStyle.js";
import {trials,trialHunt,trialReport,awardTrial} from "./trials.js";
import {supported,fieldBuilder,savedBuilder,currentBodyVersion} from "./wildlife.js";
import {canid,loadCanid} from "./canid.js";
import {board,boardLink,dialogue} from "./board.js";
import {guides,hasEvidence,beginCase,cases,progress,file,investigate,collectCase,lastPage,order,names} from "./story.js";
import {assignment,stakeoutArt} from "./episodes.js";
import {shells,validShell} from "./shells.js";
import {specialists,marsh,fixedSpecialistSlot} from "./specialists.js";
import {repeater,repeaterCost,redeemRepeater,remainingTargets,series,ghostReport,surveyMask,permitCost,license} from "./series.js";
import {ready,pursuit} from "./whiteGhost.js";
import {ohio,locations} from "./farm.js";
import {property} from "./property.js";
import {stewardship} from "./v4HerdManagement.js";
import {planSeason,seasonMonths} from "./v4SeasonPlan.js";
import {habitat,advance,biology,validWildlife} from "./population.js";
import {calendar,seasonName} from "./population.js";
import {catalogue,records} from "./records.js";
import {examine} from "./examine.js";
import {rankAt,rankAdvance,oncePerReceipt,celebrate,revealPlaque,flashUpgrade} from "./v4RewardPresentation.js";
import {trophyRarities,trophyTier,trophyRarity} from "./genetics.js";
import { plan, localSpecies, loadoutBrief, deployVerified } from "./free.js";
import { fieldSupplies, matches, selectedScope, scopeFits, selectOwnedScope } from "./supplies.js";
import { describe, displayMeasure, displaySighting } from "./genetics.js";
import { access, canPlay, continents } from "./progression.js";
import { supplies, purchase, canPurchase, supplyOffer } from "./inventory.js";
import {
  fauna,species as allSpecies,regions,
  hunts,bystanders,
  chapters,
  legends,
  rifles,
  stats,
  prices, tiers, rifleTiers, rifleXP, unlocked, upgradeStep,
  cost,
  buy,
  fresh,
  restore,
  settle,
  badges,
  ratings,
} from "./game.js";
import { play, preview, stop } from "./hunt.js";
import { enable, sound } from "./audio.js";
import { icon } from "./icons.js";
const main = document.querySelector("main"),
  key = saveKey,
  tabs = ["Campaign", "Contracts", "Armory", "Trophies", "Journal"];
const profileStorage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
let profile=readLocalProfile(profileStorage,restore,fresh),
    protectedSave=profile.status==="recovery",s=profile.state,tab=0,current,g,toast="";
const saveWarnings={
  changed:"The stored save changed in another window or was removed. Export your current progress before reopening the game.",
  invalid:"Current progress could not be validated. Export a backup before updating.",
  quota:"Browser storage is full. Export a backup before continuing.",
  unverified:"The browser did not retain the last save. Export a backup before continuing.",
  storage:"Browser storage is unavailable. Export a backup before continuing.",
  recovery:"The original save needs recovery. Export it before continuing."
};
let saveFailure="";
if(!protectedSave&&profile.source!==key){
  const initial=persistLocalProfile(profileStorage,profile,s,restore);
  if(initial.ok)profile=initial.profile;
  else{
    saveFailure=initial.reason;
    if(profile.raw!==null){profile={...profile,status:"recovery",state:null};protectedSave=true;s=null;}
  }
}
function localSaveStatus(){
  return saveFailure?(saveWarnings[saveFailure]??saveWarnings.storage):
    profile.source===key?"Progress stored in this browser. Keep using the same browser and game address.":"Save not yet verified.";
}
function acceptSave(result){
  const previous=saveFailure;
  if(result.ok){profile=result.profile;saveFailure="";}
  else saveFailure=result.reason;
  const status=document.getElementById("localSaveStatus");
  if(status)status.textContent=localSaveStatus();
  if(!result.ok&&previous!==saveFailure)alert(saveWarnings[saveFailure]??saveWarnings.storage);
  return result.ok;
}
function save(recovery) {
  if(protectedSave)return false;
  let result=persistLocalProfile(profileStorage,profile,s);
  // Preserve the existing quota fallback, but never remove older trophies.
  if(!result.ok&&result.reason==="quota"&&recovery?.phenotype&&s.freeHunt.harvests.at(-1)===recovery){
    const certificate=recovery.phenotype;
    delete recovery.phenotype;
    result=persistLocalProfile(profileStorage,profile,s);
    if(!result.ok)recovery.phenotype=certificate;
    else alert("Harvest saved without the optional certificate. Storage is nearly full.");
  }
  return acceptSave(result);
}
function prepareRelease(){
  return acceptSave(prepareProfileRelease(profileStorage,profile,s,restore));
}
function downloadProfile(){
  const raw=exportLocalProfile(profile,s);
  if(raw===null){alert("Stored save could not be read. Reopen the original browser or import a known-good backup.");return;}
  const link=document.createElement("a"),url=URL.createObjectURL(new Blob([raw],{type:"application/json"}));
  link.href=url;link.download=protectedSave?"trophy-original-recovery.json":"trophy-save.json";
  link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
const pad = (n) => String(n).padStart(2, "0"),
  money = (n) => n.toLocaleString("en-US");
const btn = (label, action, cls = "", disabled = false) =>
  `<button data-action="${action}" class="${cls}" ${disabled ? "disabled" : ""}>${label}</button>`;
const titles = [...tabs, "Settings", "Hunting Supply Shop", "Equipment Inventory"];
titles[3] = "Trophy Lodge";
titles[4] = "Career and Achievements";

let freeMode=false, region=0, category="essentials";
const account=()=>freeMode?s.freeHunt:s;
titles[9]="Free Hunt";
titles[10]="Field series";
titles[11]="Regional Trophy Board";
let boardId=ohio,selected;
function boardPage(){return board(s,boardId,selected)}
function readClue(entry){
  dialogue(entry,"clue",choice=>{
    if(investigate(s.freeHunt,boardId,choice)){
      save();sound("win");toast="Encounter unlocked";
    }
    render(11);
  });
}
function sightings(w,c){
  if(!w?.regions[c])return "";
  const {year,month,tick}=calendar(w);
  const seen=Object.entries(w.regions[c]).flatMap(([species,group])=>group.filter(a=>a.observed!==undefined)
    .map(a=>({species,a}))).sort((a,b)=>b.a.observed-a.a.observed);
  return `<details><summary>Field notes · Year ${year+1}, month ${month+1} ${c===6||c===ohio?seasonName(month):""} · ${seen.length}${c===ohio?" / "+w.regions[c].Whitetail.length:""} known residents</summary>
    <p>Center binoculars on wildlife to log sightings. These are last observations of residents still in the area.</p>
    <div class="grid">${seen.map(({species,a})=>`<div class="card">
    <small>${a.seed.slice(0,8)} · ${tick-a.observed} months ago</small><h3>${species}</h3>
    ${a.sex} · ${Math.floor((a.observed-a.born)/1.2)/10} yr · ${a.home<-1?"West":a.home>1?"East":"Central"} range
    ${(a.sightings??[]).slice().reverse().map(v=>
      `<p>Year ${Math.floor(v.tick/12)+1} · Month ${v.tick%12+1}<br>${escapeText(displaySighting(v.description))}</p>`).join("")}
    </div>`).join("")}</div></details>`;
}
const fieldIcon=()=>icon("Trophies");
function seriesLink(){
  const {tasks,balance}=series(s,allSpecies);
  return btn(fieldIcon()+'<span>Field series<em>'+tasks.filter(t=>t.done).length+' / '+tasks.length+
    ' contracts · Field rewards</em></span><b>'+balance+' TC</b>'+icon("arrow"),"page10","fieldLink");
}
function loaners(a){
  return `<div class="loaners"><div class="loanGuide"><img alt="" src="src/story/guide2.webp">
    <div><small>Jonas Ndele</small><h3>Field trials</h3><span>Borrow a weapon · First win pays</span></div></div>
    ${trials.map(e=>{
      const won=trialReport(a,e.gun);
      return `<div class="loan"><small>${names[specialists[e.gun].region]} · ${e.animal}</small>
        <h3>${e.title}</h3><span>${rifles[e.gun]}</span>
        <div>${btn(won?"Replay":"Borrow & hunt","trial"+e.gun,won?"":"gold")}
        ${won?btn("✓ Trophy","inspectt"+e.gun):`<b>+${e.reward} CR · ${e.xp} XP</b>`}</div></div>`;
    }).join("")}</div>`;
}
let filterSeries=0;
function fieldBook(){
  const a=s.freeHunt,{tasks,balance}=series(s,allSpecies),mask=surveyMask(a);
  const prize=ghostReport(a),owned=a.field?.white;
  const scout=[1,3].map(i=>btn((mask&(1<<i)?"✓ ":"")+locations[i],"scout"+i)).join("");
  const controls=prize?btn("View trophy","inspectf"+a.harvests.indexOf(prize),"gold")+btn("Frost Birch · Armory","page2"):
    !owned?btn(balance>=permitCost?"Unlock permit · "+permitCost+" TC":(permitCost-balance)+" TC to unlock","license","gold",balance<permitCost):
    ready(a)?btn("Hunt White Ghost "+icon("arrow"),"pursuit","gold"):scout;
  const message=prize?"Your one-of-a-kind trophy is in the Lodge. Equip the Frost Birch finish in the Free Hunt Armory.":
    !owned?"A pale buck feeds beyond the last fence. Earn a permanent permit, then scout two locations with binoculars.":
    ready(a)?"Follow the tracks to the crop field. Identify the albino with binoculars before firing. Protect the doe. Retry free if he escapes.":
    "Glass a deer at each marked location in Ohio. Return here to follow the trail. Earlier surveys count.";
  const done=tasks.filter(t=>t.done).length;
  const groups=["All","Ohio","Reserves","Campaign","Completed"];
  const filtered=tasks.filter(t=>[true,t.region===ohio,t.region!==null&&t.region!==ohio,t.region===null,t.done][filterSeries]);
  return `<div class="seriesIntro"><strong>${fieldIcon()} ${balance} TC</strong>
    <span>Trophy Credits · ${done} / ${tasks.length} complete<br>Each contract pays once. Existing records count.</span></div>
    ${loaners(a)}
    ${boardLink(ohio)}
    ${prize||lastPage(a)?`<div class="ghost ${prize?"":"unclaimed"}"><small>${prize?"Collected":owned?"Permit owned":"Special permit · "+permitCost+" TC"} &nbsp; / &nbsp; Ohio</small>
    <h3>White Ghost</h3><p>${message}</p>
    <small>2,000 CR · 300 XP · Frost Birch finish</small>
    <div class="ghostActions">${controls}</div></div>`:""}
    ${btn(icon("Armory")+'<span>Timber Repeater<em>Lever action · Fast cycling · Free Hunt</em></span><b>'+(a.gear[repeater]?"Owned":repeaterCost+' TC')+'</b>'+icon("arrow"),"previewLever","fieldLink")}
    <div class="seriesTabs">${groups.map((name,i)=>`<button data-action="group${i}" aria-pressed="${i===filterSeries}">${name}</button>`).join("")}</div>
    <div class="seriesGrid">${filtered.sort((a,b)=>a.done-b.done).map(t=>`
      <button class="assignment ${t.done?"paid":""}" data-action="${t.gun?"specialist"+t.gun:t.region===null?"page1":"visit"+t.region}">
      <small>${t.done?"✓ Earned":t.region===null?"Campaign":chapters[t.region]}<b>+${t.award} TC</b></small>
      <h3>${t.title}</h3><span>${t.description}</span>
      ${t.gun?`<small>${a.gear[t.gun]?"Prepare hunt":"View in Armory"} ›</small>`:""}
      <div><progress max="${t.target}" value="${t.count}"></progress> ${t.count} / ${t.target}</div>
      </button>`).join("")||"<p>Complete a field contract to earn your first Trophy Credits.</p>"}</div>`;
}

function shellSelector(a,hidden=false){
  return `<label id="loadChoice" ${hidden?"hidden":""}>12 gauge<select id="shell">${Object.entries(shells).map(([key,load])=>
    `<option value="${key}" ${(a.shell??"slug")===key?"selected":""}>${load.label} · ${load.hint}</option>`).join("")}</select></label>`;
}
function ammoSelector(a,gun,armory=false){
  if(!a.gear[gun]||gun===marsh||archeryWeapon(gun))return "";
  return `<label class="ammoChoice">Game ammunition<select data-ammo-profile="${gun}"${armory?' data-armory-ammo="true"':""}>${ammoOptions(a,gun)}</select></label>`;
}
function refreshLoadoutBrief(){
  const host=main.querySelector("#loadoutBrief");if(!host)return;
  const ids=Array.from(main.querySelectorAll(".kit"),el=>el.value).filter(Boolean),v=loadoutBrief(s.freeHunt,region,ids);
  const lines=[v.count+" selected · "+v.permanent+" reusable · "+v.consumables.length+" consumed on departure"];
  if(v.consumables.length)lines.push(v.consumables.map(i=>i.name+": "+i.remaining+" left after departure").join(" · "));
  if(v.visitor)lines.push("Standard visitor timer: "+v.visitor.min+"–"+v.visitor.max+" sec");
  host.textContent=lines.join(" | ");
}
function preparation() {
  const a=s.freeHunt, species=localSpecies(region);
  const selectedGun=archeryAllowed(a.gun,region,true)?a.gun:0;
  const options=fieldSupplies.filter(item=>(region!==ohio||["scope","support","range"].includes(item.slot)||["corn","lure"].includes(item.base))&&a.stock[item.id] && species.some(spec=>matches(item,region,spec)));
  const destinations=[ohio, ...chapters.map((_,i)=>i).filter(i=>i!==ohio)];
  return `${seriesLink()}<div class="destinations" aria-label="Hunting regions" role="group">
    ${destinations.map(c=>`<button class="destination" data-action="${c===ohio?"farm":"region"+c}"
      aria-pressed="${c===region}" style="--x:${(c%4)*100/3}%;--y:${c>=4?100:0}%">
      <span class="regionArt"></span><small>${c===ohio?"Ohio":c===6?"North America":"Africa · "+pad(c+1)}</small>
      <span>${c===ohio?"Big Buck Farm":chapters[c]}</span></button>`).join("")}</div>
  <div id="loadout" class="choices"><label>Region<select id="region">${chapters.map((name,c)=>
    `<option value="${c}" ${c===region?"selected":""}>${name} · ${c+1}</option>`).join("")}</select></label>
  <label>Weapon<select id="weapon">${rifles.map((name,i)=>a.gear[i]&&archeryAllowed(i,region,true)?
    `<option value="${i}" ${i===selectedGun?"selected":""}>${name}</option>`:"").join("")}</select></label>
  ${a.gear[marsh]?shellSelector(a,selectedGun!==marsh):""}
  <div id="ammoProfileChoice">${ammoSelector(a,selectedGun)}</div>
  ${region===ohio?"":btn("Deploy "+icon("arrow"),"deploy","gold")}
  ${[...new Set(options.map(i=>i.slot))].map(slot=>`<label>${slot}<select class="kit" aria-label="${slot}"><option value="">None</option>
    ${options.filter(i=>i.slot===slot).map(i=>`<option value="${i.id}" ${slot==="scope"&&!scopeFits(selectedGun,i.id)?"disabled":""} ${region===ohio&&i.permanent&&(slot==="scope"?selectedScope(a,selectedGun)===i.id:!options.some(b=>b.slot===slot&&b.tier>i.tier))?"selected":""}>${i.name} × ${a.stock[i.id]}</option>`).join("")}</select></label>`).join("")}</div>
  <p id="loadoutBrief" role="status" aria-live="polite"></p>
  ${region===ohio?`<div id="farmPlan"></div><div id="farmCalendar" class="choices"></div><details id="herdBook"></details>
  <details id="fieldHelp"><summary>Hunting controls &amp; credits</summary>
  <div class="farmHelp">${[["optics","Glassing","Drag to pan. Hold on a deer, then tap its estimate to pin it. Tap × power to cycle."],
    ["map","Farm tags","Confirm an adult each season. A management buck needs two consecutive years of mature hard antler estimates below 110 in. Other bucks use a trophy tag."],
    ["scope","Scope","Tap again to lower it. Slide to adjust a mounted scope."],
    ["aim","Fire","Check the foreground. The center mark is your aim point."],
    ["reload","Reload","The two numbers show rounds loaded and capacity."],
    ["map","Map","Switch viewpoints without changing the herd. Pause at top left to review or leave."]].map(([mark,title,line])=>`<p>${icon(mark)}<b>${title}</b> ${line}</p>`).join("")}</div><p>Pick a location and toggle the included farm equipment. A blind conceals fast movement. A stand raises your view. Corn runs out after three visits. Feeders spread more grain automatically. Packed corn refills and boosts your starting site. Scent attracts deer there too. Choose a scope for each weapon. Tap the power to cycle up or − to zoom out. Survey binoculars reach 12× here. The wind arrow points where your scent travels from the stand. Close deer downwind will look up before fleeing. Shots raise hunting pressure. Move to a quiet location while the herd settles. Trail cameras log visits while you hunt elsewhere. Tap Watch to pin one deer. Each camera keeps its last sighting time and recorded visit count while pinned. Tap a sighting to select that location. Switch with Map or M. Scan winter sheds at 8×.</p>
  <p>Adapted from <a style="color:var(--gold)" href="src/buck/CREDITS.md" target="_blank" rel="noopener">Little Buck 2.0 by TheCaitasaurus · CC BY 4.0</a></p></details>`:
    `<p>${species.map(i=>i.name).join(" · ")}</p>`}
  <div class="choices">${region===ohio?btn("Deploy","deploy","gold"):""}${btn("Supply shop","page6")}${btn("Armory","page2")}${btn("Inventory","page7")}</div>
  ${boardLink(region)}${nextRifle(a)}<p>Free Hunt uses a separate wallet and equipment.</p>
  ${sightings(a.wildlife,region)}
  ${region!==ohio&&species.some(s=>supported(s)&&["deer","lyre","spike","twist","spear"].includes(s.type))?'<p><a href="src/buck/CREDITS.md" target="_blank" rel="noopener">Little Buck 2.0 by TheCaitasaurus · adapted under CC BY 4.0</a></p>':""}
  ${species.some(s=>s.name==="Hippo")?'<p><a href="src/assets/README.md" target="_blank" rel="noopener">Hippopotamus by Mateus Schwaab · adapted under CC BY 4.0</a></p>':""}
  ${species.some(s=>s.name==="Rhino")?'<p><a href="src/assets/README.md" target="_blank" rel="noopener">Rhinoceros by LasquetiSpice · adapted under CC BY 4.0</a></p>':""}
  ${species.some(s=>s.name==="Elephant")?'<p><a href="src/assets/README.md" target="_blank" rel="noopener">Elephant by onderonvermez · adapted under CC BY 4.0</a></p>':""}
  ${species.some(s=>s.name==="Lion"||s.name==="Zebra")?'<p><a href="src/assets/README.md" target="_blank" rel="noopener">Lion by daniel.jibi, Lioness by Bromzii and wildlife by hendrikReyneke · CC BY 4.0 adaptations</a></p>':""}
  <p>In binoculars, tap the magnification button to widen your view.${species.some(s=>s.type==="cat"||s.type==="mane")?" Watch for a hunting cat and its quarry to earn 2 TC in Both sides.":""} Ohio advances one month per 15 minutes. Other Free Hunt regions advance the shared calendar one month every 30 seconds. In the reserve, scan the ground with 8× for winter sheds.  Selected bait and scents cost one unit per deployment. Pause to leave. Harvest credits are saved immediately.</p>
  <h2>Harvests · ${a.harvests.length}</h2><div class="grid">${a.harvests.slice(-30).reverse().map(r=>
    `<div class="card"><small>${fieldRegionName(r.c,chapters)} · ${rifles[r.gun]} · ${r.distance} m</small><h3>${allSpecies[r.id].name} +${r.reward} CR</h3>${describe(r.genes,{g:r.genes,spec:allSpecies[r.id],r,mode:"Free Hunt"})}${inspectButton(r,"f"+a.harvests.indexOf(r))}</div>`).join("")}</div>`;
}
const regionPreference="trophy.lastRegion";
let atlasRegion=hunts[Math.min(s?.next??0,hunts.length-1)].c;
try {
  const remembered=localStorage.getItem(regionPreference);
  if(remembered!==null && order.includes(Number(remembered)))atlasRegion=Number(remembered);
} catch {}
let lastRegion=atlasRegion, atlasActivity, atlasMission, atlasGear;
let expansionState,expansionController,expansionSlot,activeExpansion,expansionSelection={},legacyState,legacyController,activeLegacy;
function campaignLegacy(){
  if(legacyState!==s){legacyState=s;legacyController=createLegacyRequiredController(s,allSpecies,()=>save(),regions);}
  return legacyController;
}
function campaignExpansion(){
  if(expansionState!==s){
    expansionState=s;
    expansionController=createExpansionController({state:s,registry:expansionBuildRegistry(),
      legacyComplete:()=>legacyExpansionComplete(s,canonicalLegacyVerifier(allSpecies)?.verifyRequiredLegacyCampaign),persist:()=>save()});
  }
  return expansionController;
}
function rememberRegion(c){
  if(!order.includes(c))return;
  lastRegion=c;
  try{localStorage.setItem(regionPreference,String(c))}catch{}
}
function openAtlas(c){
  if(!order.includes(c))return;
  atlasRegion=c;
  atlasActivity=c>=6?1:0;
  atlasMission=atlasGear=undefined;
  return render(12);
}
function hub() {
  const entries=[
    ["Campaign","Region Selection","page13"],["Armory","Arsenal","campArsenal"],
    ["shop","Equipment Shop","campShop"],["Trophies","Trophy Lodge","page3"],
    ["rank","Legendary Expeditions","page14"],["settings","Settings","page5"]
  ];
  return `<div class="camp routes fieldCamp">
    <div class="campIdentity">
      <span class="campSeal">${icon("logo")}</span>
      <h1>Trophy <b>Collector</b></h1>
      ${btn('<span>Continue<small>'+regionName(lastRegion)+'</small></span>'+icon("arrow"),"atlasContinue","campContinue")}
    </div>
    <div class="campIndex">
      ${entries.map(([mark,title,action])=>btn(icon(mark)+'<span>'+title+(action==="page5"?campBuild():"")+'</span>' +icon("arrow"),action)).join("")}
    </div>
    <div class="campQuick">
      ${btn("Classic Campaign","page0")}
      ${btn("Free Hunt","page9")}
      ${btn("Regional Trophy Board","board7")}
      ${btn("Career","page4")}
    </div>
  </div>`;
}

const rifleTier = i => archeryWeapon(i)?.role??specialists[i]?.role??(i===repeater?"Field collectible":tiers[rifleTiers[i]]);
function nextRifle(s) {
  const i = s.gear.slice(0,repeater).map(Boolean).lastIndexOf(true) + 1;
  if (i >= repeater) return `<p>${money(s.xp)} XP · Endgame rifle owned</p>`;
  const xp = rifleXP[i] - s.xp, cr = prices[i] - s.credits;
  const remaining = [xp > 0 && money(xp) + " XP", cr > 0 && money(cr) + " CR"].filter(Boolean);
  const meter = (label, value, target) =>
    `<div>${label} · ${money(value)} / ${money(target)}<progress aria-label="${label}" value="${Math.min(value,target)}" max="${target}"></progress></div>`;
  return `<div class="unlock"><small>Next · ${rifleTier(i)}</small><h3>${rifles[i]}</h3>
    <div class="meters">${meter("XP",s.xp,rifleXP[i])}${meter("CR",s.credits,prices[i])}</div>
    <b>${remaining.length ? remaining.join(" + ") + " to go" : "✓ Ready to buy"}</b></div>`;
}

function equipment(shop = false) {
  const s=account();
  const groups=["essentials",...new Set(fieldSupplies.map(i=>i.slot))];
  const filter=freeMode && shop ? `<label>Category <select id="category">${groups.map(k=>
    `<option value="${k}" ${k===category?"selected":""}>${({essentials:"Essentials",cover:"Blinds & stands",camo:"Camouflage",range:"Rangefinders",camera:"Trail cameras",bait:"Bait",control:"Scent control",scent:"Attractants",caller:"Calls",scope:"Scopes",support:"Supports"})[k]??k}</option>`).join("")}</select></label>` : "";
  const owned = rifles.map((name, i) => s.gear[i] ?
    `<div class="card"><small>${rifleTier(i)} · ${s.gun === i ? "Equipped" : "Owned"}</small><h3>${name}</h3>
    Power ${stats(s,i).power} · Capacity ${stats(s,i).mag}</div>` : "").join("");
  return '<div class="supply">' + btn(shop ? "Equipment Inventory" : "Hunting Supply Shop", shop ? "page7" : "page6") +
    nextRifle(s) + filter + (shop && freeMode ? "<p>Earn Free Hunt XP to unlock advanced gear. Choose one item per category before deploying. Only compatible gear improves encounters.</p>" : "") + '<div class="grid">'  + supplies.map((item, i) => {
      const offer=supplyOffer(s,item);
      return (!freeMode && item.freeOnly) || (freeMode && (shop ? (item.slot||"essentials")!==category : !s.stock[item.id])) ? "" :
      `<div class="card product">${icon(["range","scope","support"].includes(item.slot)?"aim":item.slot==="control"?"scent":item.slot||item.id)}<small>${tiers[item.tier>=4 ? 3 : item.tier>=2 ? 2 : item.xp ? 1 : 0]} · ${offer.owned?`Owned · ${offer.owned}`:"Not owned"}</small><h3>${item.name}</h3>
      <p>${item.detail}</p><div class="stock">${item.permanent?"Permanent":"Consumable"}${shop?" · "+money(item.price)+" CR":""}</div>${shop&&offer.ownedAlternative?`<small>Already owned: ${offer.ownedAlternative}</small>`:""}${shop&&!offer.full&&(offer.xpMissing||offer.creditsMissing)?`<small>${[offer.xpMissing?money(offer.xpMissing)+" XP to unlock":"",offer.creditsMissing?money(offer.creditsMissing)+" CR short":""].filter(Boolean).join(" · ")}</small>`:""}${shop ? btn(offer.action==="Buy"?"Buy · "+money(item.price)+" CR":offer.action,
        "supply" + i, "gold", !offer.available) : ""}</div>`}).join("") +
      (shop ? "" : owned) + "</div></div>";
}

function atlasWallet(){
  const mode=tab===12&&selectedMission(s,atlasRegion,atlasActivity,atlasMission).mode==="campaign"?"Campaign":"Field";
  const wallet=mode==="Campaign"?s:s.freeHunt;
  return `<span>${mode} · Rk ${pad(Math.floor(Math.sqrt(wallet.xp/125))+1)}</span>
    <b>${money(wallet.credits)} CR</b><b title="Field Trophy Credits">${fieldBalance()} TC</b>`;
}
function accountTabs(){
  return '<div class="accountTabs" aria-label="Equipment account">'+
    btn("Campaign","walletCampaign",!freeMode?"gold":"")+btn("Free Hunt","walletField",freeMode?"gold":"")+'</div>';
}
function render(page = 8) {
  if(activeExpansion){activeExpansion.abandon();activeExpansion=null;}
  if(activeLegacy){activeLegacy.abandon();activeLegacy=null;}
  if(page===15&&!expansionAtlasRows(campaignExpansion()).some(row=>row.slot===expansionSlot))page=13;
  stop();
  if(protectedSave){
    tab=5;document.body.className="";
    main.innerHTML=`<header><strong>TROPHY <b>COLLECTOR</b></strong></header><section><article class="page5"><h2>Save recovery</h2><p role="alert">Your stored profile could not be opened. Progress has not been reset. Playing and saving are paused to protect your original data.</p><p>Keep the original save, try a compatible update or import a known-good backup. Do not clear site data.</p>${updatePanel()}${btn("Export original save","export","gold",profile.raw===null)}<label class="file">Import save<input type="file" accept=".json,application/json"></label></article></section>`;
    return;
  }
  if(page===12)rememberRegion(atlasRegion);
  if(page===9)rememberRegion(region);
  if(page===11)rememberRegion(boardId);
  if (page===9 || page===10 || page===11 || page===12 || page===13 || page===14 || page===15) freeMode=true;
  else if (![2,6,7].includes(page)) freeMode=false;
  const wallet=account();
  tab = page;
  document.body.className=page===8?"home fieldHome":page===0?"home":page>=12?"atlasMode":"";
  if(page>=12){
    main.innerHTML=`<header class="atlasTop">${btn('‹ '+(page===14?"Region":"Camp"),page===14?"atlasContinue":"page8","atlasBack")}
      <strong>${icon("logo")} <span>Trophy Collector</span></strong>
      <div class="wallet atlasWallet">${atlasWallet()}</div></header>
      <section class="atlasScreen">${page===12?regionalHub(s,atlasRegion,atlasActivity,atlasMission,atlasGear):
        page===13?regionalSelection(s,lastRegion,expansionAtlasRows(campaignExpansion())):page===15?expansionSurveyMenu(campaignExpansion(),expansionSlot,s.freeHunt,rifles,toast,expansionSelection):expeditionPage(s)}</section>`;
    if(page===12)hydrateAtlasAnimals(main);
    return;
  }
  current = hunts[Math.min(s.next, 65)];
  let rank = rankAt(wallet.xp);
  const navigation = freeMode
    ? [[9, "Hunt", "aim"], [2, "Armory"], [6, "Gear", "shop"], [3, "Lodge", "Trophies"]]
    : tabs.map((title, i) => [i, title]);
  const navItem = ([id, title, symbol = title]) =>
    `<button data-action="page${id}" ${page === id ? 'aria-current="page"' : ""}>${icon(symbol)}${title}</button>`;
  main.innerHTML = `<header><strong>${icon("logo")} ${page===8?"Hunting camp":"TROPHY <b>COLLECTOR</b>"}</strong>
 <div class="wallet">${icon("rank")} <span>Rank ${pad(rank)}</span><i></i>${icon("coin")} ${money(wallet.credits)} <button data-action="page5" class="settings" aria-label="Settings">${icon("settings")}</button></div></header>
 <section>${page === 8 ? hub() : page === 0 ? campaign() : `<article class="page${page}"><small>${freeMode?"Free Hunt":"Campaign"} &nbsp; / &nbsp; Rank ${pad(rank)}</small><h2>${titles[page]}</h2>${[2,6,7].includes(page)?accountTabs():""}${[null, contracts, armory, trophies, journal, settings, () => equipment(true), equipment, null, preparation, fieldBook, boardPage][page]()}</article>`}</section>
 ${page === 8 ? "" : `<nav>${navItem([8, "Camp", "logo"])}${navItem([12,"Region","Campaign"])}${navigation.map(navItem).join("")}</nav>`}`;
  if(page===11)hydrateAtlasAnimals(main);
  if (tab === 9 && region !== 0 && region !== ohio) {
    const strip=main.querySelector(".destinations");
    const card=strip.querySelector("[aria-pressed=true]");
    strip.scrollLeft=card.offsetLeft-(strip.clientWidth-card.offsetWidth)/2;
  }
  if(tab===9&&region===ohio){
    const w=habitat(wallet,ohio,localSpecies(ohio),undefined,true,true);
    const map=document.querySelector("#farmPlan");
    property(map,w,save,undefined,wallet);
    map.onclick=e=>{
      const jump=e.target.closest("[data-jump]");
      if(!jump)return;
      const target=document.getElementById(jump.dataset.jump);
      if(target.tagName==="DETAILS")target.open=true;
      target.scrollIntoView({block:"start"});
    };
    const panel=document.querySelector("#farmCalendar");
    const group=w.regions[ohio].Whitetail;
    const {tick,month,year}=calendar(w);
    const season=seasonName(month).replace("Autumn","Fall");
    const ages=group.reduce((bands,a)=>{
      const age=tick-a.born;
      bands[age<12?0:age<48?1:age<84?2:3]++;
      return bands;
    },[0,0,0,0]);
    const {remaining}=availableTags(wallet);
    panel.innerHTML=`<label>Year ${year+1} · ${season}<select id="season" aria-label="Advance to season">
      ${Object.keys(seasonMonths).map(name=>`<option value="${name}" ${name===season?"selected":""}>${name}</option>`).join("")}
      </select></label><button id="advanceSeason" disabled>Advance season</button>
      <p>${group.length} deer · ${ages[0]} fawns · ${ages[1]} young · ${ages[2]} mature · ${ages[3]} old</p>
      <p id="annualTags"><b>Tags left</b> · ${remaining.trophy} trophy · ${remaining.management} management · ${remaining.antlerless} doe<br>
      Use binoculars first. Tags renew in September. Scouting stays open.
      ${group.some(a=>a.injury?.pendingTag)?"<br>Recovery pending · Return to Free Hunt at any site.":""}</p>`;
    const book=document.querySelector("#herdBook");
    function notebook(){
      const known=group.filter(a=>a.studies).sort((a,b)=>b.studies.at(-1).tick-a.studies.at(-1).tick);
      book.innerHTML=`<summary>Herd notebook · ${known.length} studied · ${known.filter(a=>stewardship(a,tick).accepted).length} orders</summary>
        <p>Hold binoculars steady to record a seasonal estimate. Orders are optional. Recover the same deer this season for the bonus. Track an ID on a trail camera to find it again.</p>
        <div class="grid">${known.map(a=>{
          const order=stewardship(a,tick);
          return `<div class="card"><small>${a.sex} · ${a.seed.slice(0,8)}</small><h3>${order.reason}</h3>
            ${a.studies.slice(-4).reverse().map(v=>`<p>Y${1+Math.floor(v.tick/12)} · ${seasonName(v.tick%12)} · ${v.age.join("–")} yr${v.rack?" · "+v.rack.join("–")+" in":""}</p>`).join("")}
            ${order.bonus?`<button data-order="${a.seed}" aria-pressed="${order.accepted}">${order.accepted?"Cancel":"Accept"} · +${order.bonus} CR</button>`:""}</div>`;
        }).join("")}</div>`;
    }
    notebook();
    book.onclick=e=>{
      const deer=group.find(a=>a.seed===e.target.closest("[data-order]")?.dataset.order);
      if(!deer)return;
      const order=stewardship(deer,tick);
      if(!order?.bonus)return;
      if(order.accepted)delete deer.orderTick;
      else deer.orderTick=deer.studies.at(-1).tick;
      save();
      notebook();
    };
    const select=panel.querySelector("select"),go=panel.querySelector("button");
    select.onchange=()=>{
      const {months}=planSeason(biology(w),select.value);
      go.disabled=!months;
      go.textContent=months?"Advance "+months+" months":"Advance season";
    };
    go.onclick=()=>{
      const plan=planSeason(biology(w),select.value);
      if(!plan?.months || protectedSave || !confirm("Advance to "+plan.target+" (+ "+plan.months+" months)? All Free Hunt populations will age. Deer may breed or die, wounds may heal and sheds may expire."))return;
      const next=structuredClone(w);
      advance(next,plan.seconds,allSpecies);
      if(!validWildlife(next,regions)||calendar(next).tick!==plan.toTick)
        return alert("Unable to advance. Your wildlife is unchanged.");
      wallet.wildlife=next;
      toast=plan.target+" · Year "+(calendar(next).year+1);
      render(9);
    };
    map.scrollIntoView({block:"center"});
    save();
  }
  if(tab===9)refreshLoadoutBrief();
  if (tab === 10 || tab===11) main.querySelector("section").scrollTop=0;
  if (tab === 2){
    const finish=activeCategory()==="finish"?finishView()?.candidate.appearance:appearance(wallet,g);
    preview(document.querySelector("#preview"), g, stats(wallet, g).silent,wallet.field?.frost,finish,workshopLook(wallet,g));
    bindAttachmentScroll(main.querySelector(".opticCards"),g,activeCategory());
    updateArmoryComparison();
  }
  if (toast) {
    let o = document.createElement("aside");
    o.setAttribute("role","status");
    o.innerHTML=icon("pack");
    o.append(toast);
    main.append(o);
    setTimeout(() => o.remove(), 2200);
    toast = "";
  }
}
function campaign() {
  let h = current;
  return `<div class="hero">
<small><em></em> CHAPTER ${pad(h.c + 1)} <span>/ 06</span></small>
<h1>${chapters[h.c]}</h1>
<div class="progress">${Array.from({ length: 11 }, (_, i) => `<i class="${i < h.i || s.next === 66 ? "past" : i === h.i ? "now" : ""}"></i>`).join("")}${icon("Trophies")}</div>
<div class="mission">${icon("aim")}<div><small>${s.next === 66 ? "Campaign complete" : h.boss ? "Legendary hunt" : "Hunt " + pad(h.i + 1) + " / 11"}</small><h3>${h.boss ? h.title : "Hunt " + h.count + " " + h.animal.name}${h.minimum ? " · "+h.minimum+"+ pts" : ""}</h3></div></div>
${btn((s.next === 66 ? "Replay finale" : "Start hunt") + icon("arrow"), "hunt" + h.n, "gold start")}
</div><div class="loadout">${btn(icon("Armory") + "<div><small>Equipped</small>" + rifles[s.gun] + "</div>", "page2")}</div>`;
}
function contracts() {
  return (
    boardLink(current.c)+seriesLink()+continents.map(({name, missions}, index) => {
      const gate = access(s.next, index);
      const status = !gate.campaign ? "Complete Africa to unlock" :
        gate.start >= hunts.length ? "Unlocked · missions in development" :
        gate.completed + " / " + missions;
      return `<p>${name} · ${status}</p>`;
    }).join("") + '<p>Replay any completed hunt for credits and XP. Only the next campaign hunt unlocks new ground.</p><div class="grid">' +
    hunts
      .slice(0, s.next + 1)
      .reverse()
      .map((h) =>
        btn(
          `<small>${chapters[h.c]} · ${pad(h.n + 1)}</small><h3>${h.count} × ${h.title}</h3>${money(h.pay)} CR per trophy`,
          "hunt" + h.n,
        ),
      )
      .join("") +
    "</div>"
  );
}
const armorySize=()=>freeMode?rifles.length:repeater;
// Transient per-weapon, per-category state; never stored in the save.
const armoryCategory=new Map(),attachmentSelections=new Map(),attachmentScroll=new Map();
const categories=()=>freeMode?[...armoryCategories(account(),g),...partCategories(account(),g),...(!archeryWeapon(g)&&finishWorkspace(account(),g)?[{id:"finish",label:"Finishes"}]:[])]:[];
function activeCategory(){
  const available=categories(),preferred=armoryCategory.get(g);
  return available.some(c=>c.id===preferred)?preferred:available[0]?.id;
}
const attachmentKey=(weapon,category)=>weapon+":"+category;
const attachmentSelection=(category)=>attachmentSelections.get(attachmentKey(g,category));
const opticView=()=>freeMode?scopeWorkspace(account(),g,attachmentSelection("scope")):null;
const upgradeView=()=>upgradeWorkspace(account(),g,activeCategory(),attachmentSelection(activeCategory()));
const finishView=()=>finishWorkspace(account(),g,attachmentSelection("finish"));
function workshopLook(wallet=account(),gun=g){
  const category=activeCategory();
  if(!freeMode)return {};
  const look=attachmentLook(wallet,gun,partSlot(category),attachmentSelection(category));
  if(!archeryWeapon(gun))look.optic=category==="scope"?scopeWorkspace(wallet,gun,attachmentSelection(category))?.candidate.id??"":selectedScope(wallet,gun);
  return look;
}
function attachmentMarkup(){
  const category=activeCategory();
  if(isPartCategory(category))return renderPartWorkspace(partView(account(),g,category,attachmentSelection(category)));
  return category==="finish"?renderFinishWorkspace(finishView()):category?renderAttachmentWorkspace(account(),g,category,attachmentSelection(category)):"";
}
function bindAttachmentScroll(cards,weapon,category){
  if(!cards||!category)return;
  const key=attachmentKey(weapon,category);
  cards.scrollLeft=attachmentScroll.get(key)??0;
  cards.addEventListener("scroll",()=>attachmentScroll.set(key,cards.scrollLeft),{passive:true});
}
function updateArmoryComparison(){
  const category=activeCategory(),view=category==="scope"?null:upgradeView();
  for(const target of main.querySelectorAll("[data-armory-preview]")){
    const key=target.dataset.armoryPreview;
    target.textContent=view?.stat===key && view.current[key]!==view.candidate.value?
      " → "+(key==="silent"?(view.candidate.value?"On":"Off"):view.candidate.value):"";
  }
  for(const button of main.querySelectorAll(".armoryCategories button"))
    button.setAttribute("aria-pressed",String(button.dataset.action==="armoryCategory:"+category));
}
function refreshAttachmentPanel(previousCategory=activeCategory()){
  const panel=main.querySelector(".opticWorkspace");
  if(!panel)return;
  const oldCards=panel.querySelector(".opticCards");
  attachmentScroll.set(attachmentKey(g,previousCategory),oldCards.scrollLeft);
  const focus=document.activeElement?.dataset?.action;
  panel.outerHTML=attachmentMarkup();
  const next=main.querySelector(".opticWorkspace");
  if(!next)return;
  bindAttachmentScroll(next.querySelector(".opticCards"),g,activeCategory());
  updateArmoryComparison();
  main.querySelector("#preview")?.setPartPreview?.(workshopLook());
  if(focus)Array.from(next.querySelectorAll("button")).find(b=>b.dataset.action===focus)?.focus({preventScroll:true});
}
const fieldBalance=()=>series(s,allSpecies).balance;
function armory() {
  const s=account();
  let a = stats(s, g),
    b = stats(s),
    own = s.gear[g],
    model = archeryWeapon(g)||specialists[g],
    price = model?.price??prices[g];
  const custom=categories(),customizing=custom.length>0;
  const special=g===repeater,collect=special&&!own;
  const maker=manufacturer(g);
  const action=collect?btn("Unlock · "+repeaterCost+" TC · Have "+fieldBalance(),"redeemLever","gold",fieldBalance()<repeaterCost):
    btn(own ? (g===s.gun?"Equipped":"Equip") : (unlocked(s,g)?"Buy":money(model?.xp??rifleXP[g])+" XP")+" · "+money(price)+" CR",
      "buy","gold",!unlocked(s,g)||(!own && price>s.credits)||g===s.gun);
  return `${!archeryWeapon(g)&&g!==marsh&&s.field?.frost!==undefined?btn(s.field.frost?"✓ Frost Birch · Restore original":"Equip Frost Birch","finish","finishChoice"):""}<div class="shop"><div><div class="line"><button aria-label="Previous weapon" data-action="prev">‹</button>
  <div><small>${rifleTier(g)} · ${pad(g+1)} / ${pad(armorySize())}</small><h3>${rifles[g]}</h3><small>${maker?.name??""} · ${maker?.identity??""}</small></div>
  <button aria-label="Next weapon" data-action="next">›</button></div>
  <div class="armoryPreviewBody">${renderArmoryCategories(custom,activeCategory())}<div id="preview"></div></div><center>${model?.hint??(special?"Lever action · Faster follow-ups · Slower reload":"Drag to rotate · Tap to magnify")}</center></div><div class="specs">
${["power", "accuracy", "mag", "silent"]
  .map((k, i) => {
    if(archeryWeapon(g)&&i>=2)return i===2?"<p>Single projectile · reload after each shot</p>":"<p>Quiet archery equipment</p>";
    if(fixedSpecialistSlot(g,i))return i===2?"<p>Fixed capacity · "+a.mag+"</p>":"<p>Standard configuration</p>";
    if(g===marsh && i===3)return own?shellSelector(s):"<small>Slug · Buckshot included</small>";
    let p = cost(s, g, i),
      delta = a[k] - b[k];
    const limit=[412,99,10,1][i];
    const upgrading=!customizing && own && p!==Infinity && delta===0;
    const target=customizing?a[k]:upgrading ? a[k]+upgradeStep[i] : b[k];
    return `<div class="line"><div>${["Power", "Accuracy", "Capacity", "Suppressor"][i]} &nbsp; <b>${i === 3 ? (a[k] ? "On" : "Off") : a[k]}</b> ${customizing?`<span class="armoryProjected" data-armory-preview="${k}"></span>`:delta ? "(" + (delta > 0 ? "+" : "") + delta + ")" : own && p !== Infinity ? " → " + (i === 3 ? "On" : a[k] + upgradeStep[i]) : ""}
      <div class="scale" style="--base:${Math.min(a[k],target)/limit*100}%;--end:${Math.max(a[k],target)/limit*100}%;--change:${target>a[k]&&!upgrading?"#e58869":"#98d3a3"}"></div>
      </div>${own&&!customizing ? btn(p === Infinity ? "Max" : "+ " + money(p) + " CR", "upgrade" + i, "", s.credits < p) : ""}</div>`;
  })
  .join("")}
${freeMode?ammoSelector(s,g,true):""}${action}
</div></div>${attachmentMarkup()}${customizing?"":`<p>${own?"Arrows preview upgrades. Upgrading equips this weapon. ":""}Values in parentheses compare with ${rifles[s.gun]}.</p>`}
${g===marsh?`<p>Slug concentrates power in one impact. Buckshot divides it across seven contacts. Switch loads in Free Hunt or while paused.</p>
  <p><a href="src/assets/README.md" target="_blank" rel="noopener" style="color:var(--gold)">Adapted from Italian Hunting Shotgun by Icaro Arrigoni · CC BY 4.0</a></p>`:""}
${model?.contract?`<p>${btn(trialReport(s,g)?"Replay trial":"Try a loaner","trial"+g)} <b>${model.contract}</b> · ${model.goal} ${btn(own?"Prepare hunt":"Field series",own?"specialist"+g:"page10")}</p>`:""}
${special?`<p>Earn Trophy Credits in the Field series. Unlock once for every Free Hunt location. <a href="src/assets/README.md" target="_blank" rel="noopener" style="color:var(--gold)">Adapted from Repeater Rifle by iedalton · CC BY 4.0</a></p>`:""}${nextRifle(s)}`;
}
function report(r,key) {
  let h = hunts[r.n];
  return `<div class="card"><small>${chapters[h.c]} · ${pad(h.n + 1)}</small><h3>${h.title} · +${r.reward} CR</h3>${r.genes ? describe(r.genes,{g:r.genes,spec:h.animal,r,boss:h.boss,mode:"Campaign"})+" · "+r.distance+" m<br>" : ""}${r.zones.map((z) => (z === "Horns" ? "Horned head" : z) + " " + ratings[z] + "%").join(" → ")}${inspectButton(r,key)}</div>`;
}
const filters={species:"",coat:"",tier:"",form:"",mode:"",order:"Recent"};
const escapeText=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
let limit=24;
function inspectButton(r,key){
  return r.genes?btn(r.nickname?escapeText(r.nickname):"Inspect 3D","inspect"+key):"";
}
const regionOfRecord=e=>e.r.c??hunts[e.r.n]?.c;
const legacyGoals=entries=>careerGoals(entries,allSpecies,regions,rifles,regionOfRecord);
const goalButton=g=>`<div class="legacyGoal"><b>${escapeText(g.label)}</b><span>${g.count}/${g.target} · +${g.reward} CR</span>${btn(s.legacy?.claims?.includes(g.id)?"Claimed":"Claim","legacyClaim:"+g.id,"",!g.done||s.legacy?.claims?.includes(g.id))}</div>`;
function legacyLodge(entries){
 const list=individuals(entries),by=new Map(list.map(e=>[trophyId(e),e])),goals=legacyGoals(entries);
 const species=speciesRecords(entries),regional=regionalRecords(entries,regionOfRecord),book=collectionBook(entries,allSpecies);
 const format=({label,value,unit,entry})=>btn(label+" · "+(unit==="cm"||unit==="kg"?displayMeasure(value," "+unit):value+(unit?" "+unit:"")),"inspect"+entry.key);
 const group=(name,rows)=>`<details><summary>${escapeText(name)}</summary><div class="grid">${[...rows.values()].map(format).join("")}</div></details>`;
 const hall=selectedHall(s,entries,hallOfFame(entries)),pins=s.legacy?.pins??[];
 const plaque=e=>`<b>${escapeText(e.r.nickname||e.spec.name)}</b><small>${e.g.seed.slice(0,8)} · Age ${e.g.age??"?"} · ${e.g.score??"?"} ${e.g.farmRack?"in":"pts"} · ${fieldRegionName(regionOfRecord(e),chapters)}</small>`;
 const related=relatedTrophies(entries,s.freeHunt.wildlife?.farmPedigree,s.freeHunt.wildlife?.regions?.[7]?.Whitetail);
 const histories=list.filter(e=>e.g.feature==="Antler").map(e=>({e,rows:antlerHistory(e,entries)})).filter(x=>x.rows.length>1);
 return `<div class="legacyPanels"><details><summary>Display gallery · ${lodgeWalls(s).filter(Boolean).length}/${lodgeWalls(s).length}</summary><p>Assign or move real trophy records between display positions. Inspect opens the existing 3D trophy viewer. Enter the room to walk around your assigned displays.</p>${btn("Enter 3D lodge","legacyWalk","gold")}${btn(s.legacy?.extension?"Extension owned":"Expand gallery · "+lodgePrice+" CR","legacyExpand","",s.legacy?.extension||s.freeHunt.credits<lodgePrice)}<div class="legacyWall">${lodgeWalls(s).map((id,i)=>{const e=by.get(id);return `<div class="card"><small>Display ${i+1}</small>${e?plaque(e)+inspectButton(e.r,e.key):"<b>Empty display</b>"}<select data-display-slot="${i}" aria-label="Display ${i+1}"><option value="">Empty</option>${list.map(e=>`<option value="${trophyId(e)}" ${trophyId(e)===id?"selected":""}>${escapeText(e.r.nickname||e.spec.name)} · ${e.g.seed.slice(0,8)}</option>`).join("")}</select></div>`}).join("")}</div></details>
 <details><summary>Species and regional record books</summary>${[...species].map(([name,rows])=>group(name,rows)).join("")||"<p>No eligible trophies.</p>"}${[...regional].map(([key,rows])=>{const [r,n]=key.split("/");return group(fieldRegionName(Number(r),chapters)+" · "+n,rows)}).join("")}<h4>Simulated world reference targets</h4><p>Fictional weight benchmarks, not live records or official scores.</p><div class="grid">${allSpecies.map(spec=>{const b=benchmark(spec,traits[spec.name]),v=species.get(spec.name)?.get("Weight")?.value;if(!b)return "";return `<div class="card"><b>${spec.name}</b><small>Regional ${displayMeasure(b.regionalKg," kg")} · World ${displayMeasure(b.worldKg," kg")}</small><span>${v===undefined?"No personal weight":displayMeasure(v," kg")+(v>=b.worldKg?" · World target met":v>=b.regionalKg?" · Regional target met":"")}</span></div>`}).join("")}</div></details>
 <details><summary>Species collections · ${book.filter(r=>r.harvests).length}/${book.length}</summary><div class="grid">${book.map(r=>`<div class="card"><h4>${r.species}</h4><p>${r.harvests} individuals · ${[...new Set([...r.coats,...r.forms,...r.traits,...r.tiers.map(i=>trophyRarities[i])])].join(" · ")||"Not collected"}</p>${goals.filter(g=>g.id==="collection-"+r.species||g.id==="coats-"+r.species).map(goalButton).join("")}</div>`).join("")}</div></details>
 <details><summary>Hall of Fame · ${hall.length}/10</summary><p>${s.legacy?.pins===undefined?"Automatic selection until you choose your own.":"Your selected individuals."}</p><div class="grid">${hall.map(e=>`<div class="card">${plaque(e)}${inspectButton(e.r,e.key)}</div>`).join("")}</div><label>Choose a trophy <select data-hall-choice><option value="">Select trophy</option>${list.map(e=>`<option value="${trophyId(e)}">${pins.includes(trophyId(e))?"★ ":""}${escapeText(e.r.nickname||e.spec.name)} · ${e.g.seed.slice(0,8)}</option>`).join("")}</select></label>${btn("Pin / unpin selected trophy","legacyPin")}</details>
 <details><summary>Generational displays · ${related.length}</summary>${related.map(({parent,child})=>`<div class="legacyGoal">${btn("Parent · "+parent.g.seed.slice(0,8),"inspect"+parent.key)}${btn("Offspring · "+child.g.seed.slice(0,8),"inspect"+child.key)}</div>`).join("")||"<p>No two related recovered animals have been recorded.</p>"}<small>Actual retained family IDs only.</small></details>
 <details><summary>Individual antler history · ${histories.length}</summary>${histories.map(({e,rows})=>`<details><summary>${escapeText(e.r.nickname||e.spec.name)} · ${e.g.seed.slice(0,8)}</summary>${rows.map(r=>`<div class="legacyGoal"><b>Age ${r.age} · ${r.source}</b>${r.sides?r.sides.map(s=>btn((s.side<0?"Left":"Right")+" · "+s.score+" pts","inspect"+s.key)).join(""):btn(r.score+" "+r.unit,"inspect"+r.key)}</div>`).join("")}</details>`).join("")||"<p>Collect sheds from the same individual in earlier seasons.</p>"}</details></div>`;
}
function legacyCareer(){
 const entries=catalogue(s),goals=legacyGoals(entries),titles=careerTitles(goals);
 return `<div class="legacyPanels"><details open><summary>Lifetime legacy book · ${goals.filter(g=>g.done).length} milestones earned</summary><p>${s.legacy?.title??"Untitled hunter"} · ${individuals(entries).length} individual trophies · ${new Set(individuals(entries).map(e=>e.spec.name)).size} species</p><div class="choices">${titles.map(t=>btn(t,"legacyTitle:"+t,s.legacy?.title===t?"gold":"")).join("")}</div>${goals.filter(g=>g.kind==="Career").map(goalButton).join("")}<p>Prestige certificate · 50 individual trophies. Future special expeditions require their own playable content.</p>${btn(s.legacy?.permit?"Prestige certificate earned":"Earn prestige certificate","legacyPermit","",s.legacy?.permit||!goals.some(g=>g.id==="harvest-50"&&g.done))}</details>
 <details><summary>Regional mastery badges & credit bonuses</summary>${goals.filter(g=>g.kind==="Region").map(g=>goalButton({...g,label:(g.done?"★ ":"")+fieldRegionName(Number(g.id.slice(7)),chapters)+" · "+g.label})).join("")}</details>
 <details><summary>Equipment mastery & heritage collection</summary>${goals.filter(g=>g.kind==="Weapon").map(goalButton).join("")}<h4>Heritage sporting collection</h4>${heritage.map(r=>`<div class="legacyGoal"><b>${r.label}</b><span>${s.freeHunt.gear[r.gun]?"Owned":"Not owned"} · ${weaponUse(s.freeHunt,r.gun)}/${r.target} field trophies</span>${weaponUse(s.freeHunt,r.gun)>=r.target?"★ Heritage distinction":""}</div>`).join("")}<small>Collect and master existing sporting models; additional historic weapon classes are not included yet.</small></details></div>`;
}
function trophies(){
  const entries=catalogue(s),stats=records(entries);
  const choices={
    species:allSpecies.map(a=>a.name),coat:["Natural","Pale","Albino","Leucistic","Melanistic","Piebald"],
    tier:trophyRarities,form:["Typical","Non-typical","Cactus","Permanent"],mode:["Shed","Campaign","Free Hunt","Field trial"],
    order:["Recent","Score","Age","Weight","Rarity","Spread"]
  };
  const controls=Object.entries(choices).map(([name,values])=>
    `<label>${name}<select data-filter="${name}">${name==="order"?"":'<option value="">All</option>'}
      ${values.map(v=>`<option ${v===filters[name]?"selected":""}>${v}</option>`).join("")}</select></label>`).join("");
  const by=e=>({Recent:e.r.date,Score:e.score,Age:e.g?.age,Weight:e.g?.kg,Rarity:trophyTier(e),Spread:(e.r.side?e.r.metrics:e.g?.metrics)?.spread})[filters.order]??-1;
  const shown=entries.slice().reverse().filter(({spec,g,mode,...entry})=>(
    (!filters.species||spec.name===filters.species)&&(!filters.coat||g?.coat===filters.coat)&&
    (!filters.tier||trophyRarity({...entry,spec,g,mode})===filters.tier)&&(!filters.form||g?.form===filters.form)&&
    (!filters.mode||mode===filters.mode))).sort((a,b)=>by(b)-by(a));
  return `${boardLink(ohio)}${ghostReport(s.freeHunt)?seriesLink():""}<p>${stats.harvests} harvests · ${stats.sheds} sheds · ${stats.matches} pairs · ${stats.broken} dated record improvements</p>
  <details><summary>Personal bests & lifetime totals</summary>
  <p>${[...stats.counts].map(([k,v])=>k+" "+v).join(" · ")}</p><div class="grid">
  ${[...stats.best].map(([k,{value,unit,entry}])=>btn(k+" · "+(unit===null?entry.g.coat+" "+trophyRarity(entry):displayMeasure(value,unit)),"inspect"+entry.key)).join("")}</div></details>
  ${legacyLodge(entries)}
  <details><summary>Campaign legends</summary><div class="grid">${legends.map((l,i)=>
    `<div class="card">${icon("Trophies")}<h3>${s.next<i*11+10?"?":l}</h3>${s.next>i*11+10?"Collected":chapters[i]}</div>`).join("")}</div></details>
  <div class="choices">${controls}</div><h2>Collection · ${shown.length}</h2><div class="grid">
  ${shown.slice(0,limit).map(({r,spec,key,mode})=>mode==="Campaign"?report(r,key):
    `<div class="card"><small>${mode} · ${new Date(r.date).toLocaleDateString()}</small><h3>${spec.name}</h3>
    ${r.side?(r.side<0?"Left":"Right")+" · "+r.score+" pts · "+r.genes.seed.slice(0,8)+" / Season "+(r.season+1):
      describe(r.genes,{g:r.genes,spec,r,mode})+" · "+r.zones.join(" → ")}${inspectButton(r,key)}</div>`).join("")||"No matching finds."}</div>
  ${shown.length>limit?btn("Show more","more"):""}`;
}
function journal() {
  return `${legacyCareer()}<p>${s.xp} XP · ${s.next} / 66 hunts complete</p><div class="grid">${badges(
    s,
  )
    .map(([name, on]) => `<div class="card">${on ? "★" : "☆"} ${name}</div>`)
    .join("")}</div><h2>Field notes</h2><div class="grid">${fauna
    .map(
      (a, id) =>
        `<div class="card"><small>${hunts
          .filter((h) => h.id === id)
          .map((h) => chapters[h.c])
          .filter((v, i, x) => x.indexOf(v) === i)
          .join(
            " / ",
          )}</small><h3>${a.name}</h3>${a.hostile ? "Charges" : "Flees"} · ${a.horn ? "Horned" : "Unhorned"} · ${s.reports.filter((r) => hunts[r.n].id === id).length} trophies</div>`,
    )
    .join("")}</div>`;
}
function slider() {
  return `<label>Aim sensitivity <input type="range" min=".3" max="2" step=".05" value="${s.sensitivity}"></label>`;
}
function settings() {
  return `${updatePanel()}${slider()} <label>Scope sight picture <select data-sight-style>${sightOptions(s)}</select></label> ${btn("Sound " + (localStorage.mute === "1" ? "off" : "on"), "mute")}
<p><a href="src/story/README.md" target="_blank" rel="noopener" style="color:var(--gold)">Canid rig adapted from Animated Wolf Scene by Roo · CC BY 4.0</a></p>
<h2>Local save</h2><p id="localSaveStatus" role="status">${localSaveStatus()}</p>${btn("Verify save now","verifySave")} ${btn("Export save", "export")} <label class="file">Import save<input type="file" accept=".json,application/json"></label>
<h2>Controls</h2><p>Rotate to landscape. Use the left stick or drag the scene. Tap the scope to aim or binoculars (B) to study deer. In Ohio Free Hunt, confirm an adult with binoculars before firing. Gold eligibility text marks qualifying targets. The center dot determines impact. On desktop use arrows, Z, Space and R. Escape pauses.</p>
<p>Only shoot the named species. A suppressor buys one warning shot. Targets may flee or charge after that. Finish before they escape or reach you.</p>
<p>Final hit modifies genetic trophy value. Heart 120%, lungs 100%, neck or unhorned head 80%, abdomen 50%, body 35%, horned head 0%. Upgrade accuracy to steady legendary hunts.</p>`;
}
const freshReceipt=oncePerReceipt();
const savedCelebrations=new WeakMap();
function openTrophy(entry,saveName,build,summary) {
  try {
    const wildlife=s.freeHunt.wildlife;
    const lineage=wildlife&&entry.g?.seed?lineageView(wildlife,entry.spec?.name,entry.g.seed,calendar(wildlife).tick):null;
    const view=examine({...entry,lineage},saveName,build || undefined,summary,catalogue(s));
    if(summary?.fresh&&summary.rank)celebrate(summary.rank);
    return view;
  } catch (error) {
    document.querySelector(".examine")?.remove();
    console.warn(error);
    alert("3D preview unavailable. Your trophy is saved in the Lodge.");
  }
}

function finishTrial(h,error,hit){
  const a=s.freeHunt,e=h.entry;
  if(error==="Hunt abandoned")return render(10);
  const before=a.xp;
  const report=!error&&awardTrial(a,h,hit,allSpecies);
  const saved=report&&save();
  if(report)sound("win");
  document.body.className="result";
  main.innerHTML=`<article class="summary"><small>Jonas Ndele · ${e.title}</small>
    <h2>${error||(report?"Field trial complete":"Practice complete")}</h2>
    <p>${error?e.retry:e.after}</p>
    <h3>${report?"+"+e.reward+" CR · +"+e.xp+" XP":error?"Free retry":"First win already paid"}</h3>
    <p>${rifles[e.gun]} returned · ${rifles[a.gun]} equipped</p>
    ${error?btn("Retry","trial"+e.gun,"gold"):btn("View first trophy","inspectt"+e.gun)}
    ${btn("Field series","page10",error?"":"gold")}</article>`;
  if(report){
    const entry=catalogue(s).find(t=>t.r===report);
    openTrophy(entry,save,report.bodyVersion?h.build:null,{total:e.reward,xp:e.xp,fresh:!!saved,rank:saved?rankAdvance(before,a.xp):null});
  }
}

async function start(h,expansion=null,legacy=null) {
  const fieldLaunch=expansion?.kind==="free"?{free:true,region:h?.c,site:h?.expansionField?.site,equipped:h?.gun}:expansion?.launch;
  if (!h || (h.free||h.regional) && !freeMode&&!legacy || !h.free && !h.regional && !canPlay(s.next,h.n,hunts.length))return;
  if(h.legacyRequired||legacy){
    if(expansion||!legacy||legacy.hunt!==h||!campaignLegacy()?.owns(legacy)||!legacySurveyField(h,legacy)){legacy?.abandon();return;}
  }
  if(h.expansionField||expansion){
    if(!expansion||expansion.hunt!==h||!campaignExpansion()?.owns(expansion)||(!expansionSurveyField(h,fieldLaunch)&&!expansionHuntField(h,fieldLaunch)&&!expansionFreeField(h,fieldLaunch))){
      expansion?.abandon();return;
    }
  }else if(!order.includes(h.c))return;
  if(!archeryAllowed(h.free||h.regional?h.gun:s.gun,h.c,!!h.free,!!(h.regional||h.ghost||h.trial||h.hide||h.survey))){expansion?.abandon();alert("Archery is currently available in Ohio Free Hunt only. Choose a firearm for this mission.");return;}
  activeExpansion=expansion;activeLegacy=legacy;
  if(!expansion)rememberRegion(h.c);
  document.body.className = "playing";
  main.innerHTML = `<div id="field" data-sight="${sightStyle(s)}"><div class="lens"></div><div class="hud"><button id="pause" aria-label="Pause"></button><div><small>${expansion||legacy?"Regional campaign":h.trial ? "Loaner trial" : h.regional ? "Regional campaign" : h.free ? "Free Hunt" : h.boss ? h.title : "Target"}</small><h3>${expansion||legacy?h.title:h.regional?h.title:h.free ? chapters[h.c] : h.animal.name}${h.minimum ? " ≥ "+h.minimum : ""}</h3></div><strong id="clock"></strong><small id="distance"></small></div>
 ${h.ohio?'<button id="lessPower" aria-label="Reduce magnification" hidden>−</button>':""}
 ${h.ohio||h.free?'<button id="power" aria-label="Change binocular magnification" hidden></button>':""}
 <button id="breathHold" hidden aria-pressed="false" aria-label="Hold for in-game stability" title="Hold to steady · H">${icon("breath")}<span id="breathCharge">100%</span></button>
 <div id="scopeZoom" hidden><output id="scopeMin"></output><input id="scopeSlider" type="range" min="0" max="0" step="1" value="0" aria-label="Scope magnification"><output id="scopeMax"></output><output id="scopeValue" aria-hidden="true"></output></div>
 ${h.ohio||expansion?'<output id="rangeRead" hidden></output>':""}${h.ohio?`<button id="farmButton" title="Property map" aria-label="Property map">${icon("map")}</button><div id="farmMap" hidden></div>`:""}
 <button hidden id="lure"></button><button hidden id="collect">Collect</button>${expansion&&!expansion.launch?.contract?.survey?'<button hidden id="recoverAnimal" aria-label="Recover identified animal">Recover</button>':""}<button id="binoculars" aria-label="Binoculars" aria-pressed="false" title="Binoculars">${icon("optics")}<span id="glassBadge">8×</span></button><div id="inspection"></div><button id="receipt" hidden></button><div class="weapon">${icon("Armory")}${rifles[h.free||h.regional?h.gun:s.gun]}</div><div id="reticle"></div><div id="notice"></div><div id="bearing"></div>
 <div id="stick"><i></i></div>${expansion?'<div id="fieldShift" hidden aria-label="Reposition in cover"><button data-shift="-1" aria-label="Move left">‹</button><button data-shift="1" aria-label="Move right">›</button></div>':""}<button id="scope" aria-label="Scope" aria-pressed="false" title="Scope">${icon("scope")}<span id="scopeBadge">4×</span></button><button id="fire" aria-label="Fire">${icon("aim")}</button><button id="reload" aria-label="Reload">${icon("reload")}<span id="ammo"></span></button>
 <div id="pausePanel" class="modal" hidden><h2>Paused</h2>${slider()}<label>Scope sight picture <select data-sight-style>${sightOptions(s)}</select></label><button id="review" hidden>Review harvest</button><button id="resume" class="gold">Resume</button><button id="quit">Leave hunt</button></div>
 <div class="rotate">Rotate your phone to landscape ${btn("Back", "leave")}</div></div>`;
  try {
    document.documentElement
      .requestFullscreen?.()
      .then(() => screen.orientation?.lock?.("landscape"))
      .catch(() => {});
  } catch {}
  try {
    if(h.ohio){
      const host=document.querySelector("#field");
      host.querySelector("#notice").textContent="Loading Big Buck Farm…";
      const {prepare}=await import("./buck/model.js");
      const {loadOhio}=await import("./assets.js");
      [h.build,h.scenery,h.plate]=await Promise.all([h.hide?null:prepare(false),loadOhio(),h.hide||h.survey&&h.entry.rig?stakeoutArt(h):null]);
      if(!host.isConnected){legacy?.abandon();activeLegacy=null;return;}
    }else if(expansion||regions[h.c].some(supported)){
      const host=document.querySelector("#field");
      host.querySelector("#notice").textContent="Loading wildlife…";
      const cast=expansion?h.species:h.free?regions[h.c]:[...new Set([h.animal,...bystanders(h)])];
      const scenery=expansion||h.regional&&h.c===6;
      const [build,props]=await Promise.all([fieldBuilder(cast,{strict:!!expansion}),scenery?
        import("./assets.js").then(({loadScenery,loadExpansionScenery})=>expansion?loadExpansionScenery():loadScenery(["timber.glb","fern.glb","stone.glb"])):
        undefined]);
      h.build=build;
      h.scenery=props;
      if(expansion){
        // Preload the exact saved body revision for a persistent regional
        // wound. Never re-render historical contact against a replacement.
        h.woundBuilders=new Map();
        const bySpecies=s.freeHunt.wildlife?.regions?.[h.c]??{};
        for(const spec of cast)for(const record of bySpecies[spec.name]??[]){
          const wound=record.regionalWound;
          if(wound?.site!==h.expansionField.site||wound.bodyVersion===currentBodyVersion(spec))continue;
          if(expansion.kind!=="free"&&(wound.originJob!==fieldLaunch?.contract?.id||wound.gun!==h.gun))continue;
          h.woundBuilders.set(record.seed,{version:wound.bodyVersion,build:await savedBuilder(spec,wound.bodyVersion,false)});
        }
      }
      if(!host.isConnected){expansion?.abandon();activeExpansion=null;return;}
      if(expansion&&h.expansionArtifacts?.length){h.expansionEvidenceTextures=await loadExpansionEvidence(h.expansionArtifacts);
        if(!host.isConnected){for(const texture of h.expansionEvidenceTextures.values())texture.dispose();expansion.abandon();activeExpansion=null;return;}}
    }
    if(legacy&&!deployVerified(s.freeHunt,h,()=>save())){legacy.abandon();activeLegacy=null;toast="Assignment setup could not be saved";return render(13);}
    play(document.querySelector("#field"), h, s, (error, kills) => {
      if(legacy){const complete=!error&&legacy.settle();if(!complete)legacy.abandon();activeLegacy=null;toast=complete?"Regional assignment complete":error||"Assignment could not be saved";return render(13);}
      if(expansion){const free=expansion.kind==="free",completed=(free||!error)&&expansion.settle();if(!completed)expansion.abandon();activeExpansion=null;toast=free?"Free Hunt ended":completed?"Regional assignment complete":error||"Assignment could not be saved";return render(15);}
      if(h.trial)return finishTrial(h,error,kills[0]);
      if(h.regional){
        selected=h.slot;
        if(h.survey&&h.found){
          if(hasEvidence(h.entry)){render(11);readClue(h.entry);return}
          if(investigate(s.freeHunt,h.c))save();
          return render(11);
        }
        const before=s.freeHunt.xp;
        const won=!error&&collectCase(s.freeHunt,h,kills[0]);
        const saved=won&&save();
        if(won){
          sound("win");toast="Trophy secured · +1 TC";
        }else if(error && error!=="Hunt abandoned"){
          render(11);
          const note=document.createElement("p");
          const advice=h.hide?["One call, then let him come to you.","We still know his crossing. Wait for him to stop.","She’ll double back. Keep the glass up.","You know that bucket works. Wait for him to turn."][h.slot]:
            h.survey?"We’ve still got daylight. Take another look.":"We know the trail now. I’ll stay back this time.";
          note.textContent=guides[h.entry.guide][0]+" · "+advice;
          main.querySelector(".caseNotes p").replaceWith(note);
          note.prepend(error+" — ");
          return;
        }
        render(11);
        if(saved){
          const art=revealPlaque(main,h.slot);
          const complete=progress(s.freeHunt,h.c).complete;
          celebrate(rankAdvance(before,s.freeHunt.xp),{title:complete?"Region complete":"Trophy secured",name:cases(h.c)[h.slot].name,art,subtitle:complete?"All five regional trophies collected":"+"+won.reward+" CR · +"+won.xp+" XP · +1 TC"});
        }
        return;
      }
      if(h.ghost){
        const ghost=!error&&h.collected&&ghostReport(s.freeHunt);
        if(h.fromBoard){
          selected=4;
          if(error && error!=="Hunt abandoned")toast=error+" · Retry free";
          render(11);
        }else{
          if(error && error!=="Hunt abandoned")toast=error+" · Retry free";
          render(10);
        }
        if(ghost&&savedCelebrations.has(ghost)){
          const complete=progress(s.freeHunt,ohio).complete,art=h.fromBoard?revealPlaque(main,4):null;
          celebrate(freshReceipt(ghost)?savedCelebrations.get(ghost):null,{title:complete?"Region complete":"Legend secured",name:"White Ghost",art,subtitle:complete?"All five Ohio trophies collected · Frost Birch unlocked":"Frost Birch unlocked"});
        }
        return;
      }
      if (h.free) return render(9);
      if (error === "Hunt abandoned") return render();
      let earned = badges(s).filter((a) => a[1]).length;
      const previous=records(catalogue(s)).best.get("Best score")?.value??0;
      const beforeXP=s.xp;
      let result = !error && settle(s, h, kills),saved=false;
      if (result) {
        for(const r of result.reports) r.gun=s.gun;
        saved=save();
        sound("win");
      }
      document.body.className = "result";
      main.innerHTML = `<article class="summary"><small>${chapters[h.c]} / ${h.title}</small><h2>${error || "Hunt complete"}</h2>
 ${result ? `<h3>+${result.credits} CR &nbsp; +${result.xp} XP</h3>${badges(s).filter((a) => a[1]).length > earned ? "<p>★ Achievement unlocked</p>" : ""}${result.reports.some(r=>r.genes?.score>previous)?"<p>★ New best score</p>":""}${rifles.map((name,i)=>beforeXP<rifleXP[i]&&rifleXP[i]<=s.xp?`<p>★ ${name} unlocked in Armory</p>`:"").join("")}
 ${result.reports.map(r=>report(r,"c"+s.reports.indexOf(r))).join("")}` : btn("Retry", "hunt" + h.n, "gold")}
 ${result&&h.boss?btn("View classic trophy","classic"+h.c):""}
 ${btn("Return to camp", "page8", result ? "gold" : "")}</article>`;
      if(result){
        const best=result.reports.reduce((a,b)=>a.genes.score>=b.genes.score?a:b);
        const entry=catalogue(s).find(e=>e.r===best);
        openTrophy(entry,save,best.bodyVersion?h.build:null,{xp:result.xp,total:result.credits,count:result.reports.length,record:best.genes.score>previous,fresh:saved,rank:saved?rankAdvance(beforeXP,s.xp):null});
      }
    }, report=>{
      const ok=save(report);
      if(ok&&report&&s.freeHunt.harvests.includes(report)&&!savedCelebrations.has(report)){
        savedCelebrations.set(report,rankAdvance(s.freeHunt.xp-report.xp,s.freeHunt.xp));
      }
      return ok;
    }, (r,record)=>{
      const fresh=savedCelebrations.has(r)&&freshReceipt(r);
      return openTrophy({r,g:r.genes,spec:allSpecies[r.id],mode:"Free Hunt",score:r.genes.score},save,h.build,{record,fresh,rank:fresh?savedCelebrations.get(r):null});
    },fieldLaunch??null,legacy);
  } catch (err) {
    expansion?.abandon();activeExpansion=null;legacy?.abandon();activeLegacy=null;
    for(const texture of h?.expansionEvidenceTextures?.values()??[])texture.dispose();
    stop();
    render(legacy?13:expansion?15:8);
    alert("Could not start WebGL. " + err.message);
  }
}
main.oninput = (e) => {
  if(protectedSave)return;
  if (e.target.type === "range") {
    s.sensitivity = +e.target.value;
    save();
  }
};
main.onchange = async (e) => {
  if(e.target.type==="file"){
    if(!e.target.files[0])return;
    try{
      const raw=await e.target.files[0].text();restore(raw);
      if(confirm("Replace local progress with this save?")){
        const next=installLocalProfile(profileStorage,raw,restore);
        profile=next;s=next.state;protectedSave=false;saveFailure="";render();
      }
    }catch{alert("Save could not be imported or stored. Keep your original backup and try again.");}
    return;
  }
  if(protectedSave)return;
  if(e.target.matches("[data-sight-style]")){
    if(setSightStyle(s,e.target.value)){
      const field=main.querySelector("#field");if(field)field.dataset.sight=sightStyle(s);
      save();
    }
    return;
  }
  if(tab===15&&["expansionFreeSite","expansionSurveyWeapon"].includes(e.target.id)){
    expansionSelection={...expansionSelection,kit:[...main.querySelectorAll(".expansionKit")].map(el=>el.value).filter(Boolean)};
    if(e.target.id==="expansionFreeSite")expansionSelection.site=Number(e.target.value);
    else expansionSelection.gun=Number(e.target.value);
    return render(15);
  }
  if(e.target.id==="atlasMission"&&tab===12){
    atlasMission=e.target.value;
    atlasGear=undefined;
    return updateAtlasBrief("select");
  }
  if(e.target.matches('.kit[aria-label="scope"]') && tab===9 && region===ohio){
    const gun=Number(main.querySelector("#weapon").value);
    if(selectOwnedScope(s.freeHunt,gun,e.target.value))save();
    else e.target.value=selectedScope(s.freeHunt,gun);
    refreshLoadoutBrief();return;
  }
  if(e.target.matches(".kit")&&tab===9){refreshLoadoutBrief();return;}
  if(e.target.id==="weapon"){
    const scope=main.querySelector('.kit[aria-label="scope"]');
    if(scope){
      const gun=Number(e.target.value);
      for(const option of scope.options)option.disabled=!scopeFits(gun,option.value);
      scope.value=selectedScope(s.freeHunt,gun);
    }
    const choice=main.querySelector("#loadChoice");
    if(choice)choice.hidden=Number(e.target.value)!==marsh;
    const ammoChoice=main.querySelector("#ammoProfileChoice");if(ammoChoice)ammoChoice.innerHTML=ammoSelector(s.freeHunt,Number(e.target.value));
    refreshLoadoutBrief();return;
  }
  if(e.target.matches("[data-ammo-profile]")){
    if(freeMode&&selectAmmoProfile(s.freeHunt,Number(e.target.dataset.ammoProfile),e.target.value))save();
    return;
  }
  if(e.target.id==="shell" && freeMode && s.freeHunt.gear[marsh] && validShell(e.target.value)){
    s.freeHunt.shell=e.target.value;
    save();
    if(tab===2)render(2);
    return;
  }
  if(e.target.id==="boardRegion"){
    const requested=Number(e.target.value);if(!order.includes(requested)){e.target.value=String(boardId);return;}
    boardId=requested;selected=undefined;
    return render(11);
  }
  if(e.target.matches("[data-display-slot]")&&tab===3){if(moveDisplay(s,catalogue(s),Number(e.target.dataset.displaySlot),e.target.value||null)){save();render(3);}return;}
  if(e.target.dataset.filter){
    filters[e.target.dataset.filter]=e.target.value;
    limit=24;
    return render(3);
  }
  if (e.target.id==="region") {const requested=Number(e.target.value);if(!order.includes(requested)){e.target.value=String(region);return;}region=requested;return render(9);}
  if (e.target.id==="category") {category=e.target.value; return render(6);}

};
function playRegionalCase(c){
  const wallet=s.freeHunt,p=progress(wallet,c);
  if(p.complete)return;
  boardId=c;
  selected=undefined;
  freeMode=true;
  if(!p.stage)return dialogue(p.entry,"intro",()=>{
    beginCase(wallet,c);save();return start(assignment(s,c));
  });
  if(p.stage===2){
    render(11);
    if(hasEvidence(p.entry))return readClue(p.entry);
    if(investigate(wallet,c))save();
    return render(11);
  }
  if(c===ohio&&p.index===4&&p.stage===3&&!ready(wallet))return render(11);
  return start(assignment(s,c));
}
function updateAtlasBrief(focus){
  const map=main.querySelector(".regionalAtlas");
  const display=regionalHub(s,atlasRegion,atlasActivity,atlasMission,atlasGear);
  const fragment=document.createRange().createContextualFragment(display);
  const replacement=fragment.querySelector(".atlasBrief");
  map.querySelector(".atlasBrief").replaceWith(replacement);
  hydrateAtlasAnimals(replacement);
  main.querySelector(".atlasWallet").innerHTML=atlasWallet();
  if(focus==="select")replacement.querySelector("select")?.focus({preventScroll:true});
  if(focus==="gear")replacement.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
main.onclick = async (e) => handleAction(e.target.closest("button")?.dataset.action,e);
async function handleAction(a,e) {
  if (!a) return;
  if(a==="checkRelease")return checkRelease(prepareRelease);
  if(a==="export")return downloadProfile();
  if(protectedSave)return;
  if(a==="verifySave"){if(prepareRelease())alert("Save validated and verified in this browser.");return;}
  enable();
  let n = Number(a.match(/\d+/)?.[0]);
  if(a.startsWith("atlasRequiredLegacy")){
    // No required campaign button is rendered until its actual site and
    // region review is approved. Forged routes cannot bypass the controller.
    if(a!=="atlasRequiredLegacyStart"||tab!==13||!main.querySelector("[data-required-legacy-reviewed]"))return;
    const controller=campaignLegacy(),step=controller?.next(),gun=Number(main.querySelector("#legacyRequiredWeapon")?.value);
    if(step?.kind!=="contract"||!Number.isSafeInteger(gun))return;
    const kit=[...main.querySelectorAll(".legacyRequiredKit")].map(el=>el.value).filter(Boolean);
    const handle=controller.openSurvey(step.region,step.id,gun,kit);
    return handle?start(handle.hunt,null,handle):undefined;
  }
  if(a.startsWith("legacy")&&(tab===3||tab===4)){
    const entries=catalogue(s),goals=legacyGoals(entries);let changed=false;
    if(a==="legacyWalk"&&tab===3){try{return lodgeScene(s,entries,entry=>handleAction("inspect"+entry.key,{target:main.querySelector("button")}))}catch(error){console.warn(error);alert("3D lodge unavailable on this device. Your display assignments are saved.");return;}}
    if(a.startsWith("legacyClaim:"))changed=claimLegacy(s,goals,a.slice(12));
    else if(a==="legacyExpand"&&tab===3)changed=expandLodge(s);
    else if(a==="legacyPin"&&tab===3)changed=toggleHall(s,entries,main.querySelector("[data-hall-choice]")?.value);
    else if(a.startsWith("legacyTitle:")&&tab===4)changed=selectTitle(s,goals,a.slice(12));
    else if(a==="legacyPermit"&&tab===4)changed=earnPermit(s,goals);
    if(changed){save();return render(tab);}return;
  }
  if(a.startsWith("finishPreview:")&&tab===2&&freeMode&&activeCategory()==="finish"){
    const id=a.slice("finishPreview:".length),view=finishView();
    if(view?.cards.some(c=>c.id===id)&&id!==view.selected){
      attachmentSelections.set(attachmentKey(g,"finish"),id);
      return render(2);
    }
    return;
  }
  if(a.startsWith("customFinish:")&&tab===2&&freeMode&&activeCategory()==="finish"){
    const id=a.slice("customFinish:".length),view=finishView();
    if(view?.selected===id&&selectFinish(account(),g,id)){save();return render(2);}return;
  }
  if(a.startsWith("partPreview:")||a.startsWith("partCommit:")){
    if(tab!==2||!freeMode||!isPartCategory(activeCategory()))return;
    const category=activeCategory(),view=partView(account(),g,category,attachmentSelection(category));
    if(!view)return;
    if(a.startsWith("partPreview:")){
      const id=a.slice("partPreview:".length);
      if(view.cards.some(c=>c.id===id)){attachmentSelections.set(attachmentKey(g,category),id);refreshAttachmentPanel();}
    }else{
      const [,action,id]=a.split(":");
      if(view.candidate.id===id&&commitAttachment(account(),g,partSlot(category),id,action)){
        save();toast=view.candidate.label+(action==="buy"?" · Purchased":" · Equipped");render(2);
      }
    }
    return;
  }
  if(a.startsWith("armoryCategory:")||a.startsWith("opticPreview:")||a==="opticCommit"||
     a.startsWith("upgradePreview:")||a.startsWith("upgradeCommit:")){
    if(tab!==2||!freeMode)return;
    const category=activeCategory();
    if(!category)return;
    if(a.startsWith("armoryCategory:")){
      const selected=a.slice("armoryCategory:".length);
      if(selected!==category&&categories().some(c=>c.id===selected)){
        armoryCategory.set(g,selected);
        if(selected==="finish"||category==="finish")return render(2);
        refreshAttachmentPanel(category);
      }
      return;
    }
    if(category==="scope"){
      const view=opticView();
      if(!view)return;
      if(a.startsWith("opticPreview:")){
        const id=a.slice("opticPreview:".length);
        if(view.cards.some(card=>card.id===id)){
          attachmentSelections.set(attachmentKey(g,category),id);
          refreshAttachmentPanel();
        }
      }else if(a==="opticCommit"&&commitScopeSelection(account(),g,view.selected)){
        const saved=save();sound("win");toast=view.candidate.name+" · Mounted";
        render(2);if(saved)flashUpgrade(main);return;
      }
      return;
    }
    const view=upgradeView();
    if(!view)return;
    if(a.startsWith("upgradePreview:")&&view.cards.some(card=>card.tier===n&&card.action!=="installed")){
      attachmentSelections.set(attachmentKey(g,category),n);
      refreshAttachmentPanel();
    }else if(a.startsWith("upgradeCommit:")&&n===view.selected&&commitUpgradeSelection(account(),g,category,n)){
      const saved=save();sound("win");toast=view.label+" · Level "+n;
      render(2);if(saved)flashUpgrade(main);return;
    }
    return;
  }

  if(a==="atlasContinue" || a==="page12"){
    return lastRegion===atlasRegion&&atlasActivity!==undefined?render(12):openAtlas(lastRegion);
  }
  if(a.startsWith("atlasExpansionRegion")){
    if(tab!==13||!expansionAtlasRows(campaignExpansion()).some(row=>row.slot===n))return;
    expansionSlot=n;expansionSelection={site:0,gun:s.freeHunt.gun};toast="";return render(15);
  }
  if(a==="atlasExpansionFree"){
    if(tab!==15)return;
    const controller=campaignExpansion(),site=Number(main.querySelector("#expansionFreeSite")?.value),gun=Number(main.querySelector("#expansionSurveyWeapon")?.value);
    if(!Number.isSafeInteger(site)||!Number.isSafeInteger(gun))return;
    const kit=[...main.querySelectorAll(".expansionKit")].map(el=>el.value).filter(Boolean);
    const handle=controller.openFree(expansionSlot,site,gun,kit);
    return handle?start(handle.hunt,handle):undefined;
  }
  if(a==="atlasExpansionStart"){
    if(tab!==15)return;
    const controller=campaignExpansion(),mission=controller.status(expansionSlot)?.mission;
    if(!mission||!["contract","trophy"].includes(mission.kind))return;
    const gun=Number(main.querySelector("#expansionSurveyWeapon")?.value);
    if(!Number.isSafeInteger(gun)||!s.freeHunt.gear[gun])return;
    const kit=[...main.querySelectorAll(".expansionKit")].map(el=>el.value).filter(Boolean);
    const handle=mission.kind==="trophy"?controller.openTrophy(expansionSlot,mission.id,gun,kit):controller.openContract(expansionSlot,mission.id,gun,kit);
    return handle?start(handle.hunt,handle):undefined;
  }
  if(a.startsWith("atlasRegion"))return openAtlas(n);
  if(a==="atlasPrev"||a==="atlasNext"){
    const offset=a==="atlasPrev"?-1:1;
    return openAtlas(order[(order.indexOf(atlasRegion)+offset+order.length)%order.length]);
  }
  if(a==="campArsenal"){
    freeMode=true;
    g=s.freeHunt.gun;
    return render(2);
  }
  if([2,6,7].includes(tab)&&(a==="walletCampaign"||a==="walletField")){
    freeMode=a==="walletField";
    g=account().gun;
    return render(tab);
  }
  if(a==="campShop"){
    freeMode=true;
    category="essentials";
    return render(6);
  }
  if(a==="atlasGhost"&&tab===14)return start(pursuit(s));
  if(a==="atlasGhostReport"&&tab===14)return handleAction("inspectf"+s.freeHunt.harvests.indexOf(ghostReport(s.freeHunt)),e);
  if(tab===12){
    if(a.startsWith("atlasActivity")){
      atlasActivity=n;
      atlasMission=atlasGear=undefined;
      main.querySelectorAll(".atlasPin").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.action===a)));
      return updateAtlasBrief();
    }
    if(a==="atlasGo"){
      const mission=selectedMission(s,atlasRegion,atlasActivity,atlasMission);
      if(mission.gate&&!mission.cta)return;
      if(mission.route==="atlasCase")return playRegionalCase(atlasRegion);
      return handleAction(mission.route,e);
    }
    if(a.startsWith("atlasTrial")){
      const entry=trials.find(t=>t.gun===n&&specialists[n].region===atlasRegion);
      if(entry)return dialogue(entry,"intro",()=>start(trialHunt(entry,regions)));
      return;
    }
    if(a.startsWith("atlasContract"))return handleAction("specialist"+n,e);
    if(a==="atlasGearShop"||a.startsWith("atlasGearCompare")){
      const mission=selectedMission(s,atlasRegion,atlasActivity,atlasMission);
      freeMode=mission.mode==="field";
      if(atlasGear==="scope"||atlasGear==="optics"){
        category=atlasGear==="scope"?"scope":"essentials";
        return render(6);
      }
      g=a.startsWith("atlasGearCompare")?n:mission.loan?mission.gun:account().gun;
      return render(2);
    }
    if(a.startsWith("atlasGear")){
      const item=a.slice("atlasGear".length);
      atlasGear=atlasGear===item?undefined:item;
      return updateAtlasBrief("gear");
    }
  }
  if(a.startsWith("classic")){
    if(!order.includes(n))return;
    boardId=n;selected="classic";return render(11);
  }
  if(a.startsWith("board")){
    if(!order.includes(n))return;
    boardId=n;selected=undefined;
    return render(11);
  }
  if(tab===11){
    const wallet=s.freeHunt,p=progress(wallet,boardId);
    if(a.startsWith("plaque")){
      selected=n;return render(11);
    }
    if(a==="casePermit"&&lastPage(wallet)){
      if(license(s,allSpecies)){save();sound("win");toast="Permanent permit earned"}
      return render(11);
    }
    if(a==="caseInspect"){
      const slot=selected??4;
      const r=file(wallet,boardId).trophies[slot],entry=cases(boardId)[slot];
      if(r.rig){
        const b=e.target.closest("button");
        b.disabled=true;
        try{
          const asset=await loadCanid();
          if(!b.isConnected)return;
          return openTrophy({r,spec:{name:entry.animal},boss:true,g:{seed:r.rig},
            caseName:entry.name,profile:entry,mode:"Ohio"},save,scene=>{
              const actor=canid(asset,r.rig);
              actor.root.rotation.y=-Math.PI/2;
              scene.add(actor.root);
              return actor;
            });
        }catch{
          alert("Connect to load the 3D model. Your trophy is saved.");
        }finally{b.disabled=false}
        return;
      }
      const spec=allSpecies.find(s=>s.name===entry.animal);
      let build;
      if(r.bodyVersion){
        const b=e.target.closest("button");
        b.disabled=true;
        try{build=await savedBuilder(spec,r.bodyVersion,innerHeight>=600&&innerWidth>=850)}
        catch{alert("Connect to load the saved wildlife model.");return}
        finally{b.disabled=false}
        if(!b.isConnected)return;
      }
      return openTrophy({r,g:r.genes,spec,boss:true,score:r.genes.score,mode:entry.name,caseName:entry.name},save,build);
    }
    if(a==="caseTalk")return dialogue(p.entry,"intro",()=>{});
    if(a==="casePlay")return playRegionalCase(boardId);
  }
  if(a.startsWith("group") && tab===10){
    const top=main.querySelector("section").scrollTop;
    filterSeries=n;render(10);
    main.querySelector("section").scrollTop=top;
    return;
  }
  if(a.startsWith("trial")&&freeMode&&(tab===10||tab===2)){
    const entry=trials.find(e=>e.gun===n);
    if(entry)return dialogue(entry,"intro",()=>start(trialHunt(entry,regions)));
    return;
  }
  if(a.startsWith("specialist") && freeMode && (tab===10||tab===2||tab===12) && specialists[n]?.contract){
    g=n;
    if(!s.freeHunt.gear[n])return render(2);
    region=specialists[n].region;
    render(9);
    const weapon=main.querySelector("#weapon");
    weapon.value=String(n);
    weapon.dispatchEvent(new Event("change",{bubbles:true}));
    const leads=remainingTargets(s.freeHunt,allSpecies,n);
    if(leads.length){
      const brief=document.createElement("p");
      brief.id="fieldLead";
      brief.textContent=specialists[n].contract+" · Fresh sign of "+leads.join(" and ")+". "+specialists[n].goal;
      weapon.closest(".choices").after(brief);
      weapon.onchange=()=>brief.remove();
    }
    return;
  }
  if(a==="previewLever" && tab===10){
    g=repeater;
    return render(2);
  }
  if(a==="redeemLever" && freeMode && tab===2 && g===repeater){
    if(redeemRepeater(s,allSpecies)){
      save();sound("win");toast="Timber Repeater equipped";
    }
    return render(2);
  }
  if(a==="license" && tab===10){
    if(license(s,allSpecies)){
      save();sound("win");toast="White Ghost · Permanent permit";
    }
    return render(10);
  }
  if(a==="pursuit" && tab===10)return start(pursuit(s));
  if(a.startsWith("scout") && tab===10){
    region=ohio;
    const w=habitat(s.freeHunt,ohio,localSpecies(ohio),undefined,true,true);
    w.farm.site=n;
    return render(9);
  }
  if(a.startsWith("visit")){
    if(![10,11].includes(tab)||!order.includes(n))return;
    region=n;
    return render(9);
  }
  if(a==="finish" && freeMode && tab===2 && ghostReport(s.freeHunt)){
    const field=s.freeHunt.field;
    field.frost=!field.frost;
    save();
    return render(2);
  }
  if(a.startsWith("region")){
    if(!order.includes(n))return;
    region=n;
    return render(9);
  }
  if(a==="farm"){region=ohio;return render(9)}
  if(a==="more"){limit+=24;return render(3)}
  if(a.startsWith("inspect")){
    const entry=catalogue(s).find(e=>e.key===a.slice(7));
    let build;
    if(entry&&!entry.r.side&&(entry.r.c===ohio||entry.r.bodyVersion)){
      e.target.closest("button").disabled=true;
      try{
        build=await savedBuilder(entry.spec,entry.r.bodyVersion??"buck-1",innerHeight>=600&&innerWidth>=850);
      }catch(err){alert("Could not load the saved model. "+err.message);return}
      finally{e.target.closest("button").disabled=false}
      if(!e.target.isConnected)return;
    }
    if(entry?.g)openTrophy(entry,()=>{
      save();
      if(!document.body.classList.contains("result"))render(tab);
    },build);
    return;
  }
  if (a === "leave")
    return document
      .querySelector("#quit")
      .click();
  if (a.startsWith("page")) {
    if(!Number.isInteger(n)||n<0||n>14)return;
    g = n===10?s.freeHunt.gun:account().gun;
    return render(n);
  }
  if (a==="deploy" && tab===9) {
    const ids=Array.from(main.querySelectorAll(".kit"),el=>el.value).filter(Boolean);
    const h=plan(s,region===ohio?"ohio":region===6?"reserve":region,ids,Number(main.querySelector("#weapon").value));
    if(h && main.querySelector("#fieldLead"))h.leads=remainingTargets(s.freeHunt,allSpecies,h.gun);
    return start(h);
  }
  if (a.startsWith("hunt")) {freeMode=false;return start(hunts[n]);}
  if (a.startsWith("supply")) {
    const top=main.querySelector("section").scrollTop;
    if (purchase(account(), supplies[n])) {
      save();
      toast = supplies[n].name + " · " + account().stock[supplies[n].id] + " owned";
      sound("win");
    }
    render(6);
    main.querySelector("section").scrollTop=top;
    return;
  }
  if (a === "mute") {
    localStorage.mute = localStorage.mute === "1" ? "0" : "1";
    return render(5);
  }
  if (a === "next" || a === "prev") g = (g + (a === "next" ? 1 : armorySize()-1)) % armorySize();
  else if (buy(account(), g, a === "buy" ? undefined : n)) {
    const upgraded=stats(account(),g);
    toast = a === "buy" ? rifles[g] + " equipped" :
      ["Power · "+upgraded.power,"Accuracy · "+upgraded.accuracy,"Capacity · "+upgraded.mag,"Suppressor fitted"][n];
    sound("win");
    save();
  }
  render(2);
};
render();
startUpdates();
