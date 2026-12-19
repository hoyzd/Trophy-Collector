// Offline packing only. See src/assets/README.md for the licensed source.
// node dev/repeater.mjs /path/to/original.glb   (requires ImageMagick)
import fs from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";

const input=fs.readFileSync(process.argv[2]);
if(createHash("sha256").update(input).digest("hex")!=="bee7aa687e182c7ed6a0a42d9a2330fe5037c3af8e286a0abec68135e8529456")
  throw Error("Expected the pinned iedalton GLB");
const end=20+input.readUInt32LE(12),src=JSON.parse(input.toString("utf8",20,end));
const binary=input.subarray(end+8);
const out={...src,nodes:[],meshes:[],scenes:[{nodes:[]}],accessors:[],bufferViews:[]};
out.asset.extras.changes="Trophy Collector: texture reduction, split movable lever, repacked geometry";
let size=0;
const chunks=[];
function append(data,target){
  const view={buffer:0,byteOffset:size,byteLength:data.length,target};
  const padding=(4-data.length%4)%4;
  chunks.push(data,Buffer.alloc(padding));
  size+=data.length+padding;
  return out.bufferViews.push(view)-1;
}
function array(i){
  const a=src.accessors[i],v=src.bufferViews[a.bufferView];
  const bytes=new Uint8Array(binary.buffer,binary.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),
    a.count*4*({SCALAR:1,VEC2:2,VEC3:3})[a.type]);
  return a.type==="SCALAR"?new Uint32Array(bytes.buffer,bytes.byteOffset,a.count):
    new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
}
function attribute(i){
  const a=src.accessors[i];
  const bufferView=append(Buffer.from(array(i).slice().buffer),34962);
  return out.accessors.push({...a,byteOffset:0,bufferView})-1;
}
// Connected component containing the lowest point on the dark metal
// material. Weld only for connectivity so UV seams and normals survive.
function leverVertices(pos,indices){
  const key=i=>[0,1,2].map(n=>pos[3*i+n].toFixed(5)).join(",");
  const keys=Array.from({length:pos.length/3},(_,i)=>key(i));
  const lowest=indices.reduce((a,b)=>pos[a*3+1]<pos[b*3+1]?a:b);
  const edges=new Map(keys.map(k=>[k,new Set()]));
  for(let i=0;i<indices.length;i+=3){
    const tri=Array.from(indices.slice(i,i+3),j=>keys[j]);
    for(const a of tri)for(const b of tri)edges.get(a).add(b);
  }
  const component=new Set([keys[lowest]]);
  for(const a of component)for(const b of edges.get(a))component.add(b);
  if(component.size!==1459)throw Error("Unexpected lever topology");
  return i=>component.has(keys[i]);
}
for(const mesh of src.meshes){
  const p=mesh.primitives[0],a=p.attributes;
  const attributes={POSITION:attribute(a.POSITION),NORMAL:attribute(a.NORMAL),TEXCOORD_0:attribute(a.TEXCOORD_0)};
  const all=array(p.indices);
  const lever=p.material===0?leverVertices(array(a.POSITION),all):()=>false;
  for(const moving of [false,true]){
    const subset=Uint16Array.from(all.filter(i=>lever(i)===moving));
    if(!subset.length)continue;
    const bufferView=append(Buffer.from(subset.buffer),34963);
    const indices=out.accessors.push({bufferView,count:subset.length,type:"SCALAR",componentType:5123})-1;
    const name=moving?"Lever":["Frame","Stock","Hardware"][p.material];
    const index=out.meshes.push({name,primitives:[{attributes,indices,material:p.material}]})-1;
    out.scenes[0].nodes.push(out.nodes.push({mesh:index,name})-1);
  }
}
out.images=src.images.map((image,i)=>{
  const v=src.bufferViews[image.bufferView];
  const jpg=execFileSync("magick",["-","-resize",i%3===0?"512x512>":"256x256>","-strip","-sampling-factor","4:4:4","-quality","86","jpg:-"],
    {input:binary.subarray(v.byteOffset,v.byteOffset+v.byteLength),timeout:8000});
  return {mimeType:"image/jpeg",bufferView:append(jpg)};
});
out.buffers=[{byteLength:size}];
const json=Buffer.from(JSON.stringify(out)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,32);
json.copy(padded);
const words=(...x)=>Buffer.from(new Uint32Array(x).buffer);
fs.writeFileSync("src/assets/repeater.glb",Buffer.concat([
  words(0x46546c67,2,28+padded.length+size,padded.length,0x4e4f534a),padded,words(size,0x004e4942),...chunks
]));
