import {species} from "./game.js";
import {genetics} from "./genetics.js";
import {fieldBuilder,supported,savedBuilder} from "./wildlife.js";
import {studio} from "./studio.js";
import {canid,loadCanid} from "./canid.js";

// One offscreen renderer at a time; no persistent WebGL context or animation
// loop in the atlas. This is representative art, not a resident or a trophy.
const cache=new Map();
let queue=Promise.resolve();
async function portrait(spec,record){
  let build;
  if(record?.rig){
    const asset=await loadCanid();
    build=scene=>{const actor=canid(asset,record.rig);actor.root.rotation.y=-Math.PI/2;scene.add(actor.root);return Object.assign(actor,{bodyVersion:record.rig});};
  }else if(record?.bodyVersion){
    const saved=await savedBuilder(spec,record.bodyVersion,false);
    build=(...args)=>Object.assign(saved(...args),{bodyVersion:record.bodyVersion});
  }else build=await fieldBuilder([spec]);
  const seed=(species.indexOf(spec)+1).toString(16).padStart(32,"0");
  const genes=record?.genes??(record?.rig?{seed:record.rig}:genetics(spec,seed,0,!!record));
  if(!record?.genes&&!record?.rig)genes.coat="Natural";
  const host=document.createElement("div");
  host.style.cssText="position:fixed;left:-10000px;top:0;width:320px;height:220px;pointer-events:none";
  host.setAttribute("aria-hidden","true");
  document.body.append(host);
  let view,background;
  try{
    view=studio(host,spec,genes,!!record,undefined,build);
    if(supported(spec)&&!view.model.bodyVersion)throw Error("Current wildlife asset unavailable");
    background=view.scene.background;
    view.scene.background=null;
    view.renderer.setClearColor(0x000000,0);
    // The shared studio defaults to an opaque context. Keep its neutral
    // background if transparency is unsupported rather than fake a cutout.
    if(!view.renderer.getContext().getContextAttributes()?.alpha)view.scene.background=background;
    view.frame(.35,.12,undefined,1.12);
    return {src:view.canvas.toDataURL("image/png"),revision:view.model.bodyVersion??"procedural-current"};
  }finally{
    if(view){view.scene.background=background??view.scene.background;view.dispose();}
    host.remove();
  }
}
function request(spec,record){
  const key=spec.name+":"+JSON.stringify(record??null);
  if(!cache.has(key)){
    const job=queue.then(()=>portrait(spec,record));
    queue=job.catch(()=>{});
    cache.set(key,job);
    job.catch(()=>{if(cache.get(key)===job)cache.delete(key);});
    if(cache.size>32)cache.delete(cache.keys().next().value);
  }
  return cache.get(key);
}
export function hydrateAtlasAnimals(host){
  for(const old of host.querySelectorAll("[data-atlas-species]")){
    let record;
    try{if(old.dataset.atlasTrophy)record=JSON.parse(decodeURIComponent(old.dataset.atlasTrophy));}catch{continue;}
    const name=old.dataset.atlasSpecies;
    const spec=species.find(s=>s.name===name)||(record?.rig?{name}:null);
    if(!spec)continue;
    request(spec,record).then(({src,revision})=>{
      if(!old.isConnected)return;
      const image=document.createElement("img");
      image.className="atlasAnimal photograph";
      image.alt="";
      image.src=src;
      image.dataset.atlasModel=revision;
      image.dataset.atlasPortrait=spec.name;
      old.replaceWith(image);
    }).catch(error=>console.warn("Atlas portrait unavailable",spec.name,error));
  }
}
