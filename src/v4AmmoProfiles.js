import {archeryWeapon} from "./v4Archery.js";
import {marsh} from "./specialists.js";
// Fictional Free Hunt loadout cards; values are abstract game stats.
// The default is unchanged and story/trial equipment remains separate.
export const ammoProfiles=Object.freeze({
  standard:Object.freeze({label:"Standard",power:0,accuracy:0}),
  precision:Object.freeze({label:"Precision",power:-12,accuracy:8}),
  impact:Object.freeze({label:"Impact",power:16,accuracy:-8})
});
const owns=(a,g)=>Number.isSafeInteger(g)&&g>=0&&g!==marsh&&!archeryWeapon(g)&&Array.isArray(a?.gear?.[g]);
export function validAmmoProfiles(a){
 const v=a?.ammoProfiles;
 if(v===undefined)return true;
 return !!v&&typeof v==="object"&&!Array.isArray(v)&&Object.entries(v).every(([id,p])=>
  /^\d+$/.test(id)&&String(Number(id))===id&&owns(a,Number(id))&&typeof p==="string"&&p!=="standard"&&Object.hasOwn(ammoProfiles,p));
}
export function ammoProfile(a,g){
 const p=a?.ammoProfiles?.[g];
 return owns(a,g)&&typeof p==="string"&&Object.hasOwn(ammoProfiles,p)?p:"standard";
}
export function selectAmmoProfile(a,g,p){
 if(!owns(a,g)||typeof p!=="string"||!Object.hasOwn(ammoProfiles,p)||ammoProfile(a,g)===p)return false;
 if(p==="standard"){
   delete a.ammoProfiles[g];if(!Object.keys(a.ammoProfiles).length)delete a.ammoProfiles;
 }else (a.ammoProfiles??={})[g]=p;
 return true;
}
export function ammoStats(base,profile){
 const p=Object.hasOwn(ammoProfiles,profile)?ammoProfiles[profile]:ammoProfiles.standard;
 if(p===ammoProfiles.standard)return {...base};
 return {...base,power:Math.max(1,base.power+p.power),accuracy:Math.max(1,Math.min(99,base.accuracy+p.accuracy))};
}
export function ammoOptions(a,g){
 return Object.entries(ammoProfiles).map(([id,p])=>{
   const signed=n=>(n>0?"+":"")+n;
   const hint=id==="standard"?"Original stats":signed(p.power)+" power / "+signed(p.accuracy)+" accuracy";
   return '<option value="'+id+'"'+(ammoProfile(a,g)===id?' selected':'')+'>'+p.label+' · '+hint+'</option>';
 }).join("");
}
