// Evidence is attached only by successful renderer construction. A WeakMap
// avoids serializing it into Three userData or retaining disposed models.
const stamps=new WeakMap();
const kinds=new Set(["Beam","Horn","Tusk","Ossicone","Tine","Fused","Brow","Drop","Split","Extra","Kicker","Sticker"]);
const text=x=>typeof x==="string"&&x.length>0;
const finite=x=>typeof x==="number"&&Number.isFinite(x);
export function immutableCrownPaths(paths){
 if(!Array.isArray(paths)||paths.length>100)return null;
 const parts=[];
 for(const p of paths){
  if(!p||![-1,1].includes(p.side)||!kinds.has(p.kind)||!finite(p.radius)||p.radius<=0||
     (p.tip!==undefined&&(!finite(p.tip)||p.tip<0||p.tip>1))||
     (p.palm!==undefined&&typeof p.palm!=="boolean")||
     !Array.isArray(p.path)||p.path.length<2||p.path.length>512||
     !Array.from(p.path).every(v=>Array.isArray(v)&&v.length===3&&Array.from(v).every(finite)))return null;
  parts.push(Object.freeze({side:p.side,kind:p.kind,radius:p.radius,broken:p.broken===true,
   ...(p.tip!==undefined?{tip:p.tip}:{}),...(p.palm!==undefined?{palm:p.palm}:{}),
   path:Object.freeze(p.path.map(v=>Object.freeze([...v])))}));
 }
 return Object.freeze(parts);
}
// Bind the stamp to the ordered render objects and their position data.
// Index-only LOD swaps share position attributes and are allowed.
function crownObjects(root){
 return root.children.map(child=>{
  const geometry=child?.geometry,position=geometry?.attributes?.position;
  return {child,geometry:position??geometry,version:position?.version??null};
 });
}
function sameObjects(root,objects){
 if(!Array.isArray(root.children)||root.children.length!==objects.length)return false;
 return crownObjects(root).every((item,i)=>item.child===objects[i].child&&
  item.geometry===objects[i].geometry&&item.version===objects[i].version);
}
export function stampRenderedCrown(root,spec,genes,paths,{source,sideOnly}={}){
 // A failed rebuild must not retain a previously successful stamp.
 if(root&&typeof root==="object")stamps.delete(root);
 if(!root||typeof root!=="object"||!Array.isArray(root.children)||!text(spec?.name)||!text(genes?.seed)||
    !["loft","fused-sync","fused-worker"].includes(source)||
    (sideOnly!==undefined&&![-1,1].includes(sideOnly)))return false;
 const parts=immutableCrownPaths(paths);
 if(!parts)return false;
 if(sideOnly!==undefined&&parts.some(p=>p.side!==sideOnly))return false;
 const expected=source==="loft"?parts.length:new Set(parts.map(p=>p.side)).size;
 const meshes=root.children.filter(m=>m?.isMesh===true&&m.geometry);
 if(meshes.length!==expected)return false;
 stamps.set(root,{genes,objects:crownObjects(root),proof:Object.freeze({identity:genes.seed,species:spec.name,
  stage:genes.stage??null,year:genes.year??null,source,complete:sideOnly===undefined,parts})});
 return true;
}
// The exact live genes reference and root must match. A side-only shed,
// swapped rig or different season must never masquerade as a full trophy.
export function renderedCrown(root,spec,genes){
 const entry=root&&typeof root==="object"?stamps.get(root):null;
 if(!entry||entry.genes!==genes||entry.proof.identity!==genes?.seed||
    entry.proof.species!==spec?.name||entry.proof.stage!==(genes.stage??null)||
    entry.proof.year!==(genes.year??null)||!entry.proof.complete||!sameObjects(root,entry.objects))return null;
 return entry.proof;
}

export function workerCrownPaths(surfaces,spec,genes,sideOnly){
 const proof=surfaces?.proof;
 if(sideOnly!==undefined||!proof||proof.identity!==genes?.seed||proof.species!==spec?.name||
    proof.stage!==(genes.stage??null)||proof.year!==(genes.year??null))return null;
 const parts=immutableCrownPaths(proof.paths);
 if(!parts)return null;
 for(const side of [-1,1]){
  const b=surfaces[side],expected=parts.some(p=>p.side===side);
  if(expected!==!!b)return null;
  if(b&&(!ArrayBuffer.isView(b.position)||!b.position.length||b.position.length%3||
    !ArrayBuffer.isView(b.normal)||b.normal.length!==b.position.length||
    !ArrayBuffer.isView(b.color)||b.color.length!==b.position.length||
    !ArrayBuffer.isView(b.index)||!b.index.length||b.index.length%3))return null;
 }
 return parts;
}
