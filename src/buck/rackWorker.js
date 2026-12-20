// Field only. Use the same swept surfaces as the synchronous model builder.
// Transfer typed arrays, never Three objects or copies of the population.
import {skin} from "../bone.js";
import {formation} from "../trophy.js";
import {deer} from "../reserve.js";

self.onmessage=({data:{id,genes}})=>{
  const paths=formation(deer[0],genes);
  const surfaces={},transfer=[];
  for(const side of [-1,1]){
    const parts=paths.filter(p=>p.side===side);
    if(!parts.length)continue;
    const geo=skin(parts,genes.stage==="Velvet",false,false,genes.farmRack?genes.shade:undefined);
    const buffers={index:geo.index.array};
    for(const name of ["position","normal","color"])buffers[name]=geo.attributes[name].array;
    surfaces[side]=buffers;
    for(const array of Object.values(buffers))transfer.push(array.buffer);
  }
  surfaces.proof={identity:genes.seed,species:deer[0].name,stage:genes.stage??null,year:genes.year??null,paths};
  self.postMessage({id,surfaces},transfer);
};
