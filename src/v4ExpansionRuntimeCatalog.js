// Resolve only real registered species and equipment. Missing species are
// blockers, not permission to substitute a different animal's rig.
import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionId} from "./v4RegionSlots.js";
import {species,rifles} from "./game.js";
import {traits} from "./genetics.js";
import {supported} from "./wildlife.js";
import {repeater} from "./series.js";
import {alder,bastion,marsh} from "./specialists.js";
const aliases=Object.freeze({"Mule deer":"Mule"});
const classes=Object.freeze({rifle:[0,1,2,3,4,repeater,bastion],"lever-action":[repeater],"small-game":[alder],"heavy-rifle":[bastion],shotgun:[marsh]});
export function expansionRoster(slot){
 const region=expansionCatalog.find(r=>r.id===regionId(slot));if(!region)return null;
 const mapping={},missing=[],unrigged=[];
 for(const label of region.species){
  const name=Object.hasOwn(aliases,label)?aliases[label]:label;
  const matches=species.filter(s=>s.name===name&&Object.hasOwn(traits,name));
  if(matches.length!==1){missing.push(label);continue;}
  mapping[label]=name;
  if(!supported(matches[0]))unrigged.push(label);
 }
 return {mapping,missing,unrigged};
}
export function expansionWeaponModels(){
 return Object.fromEntries(Object.entries(classes).map(([kind,ids])=>[kind,ids.filter(id=>typeof rifles[id]==="string")]));
}
