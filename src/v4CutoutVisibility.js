// Staged tree billboards contain real opaque bark/leaf pixels and transparent
// gaps. Match visual cover to the existing material, not the cardboard quad.
// Cached local texture alpha is shared across every instance and field.
const imageMasks=new WeakMap();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function sampleCutoutAlpha(mask,u,v){
 if(!mask||!Number.isInteger(mask.width)||!Number.isInteger(mask.height)||mask.width<1||mask.height<1||mask.alpha?.length!==mask.width*mask.height||![u,v].every(Number.isFinite))return null;
 const {width:w,height:h,alpha}=mask,x=clamp(u*w-.5,0,w-1),y=clamp(v*h-.5,0,h-1);
 const a=Math.floor(x),b=Math.floor(y),c=Math.min(w-1,a+1),d=Math.min(h-1,b+1),fx=x-a,fy=y-b;
 return ((alpha[b*w+a]*(1-fx)+alpha[b*w+c]*fx)*(1-fy)+(alpha[d*w+a]*(1-fx)+alpha[d*w+c]*fx)*fy)/255;
}
function imageMask(image){
 if(!image||typeof image!=="object")return null;
 if(imageMasks.has(image))return imageMasks.get(image);
 const width=image.naturalWidth??image.width,height=image.naturalHeight??image.height;
 if(!width||!height||!globalThis.document)return null;
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 let result=null;
 try{
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,width,height);
  const rgba=ctx.getImageData(0,0,width,height).data,alpha=new Uint8Array(width*height);
  for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3];
  result={width,height,alpha};
 }catch{/* local texture unavailable; retain existing physical cover */}
 imageMasks.set(image,result);
 return result;
}
export function cutoutIntersectionOpaque(hit){
 const material=hit?.object?.material,map=material?.map;
 if(!map||!hit?.uv||!(material.alphaTest>0))return false;
 const mask=imageMask(map.image);
 if(!mask)return false;
 if(map.matrixAutoUpdate)map.updateMatrix();
 const uv=hit.uv.clone();map.transformUv(uv);
 const alpha=sampleCutoutAlpha(mask,uv.x,uv.y);
 return alpha!==null&&alpha*(material.opacity??1)>=material.alphaTest;
}
export function cutoutOccludes(ray,cards){
 return cards.length>0&&ray.intersectObjects(cards,false).some(cutoutIntersectionOpaque);
}
