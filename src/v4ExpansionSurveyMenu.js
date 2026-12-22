import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {archeryAllowed} from "./v4Archery.js";
import {regionSlot} from "./v4RegionSlots.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {expansionTrophyBoard} from "./v4ExpansionTrophyBoard.js";
import {expansionGearOptions} from "./v4ExpansionGear.js";
import {regions} from "./game.js";
const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Only fully reviewed, sequentially unlocked regions appear in the existing
// atlas selector. Never expose a draft or a trophy's unrevealed identity.
export function expansionAtlasRows(controller){
 return expansionCatalog.flatMap(region=>{
  const slot=regionSlot(region.id),status=controller?.status(slot);
  return status?.available===true?[{slot,name:region.name,contracts:status.contracts,trophies:status.trophies}]:[];
 });
}
export function expansionSurveyMenu(controller,slot,account,rifles,notice="",selection={}){
 const row=expansionAtlasRows(controller).find(r=>r.slot===slot),status=row&&controller.status(slot),mission=status?.mission;
 if(!row)return "";
 const owned=(account?.gear??[]).flatMap((g,i)=>g&&typeof rifles[i]==="string"&&archeryAllowed(i,slot,true,true)?[i]:[]);
 // Weapon classes only appear when the canonical registry exposes them.
 // An unavailable mandatory class never receives a replacement mission.
 const allowed=mission?.requiredClass||mission?.kind==="trophy"?owned.filter(i=>mission.models?.includes(i)):owned;
 const canStart=mission&&["contract","trophy"].includes(mission.kind)&&allowed.length>0;
 const site=status?.complete&&Number.isSafeInteger(selection.site)&&selection.site>=0&&selection.site<6?selection.site:status?.complete?0:mission?.site;
 const gun=allowed.includes(selection.gun)?selection.gun:allowed.includes(account?.gun)?account.gun:allowed[0];
 const gear=expansionGearOptions(account,slot,site,gun,regions[slot]??[]).map(group=>{
  const selected=Array.isArray(selection.kit)?group.items.find(i=>selection.kit.includes(i.id))?.id??"":group.selected;
  return '<label>'+escape(group.slot)+'<select class="expansionKit" aria-label="'+escape(group.slot)+'"><option value="">None</option>'+
   group.items.map(i=>'<option value="'+escape(i.id)+'" '+(i.id===selected?"selected":"")+'>'+escape(i.name)+(i.permanent?"":" · "+account.stock[i.id]+" left")+'</option>').join("")+'</select></label>';
 }).join("");
 const weapon='<label>Owned equipment<select id="expansionSurveyWeapon">'+allowed.map(i=>'<option value="'+i+'" '+(i===gun?"selected":"")+'>'+escape(rifles[i])+'</option>').join("")+'</select></label>';
 const board='<div class="expansionTrophyBoard" aria-label="Regional trophy board">'+expansionTrophyBoard(account,slot).sort((a,b)=>Number(b.final)-Number(a.final)||a.number-b.number).map(t=>
   '<div class="expansionPlaque'+(t.final?' final':'')+'">'+(t.recovered?'<button data-action="inspectf'+t.index+'">'+escape(t.name)+'</button>':'<span aria-label="Unrevealed trophy">?</span>')+'</div>').join("")+'</div>';
 const free=status?.complete&&owned.length?'<p>Explore the completed region without changing required campaign progress.</p>'+
  '<label>Viewpoint<select id="expansionFreeSite">'+Array.from({length:6},(_,i)=>'<option value="'+i+'" '+(i===site?'selected':'')+'>'+escape(expansionSiteForSlot(slot,i)?.name)+'</option>').join("")+'</select></label>'+
  weapon+gear+
  '<button class="atlasLaunch" data-action="atlasExpansionFree">FREE HUNT</button>':"";
 return '<div class="regionalAtlas"><article class="atlasBrief"><small>Regional campaign</small><h2>'+escape(row.name)+'</h2>'+
  '<p>'+row.contracts+'/40 contracts · '+row.trophies+'/5 trophies</p>'+board+
  (notice?'<p role="status">'+escape(notice)+'</p>':"")+
  (free|| (canStart?'<h3>'+escape(mission.title)+'</h3><p>'+escape(mission.intro)+'</p><p>'+escape(mission.task)+'</p>'+
    '<p>'+(mission.survey?'Survey · Binoculars only':'Identify and recover the required animal')+' · '+mission.reward+' CR · '+mission.xp+' XP</p>'+
    weapon+gear+
    '<button class="atlasLaunch" data-action="atlasExpansionStart">GO HUNT</button>':
    mission?.requiredClass?'<p>Required equipment not owned or not yet supported.</p><button data-action="campArsenal">Open armory</button>':'<p>The remaining regional field assignment is not available in this build.</p>'))+
  '<button data-action="page13">Region selection</button></article></div>';
}
