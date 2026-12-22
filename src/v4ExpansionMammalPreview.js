// Staged-only model intake route. Do not register candidate bodies in the
// live wildlife builder or unlock a region before actual visual approval.
import {loadAsset} from "./assets.js";
import {expansionCandidateModel} from "./v4ExpansionCandidateRig.js";
import {expansionMammalModels} from "./v4ExpansionMammalModels.js";
import {expansionMammals} from "./v4ExpansionMammals.js";
export async function prepareExpansionMammalPreview(name){
 const spec=expansionMammals.find(s=>s.name===name);
 if(!spec||!Object.hasOwn(expansionMammalModels,name))throw Error("No staged body for "+name);
 const model=expansionMammalModels[name],asset=await loadAsset(model.file);
 return (scene,genes)=>expansionCandidateModel(asset,scene,name,genes,model.revision);
}
