import {fieldSupplies, selectedScope, scopePowers, validMounts, scopeFits} from "./supplies.js";
import {canPurchase, purchase} from "./inventory.js";
import {marsh} from "./specialists.js";

// Armory preview is transient UI state; only an explicit action changes the save.
const scopes=fieldSupplies.filter(item=>item.slot==="scope");
const byId=id=>scopes.find(item=>item.id===id);
const eligible=(wallet,gun)=>wallet && Array.isArray(wallet.harvests) &&
  !("next" in wallet) && Number.isSafeInteger(gun) && gun>=0 &&
  Array.isArray(wallet.gear?.[gun]) && wallet.stock && validMounts(wallet);
const powers=(id,gun)=>scopePowers(byId(id),gun===marsh);

export function scopeWorkspace(wallet,gun,selection){
  if(!eligible(wallet,gun))return null;
  const mounted=selectedScope(wallet,gun);
  if(mounted!==""&&!byId(mounted))return null;
  const selected=scopeFits(gun,selection)&&(selection===""||byId(selection))?selection:mounted;
  const cards=[{id:"",name:"Standard sight",price:0,xp:0},...scopes.filter(item=>scopeFits(gun,item.id))].map(item=>{
    const owned=item.id===""||wallet.stock[item.id]===1;
    const equipped=item.id===mounted;
    const action=equipped?"equipped":owned?"equip":
      wallet.xp<item.xp?"locked":canPurchase(wallet,item)?"buy":"unaffordable";
    return {id:item.id,name:item.name,price:item.price,xp:item.xp,
      powers:powers(item.id,gun),owned,equipped,action};
  });
  return {gun,mounted,selected,cards,current:cards.find(card=>card.id===mounted),
    candidate:cards.find(card=>card.id===selected)};
}

// Preserve the effective sight of every other owned weapon, including legacy
// accounts that implicitly mount their highest owned scope. No reroll or auto-buy.
export function commitScopeSelection(wallet,gun,id){
  if(!scopeFits(gun,id)||(id!==""&&!byId(id)))return false;
  const view=scopeWorkspace(wallet,gun,id);
  if(!view||!["equip","buy"].includes(view.candidate.action))return false;
  const mounts={...wallet.mounts};
  if(view.candidate.action==="buy"){
    wallet.gear.forEach((gear,index)=>{
      if(gear && !Object.prototype.hasOwnProperty.call(mounts,index))
        mounts[index]=selectedScope(wallet,index);
    });
    if(!purchase(wallet,byId(id)))return false;
  }
  mounts[gun]=id;
  wallet.mounts=mounts;
  return true;
}
const esc=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;")
  .replaceAll(">","&gt;").replaceAll('"',"&quot;");
const zoom=card=>card.powers.map(n=>n+"×").join(" / ");
const labels={equipped:"Mounted",equip:"Mount",buy:"Buy & mount",locked:"XP required",
  unaffordable:"Not enough credits"};

export function renderScopeWorkspace(view){
  if(!view)return "";
  const {candidate,current}=view;
  const disabled=!["buy","equip"].includes(candidate.action);
  return `<div class="opticWorkspace" aria-label="Scope customization">
    <div class="opticHeading"><div><small>ATTACHMENTS · OHIO FREE HUNT</small><h3>Scope</h3></div>
    <div class="opticCompare"><small>Mounted → Preview</small><b>${esc(zoom(current))} → ${esc(zoom(candidate))}</b></div>
    <button data-action="opticCommit" ${disabled?"disabled":""}>${esc(labels[candidate.action])}${candidate.action==="buy"?" · "+candidate.price+" CR":""}</button></div>
    <div class="opticCards" role="group" aria-label="Available sights">${view.cards.map(card=>
      `<button class="opticCard" data-action="opticPreview:${esc(card.id)}" aria-pressed="${card.id===view.selected}">
      <small>${card.equipped?"MOUNTED":card.owned?"OWNED":card.action==="locked"?card.xp+" XP":card.price+" CR"}</small>
      <b>${esc(card.name)}</b><span>${esc(zoom(card))}</span></button>`).join("")}</div>
    <small>Preview does not spend credits. Only compatible optics are shown. Other owned optics stay in inventory. Higher magnification has a narrower view; choose for the hunt.</small></div>`;
}
