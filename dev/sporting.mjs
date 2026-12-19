// Offline packing only. See src/assets/README.md for the licensed source.
// node dev/sporting.mjs /path/to/original.glb   (requires ImageMagick)
import fs from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";

const input=fs.readFileSync(process.argv[2]);
if(createHash("sha256").update(input).digest("hex")!=="f21c772326bc897c24db7ffdbbfccdbfbe0d7ef17d249de17ec11a7f1cdf17ae")
  throw Error("Expected the pinned Icaro Arrigoni GLB");
const end=20+input.readUInt32LE(12),src=JSON.parse(input.toString("utf8",20,end));
const binary=input.subarray(end+8);
const out={...src,nodes:[],meshes:[],scenes:[{nodes:[]}],accessors:[],bufferViews:[]};
out.asset.extras.changes="Trophy Collector: texture reduction, merged static parts, normalized orientation, separated action";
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
// The two Collada root rotations cancel. Align -Z with the view rig's +X,
// offset the bore to the center plane, and keep the slide independent.
for(const name of ["Body","Slide"]){
  const positions=[],normals=[],uv=[],faces=[];
  const min=[Infinity,Infinity,Infinity],max=min.map(v=>-v);
  src.meshes.forEach((mesh,i)=>{
    if((i===3)!==(name==="Slide"))return;
    const p=mesh.primitives[0],a=p.attributes;
    const offset=positions.length/3;
    for(const index of array(p.indices))faces.push(offset+index);
    const xyz=array(a.POSITION),n=array(a.NORMAL);
    for(let j=0;j<xyz.length;j+=3){
      const vertex=[-xyz[j+2]*.6,xyz[j+1]*.6-.018,(xyz[j]+.0164)*.6];
      vertex.forEach((x,k)=>{min[k]=Math.min(min[k],x);max[k]=Math.max(max[k],x)});
      positions.push(...vertex);
      normals.push(-n[j+2],n[j+1],n[j]);
    }
    uv.push(...array(a.TEXCOORD_0));
  });
  function pack(values,type,width,limits={}){
    const indices=type==="SCALAR";
    const data=indices?Uint16Array.from(values):Float32Array.from(values);
    const bufferView=append(Buffer.from(data.buffer),indices?34963:34962);
    return out.accessors.push({bufferView,componentType:indices?5123:5126,
      count:data.length/width,type,...limits})-1;
  }
  const attributes={POSITION:pack(positions,"VEC3",3,{min,max}),
    NORMAL:pack(normals,"VEC3",3),TEXCOORD_0:pack(uv,"VEC2",2)};
  const indices=pack(faces,"SCALAR",1);
  const mesh=out.meshes.push({name,primitives:[{attributes,indices,material:0}]})-1;
  out.scenes[0].nodes.push(out.nodes.push({name,mesh})-1);
}
out.images=src.images.map((image,i)=>{
  const v=src.bufferViews[image.bufferView];
  const jpg=execFileSync("magick",["-limit","thread","1","-","-resize",i===1?"256x256>":"512x512>","-strip","-sampling-factor","4:4:4","-quality","86","jpg:-"],
    {input:binary.subarray(v.byteOffset,v.byteOffset+v.byteLength),timeout:30000});
  return {mimeType:"image/jpeg",bufferView:append(jpg)};
});
out.buffers=[{byteLength:size}];
const json=Buffer.from(JSON.stringify(out)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,32);
json.copy(padded);
const words=(...x)=>Buffer.from(new Uint32Array(x).buffer);
fs.writeFileSync("src/assets/sporting.glb",Buffer.concat([
  words(0x46546c67,2,28+padded.length+size,padded.length,0x4e4f534a),padded,words(size,0x004e4942),...chunks
]));
