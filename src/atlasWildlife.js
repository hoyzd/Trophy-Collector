import {species} from "./game.js";
import {genetics} from "./genetics.js";
import {fieldBuilder,supported} from "./wildlife.js";
import {studio} from "./studio.js";

// One offscreen renderer at a time; no persistent WebGL context or animation
// loop in the atlas. This is representative art, not a resident or a trophy.
const cache=new Map();
let queue=Promise.resolve();
async function portrait(spec){
  const build=await fieldBuilder([spec]);
  const seed=(species.indexOf(spec)+1).toString(16).padStart(32,"0");
  const genes=genetics(spec,seed);
  genes.coat="Natural";
  const host=document.createElement("div");
  host.style.cssText="position:fixed;left:-10000px;top:0;width:320px;height:220px;pointer-events:none";
  host.setAttribute("aria-hidden","true");
  document.body.append(host);
  let view,background;
  try{
    view=studio(host,spec,genes,false,undefined,build);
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
function request(spec){
  if(!cache.has(spec.name)){
    const job=queue.then(()=>portrait(spec));
    queue=job.catch(()=>{});
    cache.set(spec.name,job);
    job.catch(()=>{if(cache.get(spec.name)===job)cache.delete(spec.name);});
    if(cache.size>32)cache.delete(cache.keys().next().value);
  }
  return cache.get(spec.name);
}
export function hydrateAtlasAnimals(host){
  for(const old of host.querySelectorAll("[data-atlas-species]")){
    const spec=species.find(s=>s.name===old.dataset.atlasSpecies);
    if(!spec)continue;
    request(spec).then(({src,revision})=>{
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
