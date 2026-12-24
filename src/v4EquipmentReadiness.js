import {rifles,cost,unlocked,regions} from "./game.js";
import {archeryAllowed,compoundBow,crossbow,recurveBow,longbow} from "./v4Archery.js";
import {repeater} from "./series.js";
import {alder,bastion,marsh,ranchLever,twinSporting,specialists} from "./specialists.js";

// Canonical game identities, not a region release registry or real equipment guide.
const baseClasses={
 rifle:Object.freeze([0,1,2,3,4,repeater,bastion,ranchLever]),
 "lever-action":Object.freeze([repeater,ranchLever]),"double-rifle":Object.freeze([twinSporting]),
 "small-game":Object.freeze([alder]),"heavy-rifle":Object.freeze([bastion]),
 shotgun:Object.freeze([marsh]),bow:Object.freeze([compoundBow,recurveBow,longbow]),
 crossbow:Object.freeze([crossbow])
};
const stagedClasses=Object.create(null);
for(const [id,model] of Object.entries(specialists)){
 if(!model.classId)continue;
 const key=model.classId;
 const ids=stagedClasses[key]??=[...(baseClasses[key]??[])];
 if(ids.includes(Number(id)))throw Error("Duplicate game equipment class ID");
 ids.push(Number(id));
}
const classes=Object.freeze({...baseClasses,...Object.fromEntries(Object.entries(stagedClasses).map(([kind,ids])=>[kind,Object.freeze(ids)]))});
const validId=id=>Number.isSafeInteger(id)&&id>=0&&typeof rifles[id]==="string";
export function equipmentClassModels(id){return Object.hasOwn(classes,id)?classes[id].filter(validId):[];}
export function equipmentClasses(id){return validId(id)?Object.keys(classes).filter(k=>classes[k].includes(id)):[];}
export function equipmentClassCatalog(){return Object.fromEntries(Object.keys(classes).map(k=>[k,equipmentClassModels(k)]));}

const nat=n=>Number.isSafeInteger(n)&&n>=0;
const walletOK=a=>Array.isArray(a?.harvests)&&Array.isArray(a?.gear)&&nat(a.credits)&&nat(a.xp);
export function equipmentOffer(wallet,id){
 if(!walletOK(wallet)||!validId(id))return null;
 const owned=Array.isArray(wallet.gear[id]),price=cost(wallet,id);
 const status=owned?"owned":id===repeater?"collectible":!unlocked(wallet,id)?"xp-required":!Number.isFinite(price)?"unavailable":wallet.credits<price?"credits-required":"available";
 return {id,name:rifles[id],classes:equipmentClasses(id),price:Number.isFinite(price)?price:null,status,owned};
}

export function equipmentFieldEligible(id,region,{story=false}={}){
 return validId(id)&&nat(region)&&region<(story?20:regions.length)&&archeryAllowed(id,region,true,story);
}
// Story mode describes candidate compatibility only; the regional engine must separately approve access.
export function equipmentClassOffers(wallet,kind,region,options={}){
 return equipmentClassModels(kind).map(id=>equipmentOffer(wallet,id)).filter(Boolean).map(offer=>({...offer,fieldEligible:equipmentFieldEligible(offer.id,region,options)}));
}

export function reviewedClassModels(kind,region,reviewed){
 const canonical=equipmentClassModels(kind);
 if(!Array.isArray(reviewed)||!reviewed.length||new Set(reviewed).size!==reviewed.length||
   reviewed.some(id=>!canonical.includes(id)||!equipmentFieldEligible(id,region,{story:true})))return [];
 return reviewed.slice();
}
export function contractEquipmentStatus(wallet,kind,region,reviewed){
 if(!walletOK(wallet))return {status:"invalid-wallet",models:[]};
 const models=reviewedClassModels(kind,region,reviewed);
 if(!models.length)return {status:"unreviewed",models:[]};
 const offers=models.map(id=>equipmentOffer(wallet,id)),owned=offers.filter(x=>x.owned);
 return {status:owned.length?"owned":offers.some(x=>x.status==="available")?"available":"blocked",models:offers};
}

export const campaignEquipmentKinds=Object.freeze(["rifle","shotgun","bow","crossbow","double-rifle","pistol","air-rifle","heavy-rifle","straight-pull","ar","spear","revolver","small-game","slingshot","lever-action","falling-block","muzzleloader"]);
export function equipmentCoverage(wallet,region,reviewedByClass={}){
 return campaignEquipmentKinds.map(kind=>({kind,registered:equipmentClassModels(kind),...contractEquipmentStatus(wallet,kind,region,Object.hasOwn(reviewedByClass,kind)?reviewedByClass[kind]:[])}));
}
