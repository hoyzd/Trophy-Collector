import {classifyRarity,rarityTiers} from "./v4Rarity.js";
// Keep old score/tier and named identities intact. A V4 receipt is an
// additional versioned classification of a confirmed natural harvest.
const text=x=>typeof x==="string"&&x.length>0;
export function createRarityReceipt({report,measurement,calibration,calibrationId}={}){
 if(!report?.genes||report.legend!==undefined||report.namedIdentity!==undefined||
    measurement?.identity!==report.genes.seed||!text(calibrationId)||!text(measurement?.cohort)||
    !Number.isFinite(measurement.value)||Object.hasOwn(report,"v4Rarity"))return null;
 const rarity=classifyRarity(measurement,calibration);if(!rarity)return null;
 return {version:1,identity:measurement.identity,species:measurement.species,cohort:measurement.cohort,
  method:measurement.method,value:measurement.value,calibrationId,tier:rarity.tier,
  ...(rarity.tier===6?{recordSource:calibration.recordSource,recordFloor:calibration.recordFloor}:{})};
}
export function validRarityReceipt(receipt,report){
 if(!receipt||receipt.version!==1||receipt.identity!==report?.genes?.seed||
    report.legend!==undefined||report.namedIdentity!==undefined||
    ![receipt.species,receipt.cohort,receipt.method,receipt.calibrationId].every(text)||
    !Number.isFinite(receipt.value)||!Number.isInteger(receipt.tier)||!rarityTiers[receipt.tier])return false;
 return receipt.tier===6?text(receipt.recordSource)&&Number.isFinite(receipt.recordFloor)&&receipt.value>=receipt.recordFloor:
  receipt.recordSource===undefined&&receipt.recordFloor===undefined;
}
export function rarityDisplay(report){
 const r=report?.v4Rarity;
 if(!validRarityReceipt(r,report))return null;
 const {name,color}=rarityTiers[r.tier];
 return {name,color,tier:r.tier,calibrationId:r.calibrationId};
}
