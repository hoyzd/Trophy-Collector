import {rifles,cost,unlocked} from "./game.js";
import {archeryAllowed,compoundBow,crossbow,recurveBow,longbow} from "./v4Archery.js";
import {repeater} from "./series.js";
import {alder,bastion,marsh,ranchLever} from "./specialists.js";

// Canonical game identities, not a region release registry or real equipment guide.
const classes=Object.freeze({
 rifle:Object.freeze([0,1,2,3,4,repeater,bastion,ranchLever]),
 "lever-action":Object.freeze([repeater,ranchLever]),
 "small-game":Object.freeze([alder]),"heavy-rifle":Object.freeze([bastion]),
 shotgun:Object.freeze([marsh]),bow:Object.freeze([compoundBow,recurveBow,longbow]),
 crossbow:Object.freeze([crossbow])
});
const validId=id=>Number.isSafeInteger(id)&&id>=0&&typeof rifles[id]==="string";
export function equipmentClassModels(id){return Object.hasOwn(classes,id)?classes[id].filter(validId):[];}
export function equipmentClasses(id){return validId(id)?Object.keys(classes).filter(k=>classes[k].includes(id)):[];}
export function equipmentClassCatalog(){return Object.fromEntries(Object.keys(classes).map(k=>[k,equipmentClassModels(k)]));}
