import {fieldCoordinate,fieldView} from "./v4FieldScale.js";
// Match the nonuniform terrain grid's two triangles rather than tracing
// against an unrelated smooth height function.
const axis=Array.from({length:241},(_,i)=>fieldCoordinate(i-120));
function cell(v){
 if(v<=axis[0])return [axis[0],axis[1],0];
 if(v>=axis.at(-1))return [axis.at(-2),axis.at(-1),1];
 let lo=0,hi=240;
 while(hi-lo>1){const mid=(hi+lo)>>1;if(axis[mid]<=v)lo=mid;else hi=mid;}
 return [axis[lo],axis[hi],(v-axis[lo])/(axis[hi]-axis[lo])];
}
export function renderedFieldHeight(height,x,z){
 const [x0,x1,u]=cell(x),[z0,z1,v]=cell(z);
 const a=height(x0,z0),b=height(x0,z1),d=height(x1,z0);
 return u+v<=1?a+u*(d-a)+v*(b-a):height(x1,z1)+(1-u)*(b-height(x1,z1))+(1-v)*(d-height(x1,z1));
}
// Sample the physical terrain along a line of sight. Leave a small endpoint
// margin for the inspected footprint or the body standing on the terrain.
export function terrainOccludes(height,origin,direction,distance){
 if(!Number.isFinite(distance)||distance<=.1)return false;
 const horizontal=Math.hypot(direction.x,direction.z);
 const step=Math.min(2,Math.max(.5,1/Math.max(horizontal,.1)));
 for(let t=.15;t<distance-.06;t+=step){
  const x=origin.x+direction.x*t,z=origin.z+direction.z*t;
  if(Math.abs(x)>fieldView.groundHalf||Math.abs(z)>fieldView.groundHalf)continue;
  if(origin.y+direction.y*t<height(x,z)-.035)return true;
 }
 return false;
}
