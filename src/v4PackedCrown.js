import {bighornPartMetadata} from "./v4BighornReviewHorn.js";
// Lossless binary path storage for future archived crowns. Float64 preserves
// exact coordinates; metadata retains taper, palm and damaged tip flags.
const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function encode(bytes){
 let out="";
 for(let i=0;i<bytes.length;i+=3){
  const n=(bytes[i]<<16)|((bytes[i+1]??0)<<8)|(bytes[i+2]??0);
  out+=alphabet[(n>>>18)&63]+alphabet[(n>>>12)&63]+
   (i+1<bytes.length?alphabet[(n>>>6)&63]:"=")+(i+2<bytes.length?alphabet[n&63]:"=");
 }
 return out;
}
function decode(s,length){
 if(typeof s!=="string"||s.length!==Math.ceil(length/3)*4||!/^[A-Za-z0-9+/]*={0,2}$/.test(s))return null;
 const bytes=new Uint8Array(length);let j=0;
 for(let i=0;i<s.length;i+=4){
  const a=alphabet.indexOf(s[i]),b=alphabet.indexOf(s[i+1]),c=s[i+2]==="="?0:alphabet.indexOf(s[i+2]),d=s[i+3]==="="?0:alphabet.indexOf(s[i+3]);
  if([a,b,c,d].some(n=>n<0))return null;
  const n=(a<<18)|(b<<12)|(c<<6)|d;
  if(j<length)bytes[j++]=(n>>>16)&255;if(j<length)bytes[j++]=(n>>>8)&255;if(j<length)bytes[j++]=n&255;
 }
 return encode(bytes)===s?bytes:null;
}
const validPart=p=>!!p&&!!bighornPartMetadata(p)&&[-1,1].includes(p.side)&&typeof p.kind==="string"&&p.kind.length>0&&
 Number.isFinite(p.radius)&&p.radius>0&&(p.tip===undefined||Number.isFinite(p.tip)&&p.tip>=0&&p.tip<=1)&&
 (p.palm===undefined||typeof p.palm==="boolean")&&(p.broken===undefined||typeof p.broken==="boolean");
export function packCrown(parts){
 if(!Array.isArray(parts)||parts.length>100||!Array.from(parts).every(p=>validPart(p)&&
   Array.isArray(p.path)&&p.path.length>=2&&p.path.length<=512&&Array.from(p.path).every(v=>Array.isArray(v)&&v.length===3&&Array.from(v).every(Number.isFinite))))return null;
 const count=parts.reduce((n,p)=>n+p.path.length,0),bytes=new Uint8Array(count*24),view=new DataView(bytes.buffer);
 let offset=0;
 const segments=parts.map(p=>{
  for(const v of p.path)for(const n of v){view.setFloat64(offset,n,true);offset+=8}
  const {path,...meta}=p;
  return {...meta,count:path.length};
 });
 return {version:1,segments,coordinates:encode(bytes)};
}
export function unpackCrown(packed){
 if(packed?.version!==1||!Array.isArray(packed.segments)||packed.segments.length>100||
    !Array.from(packed.segments).every(p=>validPart(p)&&Number.isSafeInteger(p.count)&&p.count>=2&&p.count<=512))return null;
 const length=packed.segments.reduce((n,p)=>n+p.count*24,0),bytes=decode(packed.coordinates,length);
 if(!bytes)return null;
 const view=new DataView(bytes.buffer);let offset=0;
 const parts=packed.segments.map(({count,...meta})=>({...meta,path:Array.from({length:count},()=>Array.from({length:3},()=>{const n=view.getFloat64(offset,true);offset+=8;return n}))}));
 return parts.every(p=>p.path.every(v=>v.every(Number.isFinite)))?parts:null;
}
