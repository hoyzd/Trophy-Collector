import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionId} from "./v4RegionSlots.js";
// Reveal names only when an actual saved trophy receipt exists. Future
// chapter names, species, profiles and story text never reach this view.
export function expansionTrophyBoard(account,slot){
 const region=expansionCatalog.find(r=>r.id===regionId(slot));if(!region)return [];
 return region.chapters.map((c,i)=>{
  const index=(account?.harvests??[]).findIndex(r=>r.c===slot&&r.expansionTrophy===c.trophy.id);
  const progress=account?.expansionProgress?.completed?.[slot]??0;
  const recovered=index>=0&&progress>=(i+1)*9;
  return {number:i+1,final:i===4,recovered,...(recovered?{name:c.trophy.name,index}:{})};
 });
}
