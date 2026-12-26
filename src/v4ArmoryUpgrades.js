import {stats, cost, buy, rifles} from "./game.js";
import {marsh,fixedSpecialistSlot} from "./specialists.js";
import {archeryWeapon} from "./v4Archery.js";
import {scopeWorkspace, renderScopeWorkspace} from "./v4ArmoryOptics.js";

// Existing game upgrade slots only. No new hardware or save identifiers.
const slots=[
  {id:"power",label:"Power",stat:"power",max:3},
  {id:"accuracy",label:"Accuracy",stat:"accuracy",max:3},
  {id:"capacity",label:"Capacity",stat:"mag",max:3},
  {id:"quiet",label:"Suppressor",stat:"silent",max:1}
];
const slotFor=(gun,id)=>slots.find((slot,i)=>slot.id===id && !fixedSpecialistSlot(gun,i) && !(gun===marsh&&i===3) && !(archeryWeapon(gun)&&i>=2));
const owned=(wallet,gun)=>wallet && Array.isArray(wallet.harvests) && !("next" in wallet) &&
  Number.isSafeInteger(gun) && gun>=0 && gun<rifles.length && Array.isArray(wallet.gear?.[gun]) &&
  wallet.gear[gun].length===4 && slots.every((slot,i)=>Number.isSafeInteger(wallet.gear[gun][i]) &&
    wallet.gear[gun][i]>=0 && wallet.gear[gun][i]<=slot.max);
export function armoryCategories(wallet,gun){
  if(!owned(wallet,gun))return [];
  return [...(!archeryWeapon(gun)&&scopeWorkspace(wallet,gun)?[{id:"scope",label:"Scope"}]:[]),
    ...slots.filter(s=>slotFor(gun,s.id)).map(({id,label})=>({id,label}))];
}
const atLevel=(wallet,gun,index,level)=>{
  const gear=wallet.gear.slice();
  gear[gun]=gear[gun].slice();gear[gun][index]=level;
  return {...wallet,gear};
};

export function upgradeWorkspace(wallet,gun,category,selection){
  const slot=slotFor(gun,category);
  if(!slot||!owned(wallet,gun))return null;
  const index=slots.indexOf(slot), level=wallet.gear[gun][index], current=stats(wallet,gun);
  const selected=Number.isSafeInteger(selection)&&selection>=level&&selection<=slot.max?
    selection:Math.min(level+1,slot.max);
  const cards=Array.from({length:slot.max+1},(_,tier)=>{
    const price=tier>level?cost(atLevel(wallet,gun,index,tier-1),gun,index):0;
    const projected=stats(atLevel(wallet,gun,index,tier),gun);
    const action=tier<level?"installed":tier===level?"current":tier>level+1?"prerequisite":
      !Number.isFinite(price)?"locked":wallet.credits>=price?"buy":"unaffordable";
    const pathCost=tier>level?Array.from({length:tier-level},(_,i)=>cost(atLevel(wallet,gun,index,level+i),gun,index)).reduce((a,b)=>a+b,0):0;
    return {tier,price,pathCost,projected,action,value:projected[slot.stat]};
  });
  return {gun,category,label:slot.label,stat:slot.stat,index,level,selected,current,cards,credits:wallet.credits,
    candidate:cards[selected]};
}

// The caller must supply the level it actually reviewed. Reject a repeated
// click, stale quote or out-of-order level rather than buying the next one.
export function commitUpgradeSelection(wallet,gun,category,tier){
  const view=upgradeWorkspace(wallet,gun,category,tier);
  return !!view && view.selected===tier && view.candidate.action==="buy" &&
    tier===view.level+1 && buy(wallet,gun,view.index);
}
const esc=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const format=(stat,value)=>stat==="silent"?(value?"On":"Off"):String(value);
const labels={installed:"Installed",current:"Current",prerequisite:"Previous level required",locked:"Unavailable",buy:"Upgrade",unaffordable:"Not enough credits"};
export function renderUpgradeWorkspace(view){
  if(!view)return "";
  const {candidate,stat,label}=view;
  return `<div class="opticWorkspace" aria-label="${esc(label)} customization">
    <div class="opticHeading"><div><small>WEAPON UPGRADES</small><h3>${esc(label)}</h3></div>
    <div class="opticCompare"><small>Current → Preview</small><b>${esc(format(stat,view.current[stat]))} → ${esc(format(stat,candidate.value))}</b></div>
    <button data-action="upgradeCommit:${view.selected}" ${candidate.action==="buy"?"":"disabled"}>${esc(labels[candidate.action])}${candidate.action==="buy"?" · "+candidate.price+" CR":""}</button></div>
    <div class="opticCards" role="group" aria-label="Upgrade levels">${view.cards.map(card=>
      `<button class="opticCard" data-action="upgradePreview:${card.tier}" aria-pressed="${card.tier===view.selected}" ${card.action==="installed"?"disabled":""}>
      <small>${card.action==="installed"?"INSTALLED":card.action==="current"?"CURRENT":card.price+" CR · "+(card.action==="prerequisite"?"LATER":"NEXT")}</small>
      <b>${card.tier===0?"Standard":"Level "+card.tier}</b><span>${esc(format(stat,card.value))}</span></button>`).join("")}</div>
    <small>${candidate.action==="prerequisite"?"From current level: "+candidate.pathCost.toLocaleString("en-US")+" CR total · "+(candidate.tier-view.level)+" sequential upgrades. ":candidate.action==="unaffordable"?Math.max(0,candidate.price-view.credits).toLocaleString("en-US")+" CR short. ":""}Upgrades are permanent, purchased one level at a time. Preview is free.</small></div>`;
}
export function renderArmoryCategories(categories,selected){
  if(!categories.length)return "";
  return `<div class="armoryCategories" role="group" aria-label="Weapon customization categories">${categories.map(c=>
    `<button data-action="armoryCategory:${esc(c.id)}" aria-pressed="${c.id===selected}">${esc(c.label)}</button>`).join("")}</div>`;
}
export function renderAttachmentWorkspace(wallet,gun,category,selection){
  return category==="scope"?renderScopeWorkspace(scopeWorkspace(wallet,gun,selection)):
    renderUpgradeWorkspace(upgradeWorkspace(wallet,gun,category,selection));
}
