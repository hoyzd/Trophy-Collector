import {expansionTrophyBoard} from "./v4ExpansionTrophyBoard.js";
import {fieldSupplies,matches,selectedScope} from "./supplies.js";
import {regions} from "./game.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionSlot} from "./v4RegionSlots.js";
const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function expansionDirectory(controller){
 return expansionCatalog.map(region=>{
  const slot=regionSlot(region.id),status=controller?.status(slot);
  return {slot,name:region.name,available:status?.available===true,contracts:status?.contracts??0,trophies:status?.trophies??0,complete:status?.complete===true,reason:status?.reason??"review"};
 });
}
function fieldKitOptions(account,region){
 const roster=regions[region]??[],items=fieldSupplies.filter(i=>account.stock?.[i.id]&&roster.some(s=>matches(i,region,s)));
 return [...new Set(items.map(i=>i.slot))].map(slot=>'<label>'+escape(slot)+'<select class="expansionKit"><option value="">None</option>'+items.filter(i=>i.slot===slot).map(i=>'<option value="'+escape(i.id)+'" '+(slot==="scope"&&selectedScope(account,account.gun)===i.id?"selected":"")+'>'+escape(i.name)+(i.permanent?"":" · "+account.stock[i.id]+" left")+'</option>').join("")+'</select></label>').join("");
}
const reasons={legacy:"Complete the existing campaign and regional trophy boards.",previous:"Complete the previous region.",review:"Region not yet released."};
export function expansionMenu(controller,selected,account,rifles,notice=""){
 const rows=expansionDirectory(controller),row=rows.find(r=>r.slot===selected),status=row&&controller?.status(selected),mission=status?.mission;
 const list=rows.map(r=>'<button class="atlasDestination expansionRegion" data-action="expansionRegion'+r.slot+'" aria-current="'+(r.slot===selected)+'"><span class="atlasRegionText"><b>'+escape(r.name)+'</b><small>'+r.contracts+'/40 contracts · '+r.trophies+'/5 trophies</small><span>'+escape(r.complete?"Complete":r.available?"Available":reasons[r.reason]??"Locked")+'</span></span></button>').join("");
 let detail='<h2>Select a region</h2><p>Finish each region to unlock the next.</p>';
 if(row){
  detail='<h2>'+escape(row.name)+'</h2><p>'+row.contracts+'/40 contracts · '+row.trophies+'/5 trophies</p>';
  detail+='<div class="expansionTrophyBoard" aria-label="Regional trophy board">'+expansionTrophyBoard(account,selected).sort((a,b)=>Number(b.final)-Number(a.final)||a.number-b.number).map(t=>'<div class="expansionPlaque'+(t.final?' final':"")+'">'+(t.recovered?'<button data-action="inspectf'+t.index+'">'+escape(t.name)+'</button>':'<span aria-label="Unrevealed trophy">?</span>')+'</div>').join("")+'</div>';
  if(!row.available)detail+='<p>'+escape(reasons[row.reason]??"Locked")+'</p>';
  else if(row.complete){
   const owned=(account?.gear??[]).flatMap((g,i)=>g&&typeof rifles[i]==="string"?[i]:[]);
   detail+='<p>Region completed. Explore the reserve freely without changing campaign progress.</p>'+
    '<label>Viewpoint<select id="expansionSite">'+Array.from({length:6},(_,i)=>'<option value="'+i+'">'+escape(expansionSiteForSlot(selected,i)?.name)+'</option>').join("")+'</select></label>'+
    '<label>Weapon<select id="expansionWeapon">'+owned.map(i=>'<option value="'+i+'" '+(i===account.gun?"selected":"")+'>'+escape(rifles[i])+'</option>').join("")+'</select></label>'+
    fieldKitOptions(account,selected)+
    (owned.length?'<button data-action="expansionFree" class="atlasLaunch">FREE HUNT</button>':"");
  }
  else if(mission){
   const owned=(account?.gear??[]).flatMap((g,i)=>g&&typeof rifles[i]==="string"?[i]:[]),allowed=mission.requiredClass?owned.filter(i=>mission.models.includes(i)):owned;
   detail+='<h3>'+escape(mission.title)+'</h3><p>'+escape(mission.intro)+'</p><p>'+escape(mission.task)+'</p><p>'+mission.reward+' CR · '+mission.xp+' XP</p>';
   detail+=mission.survey?'<p>Survey: binoculars only. Firing is disabled.</p>':mission.requiredClass?'<p>Required equipment: '+escape(mission.requiredClass)+'</p>':"";
   detail+=allowed.length?'<label>Weapon<select id="expansionWeapon">'+allowed.map(i=>'<option value="'+i+'" '+(i===account.gun?"selected":"")+'>'+escape(rifles[i])+'</option>').join("")+'</select></label>'+fieldKitOptions(account,selected)+'<button data-action="expansionLaunch" class="atlasLaunch">GO HUNT</button>':'<p>Required equipment not owned.</p><button data-action="campArsenal">Open armory</button>';
  }
 }
 return '<div class="expansionMenu"><div><h1>Regional campaign</h1><div class="atlasRegionGrid">'+list+'</div></div><article class="expansionBrief">'+(notice?'<p role="status">'+escape(notice)+'</p>':"")+detail+'</article></div>';
}
