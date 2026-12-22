import {rifles,unlocked} from "./game.js";
import {archeryWeapon} from "./v4Archery.js";
import {repeater} from "./series.js";
import {specialists,marsh} from "./specialists.js";

// Presentation-only catalog navigation. Never purchases or equips a weapon.
export function browseWeapon(raw,free){
 if(typeof raw!=="string"||!/^[0-9]+$/.test(raw))return null;
 const id=Number(raw);
 return Number.isSafeInteger(id)&&String(id)===raw&&id>=0&&id<(free?rifles.length:repeater)?id:null;
}
export function browseGroups(wallet,free){
 const groups=new Map();
 for(let id=0;id<(free?rifles.length:repeater);id++){
  const group=archeryWeapon(id)?"Archery":id===repeater?"Collectible":id===marsh?"Shotguns":specialists[id]?.role==="Lever action"?"Lever action":specialists[id]?.role==="Double rifle"?"Double rifles":specialists[id]?.catalogGroup?specialists[id].catalogGroup:specialists[id]?"Specialists":"Rifles";
  const status=wallet?.gun===id?"Equipped":wallet?.gear?.[id]?"Owned":id===repeater?"Field credits":unlocked(wallet,id)?"Available":"Locked";
  if(!groups.has(group))groups.set(group,[]);
  groups.get(group).push({id,name:rifles[id],status});
 }
 return Array.from(groups,([label,items])=>({label,items}));
}
const escape=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export function renderBrowse(wallet,free,selected){
 return '<select id="armoryBrowse" aria-label="Browse weapon catalog">'+browseGroups(wallet,free).map(group=>
 '<optgroup label="'+escape(group.label)+'">'+group.items.map(item=>'<option value="'+item.id+'"'+(item.id===selected?' selected':'')+'>'+escape(item.name)+' · '+item.status+'</option>').join("")+'</optgroup>').join("")+'</select>';
}
