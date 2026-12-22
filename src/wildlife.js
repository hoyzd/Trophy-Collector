import {expansionMammalModels} from "./v4ExpansionMammalModels.js";
import {builds} from "./buck/antelope.js";
import {animal} from "./models.js";
import {loadAsset} from "./assets.js";

// Keep shipped builders available by revision. Only current entries are
// used on live wildlife. Older saves without a revision keep classic bodies.
const revisions={Moose:["moose-1"],Ostrich:["ostrich-1"],Giraffe:["giraffe-1"],Elk:["elk-1"],Okapi:["okapi-1"],Wildebeest:["wildebeest-1"],Warthog:["warthog-1"],Cheetah:["cheetah-1"],Lion:["lion-1"],Zebra:["zebra-1"],Whitetail:["buck-1"],Mule:["mule-1"],Hippo:["hippo-1"],Rhino:["rhino-1"],Elephant:["elephant-1"]};
for(const name of Object.keys(builds))revisions[name]=["antelope-1"];
for(const [name,model] of Object.entries(expansionMammalModels))revisions[name]=[model.revision];
const current=spec=>revisions[spec.name]?.at(-1);
const deer=async high=>(await import("./buck/model.js")).prepare(high);
const ungulate=file=>async()=>{
  const [{hoofed},asset]=await Promise.all([import("./zebra.js"),loadAsset(file)]);
  return (...args)=>hoofed(asset,...args);
};
const builders={
  "moose-1":ungulate("moose.glb"),
  "ostrich-1":async()=>{const [{batchAnimal},asset]=await Promise.all([import("./batchWildlife.js"),loadAsset("ostrich.glb")]);return (...args)=>batchAnimal(asset,...args);},
  "buck-1":deer,
  "mule-1":deer,
  "antelope-1":deer,
  "cheetah-1":async()=>{
    const [{cheetah},asset]=await Promise.all([import("./lion.js"),loadAsset("cheetah.glb")]);
    return (...args)=>cheetah(asset,...args);
  },
  "lion-1":async()=>{
    const [{lion},male,female]=await Promise.all([import("./lion.js"),loadAsset("lion.glb"),loadAsset("lioness.glb")]);
    return (...args)=>lion(male,female,...args);
  },
  "wildebeest-1":ungulate("wildebeest.glb"),
  "warthog-1":ungulate("warthog.glb"),
  "zebra-1":ungulate("zebra.glb"),
  "okapi-1":ungulate("okapi.glb"),
  "elk-1":ungulate("elk.glb"),
  "giraffe-1":ungulate("giraffe.glb"),
  "elephant-1":async()=>{
    const [{elephant},asset]=await Promise.all([import("./elephant.js"),loadAsset("elephant.glb")]);
    return (...args)=>elephant(asset,...args);
  },
  "rhino-1":async()=>{
    const [{rhino},asset]=await Promise.all([import("./rhino.js"),loadAsset("rhino.glb")]);
    return (...args)=>rhino(asset,...args);
  },
  "hippo-1":async()=>{
    const [{hippo},asset]=await Promise.all([import("./hippo.js"),loadAsset("hippo.glb")]);
    return (...args)=>hippo(asset,...args);
  }
};

// These four local binary assets are integrated on the development branch.
 // Regional access remains independently gated by a complete, reviewed roster.
for(const [name,model] of Object.entries(expansionMammalModels)){
 builders[model.revision]=async()=>{
  const [{expansionCandidateModel},asset]=await Promise.all([import("./v4ExpansionCandidateRig.js"),loadAsset(model.file)]);
  return (scene,spec,boss,g)=>{
   if(spec.name!==name)throw Error("Wrong species for immutable model revision");
   return expansionCandidateModel(asset,scene,name,g);
  };
 };
}
export const supported=spec=>!!current(spec);
export const currentBodyVersion=spec=>spec&&current(spec)||null;
export async function fieldBuilder(species,{strict=false}={}){
  if(strict&&species.some(spec=>!supported(spec)))throw Error("Unreviewed wildlife renderer");
  const ready=new Map();
  await Promise.all(species.filter(supported).map(async spec=>{
    const version=current(spec);
    try{ready.set(spec,await builders[version](false))}
    catch(error){if(strict||expansionMammalModels[spec.name])throw error;console.warn("Using classic model for "+spec.name,error)}
  }));
  return (scene,spec,boss,g)=>{
    const build=ready.get(spec);
    if(!build){if(strict||expansionMammalModels[spec.name])throw Error("Missing reviewed wildlife renderer");return animal(scene,spec,boss,g);}
    return Object.assign(build(scene,spec,boss,g),{bodyVersion:current(spec)});
  };
}
export function savedBuilder(spec,version,high){
  if(!revisions[spec.name]?.includes(version))throw Error("Unknown model revision");
  return builders[version](high);
}
