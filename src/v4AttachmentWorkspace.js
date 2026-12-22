import {attachmentWorkspace,attachmentCategories,gameHandling} from "./v4AttachmentInventory.js";
import {rifles} from "./game.js";

// A staged workshop panel using the same accessible carousel as the existing
// armory. All numbers are abstract fictional gameplay points.
const labels=Object.freeze({stock:"Stock",grip:"Grip",string:"String",arrow:"Arrows",bolt:"Bolts"});
const stats=Object.freeze({focus:"Focus",agility:"Agility",comfort:"Comfort"});
const esc=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const signed=n=>n>0?"+"+n:String(n);
export function partCompatibility(card){return Array.isArray(card?.models)?card.models.map(id=>rifles[id]).filter(Boolean).join(" · "):"Factory configuration";}
export const isPartCategory=id=>typeof id==="string"&&id.startsWith("part:");
export const partSlot=id=>isPartCategory(id)?id.slice(5):null;
export function partCategories(a,g){return attachmentCategories(a,g).map(slot=>({id:"part:"+slot,label:labels[slot]??slot}));}
export function partView(a,g,category,selection){return attachmentWorkspace(a,g,partSlot(category),selection);}
export function partDifferences(view){
 if(!view)return [];
 return Object.entries(stats).map(([id,label])=>{
  const current=view.totals[id],candidate=view.projected[id];
  return {id,label,current,candidate,difference:candidate-current};
 });
}
export function handlingComparison(view){
 if(!view)return [];
 const current=gameHandling(view.totals),candidate=gameHandling(view.projected);
 return [["drift","Camera drift"],["pan","Camera response"],["recovery","Reload animation"]].map(([id,label])=>({
  id,label,current:Math.round(current[id]*100),candidate:Math.round(candidate[id]*100)
 }));
}
export function handlingDirection(id){return id==="pan"?"Higher means quicker camera response":"Lower means less camera drift or shorter reload animation";}
export function renderPartWorkspace(view){
 if(!view)return "";
 const {candidate,current,slot}=view,enabled=["buy","equip"].includes(candidate.action);
 const actionLabels={buy:"Purchase · "+candidate.price+" CR",equip:"Equip",equipped:"Equipped",locked:candidate.xp+" XP required",unaffordable:"Not enough credits"};
 return `<div class="opticWorkspace partWorkspace" aria-label="${esc(labels[slot]??slot)} customization">
 <div class="opticHeading"><div><small>WEAPON WORKSHOP</small><h3>${esc(labels[slot]??slot)}</h3></div>
 <div class="opticCompare"><small>Equipped → Preview</small><b>${esc(current.label)} → ${esc(candidate.label)}</b></div>
 <button data-action="partCommit:${candidate.action}:${esc(candidate.id)}" ${enabled?"":"disabled"}>${esc(actionLabels[candidate.action])}</button></div>
 <div class="opticCards" role="group" aria-label="Compatible attachments">${view.cards.map(card=>`<button class="opticCard" data-action="partPreview:${esc(card.id)}" aria-pressed="${card.id===candidate.id}"><small>${card.equipped?"EQUIPPED":card.owned?"OWNED":card.action==="locked"?card.xp+" XP":card.price+" CR"}</small><b>${esc(card.label)}</b><span>${Object.entries(card.delta).map(([key,n])=>esc(stats[key])+" "+signed(n)).join(" · ")||"Factory baseline"}</span></button>`).join("")}</div>
 <small aria-label="Compatible game models">${esc(partCompatibility(candidate))}</small>
 <div class="partCompare" aria-label="Complete loadout comparison">${partDifferences(view).map(({label,current,candidate,difference})=>`<span class="${difference>0?"partPositive":difference<0?"partNegative":""}">${label}: ${signed(current)} → ${signed(candidate)} (${signed(difference)})</span>`).join("")}</div>
 <div class="partHandling" aria-label="Game handling comparison">${handlingComparison(view).map(v=>`<span title="${esc(handlingDirection(v.id))}">${v.label}: ${v.current}% → ${v.candidate}%</span>`).join("")}</div>
 <small>${candidate.action==="buy"?`After purchase: ${view.remainingCredits.toLocaleString("en-US")} CR · `:""}Complete loadout · Purchase once, equip separately. 100% is factory handling. Lower drift/reload values and higher response values favor those game controls. Prototype part art.</small></div>`;
}
