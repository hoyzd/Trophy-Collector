import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {archeryAllowed} from "./v4Archery.js";
import {regionSlot} from "./v4RegionSlots.js";
const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Only fully reviewed, sequentially unlocked regions appear in the existing
// atlas selector. Never expose a draft or a trophy's unrevealed identity.
export function expansionAtlasRows(controller){
 return expansionCatalog.flatMap(region=>{
  const slot=regionSlot(region.id),status=controller?.status(slot);
  return status?.available===true?[{slot,name:region.name,contracts:status.contracts,trophies:status.trophies}]:[];
 });
}
export function expansionSurveyMenu(controller,slot,account,rifles,notice=""){
 const row=expansionAtlasRows(controller).find(r=>r.slot===slot),mission=row&&controller.status(slot)?.mission;
 if(!row)return "";
 const owned=(account?.gear??[]).flatMap((g,i)=>g&&typeof rifles[i]==="string"&&archeryAllowed(i,slot,true,true)?[i]:[]);
 // The initial field adapter supports only reviewed observation proof. A
 // pending harvest/recovery dependency never receives a replacement mission.
 const canStart=mission?.kind==="contract"&&mission.survey===true&&owned.length>0;
 return '<div class="regionalAtlas"><article class="atlasBrief"><small>Regional campaign</small><h2>'+escape(row.name)+'</h2>'+
  '<p>'+row.contracts+'/40 contracts · '+row.trophies+'/5 trophies</p>'+
  (notice?'<p role="status">'+escape(notice)+'</p>':"")+
  (canStart?'<h3>'+escape(mission.title)+'</h3><p>'+escape(mission.intro)+'</p><p>'+escape(mission.task)+'</p>'+
    '<p>Survey · Binoculars only · '+mission.reward+' CR · '+mission.xp+' XP</p>'+
    '<label>Owned equipment<select id="expansionSurveyWeapon">'+owned.map(i=>'<option value="'+i+'">'+escape(rifles[i])+'</option>').join("")+'</select></label>'+
    '<button class="atlasLaunch" data-action="atlasExpansionStart">GO HUNT</button>':
    '<p>The remaining regional field assignment is not available in this build.</p>')+
  '<button data-action="page13">Region selection</button></article></div>';
}
