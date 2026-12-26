import * as T from "../vendor/three.module.min.js";
const {clamp,smoothstep}=T.MathUtils;

// Cache a small set of vertices on the rim of each sole and the head.
// These guide posture. The final low-pose clearance still uses every vertex.
export function contactRim(indices,position,sole){
 const rim=new Set();
 for(let dy=-1;dy<=(sole?-1:1);dy++){
  for(let k=0;k<9;k++){
   const radius=sole?.65:1;
   const dx=k===8?0:Math.sin(k*Math.PI/4)*radius,dz=k===8?0:Math.cos(k*Math.PI/4)*radius;
   if(!dy&&!dx&&!dz)continue;
   let best=-Infinity,index;
   for(const j of indices){
    const score=dy*position.getY(j)+dx*position.getX(j)+dz*position.getZ(j);
    if(score>best){best=score;index=j}
   }
   if(index===undefined)throw Error("Missing stance surface");
   rim.add(index);
  }
 }
 return [...rim];
}

// Fit a stance to the whole footprint, not the tangent at the centre of
// the animal. Use neutral foot spacing so lifting a leg during a stride
// doesn't rock the body back and forth. Local +X is forward, +Z is left.
export function bankStance(root,legs,soles,position,bodyScale){
 root.updateMatrixWorld(true);
 const feet=legs.map(({foot})=>{
  const p=root.worldToLocal(foot.getWorldPosition(new T.Vector3()));
  p.y=0;
  return p;
 });
 const patches=soles.map(indices=>indices.map(j=>new T.Vector3().fromBufferAttribute(position,j).multiply(bodyScale)));
 const bird=feet.length===2,half=feet.length/2;
 const track=feet[0].z-feet[half].z,span=bird?0:feet[1].x-feet[0].x;
 const gap=new Float64Array(feet.length),p=new T.Vector3();
 return (height,weight)=>{
  const m=root.matrixWorld.elements;
  const angle=root.rotation,roll=angle.x,pitch=angle.z;
  // Bounded rotations followed by a residual for each leg. A
  // straight leg has little spare reach, so bend on the high side.
  for(let pass=0;pass<4;pass++){
   const projection=Math.cos(angle.x)*Math.cos(angle.z)/root.scale.y;
   let high=-Infinity,low=Infinity;
   for(let i=0;i<feet.length;i++){
    gap[i]=Infinity;
    for(const sole of patches[i]){
     p.copy(sole).applyMatrix4(root.matrixWorld);
     gap[i]=Math.min(gap[i],(p.y-height(p.x,p.z))*projection);
    }
    high=Math.max(high,gap[i]);low=Math.min(low,gap[i]);
   }
   if(pass===3||high-low<.002||!weight){
    const blend=weight*smoothstep(high-low,.002,.012);
    for(let i=0;i<feet.length;i++){
     let rise=0;
     if(blend&&high>gap[i]){
      // Solve along the tilted leg axis. On a crest the high hoof and
      // low hoof can be over triangles with very different normals.
      for(const sole of patches[i]){
       p.copy(sole).applyMatrix4(root.matrixWorld);
       const floor=height(p.x,p.z),lift=high/projection-p.y+floor;
       if(lift<=0)continue;
       const limit=bird?.10:.16;
       const gain=m[5]+(floor-height(p.x+limit*m[4],p.z+limit*m[6]))/limit;
       rise=Math.max(rise,Math.min(limit,lift/Math.max(root.scale.y*.6,gain)));
      }
     }
     gap[i]=rise*blend;
    }
    break;
   }
   const lateral=bird?gap[0]-gap[1]:(gap[0]+gap[1]-gap[2]-gap[3])*.5;
   const forward=bird?0:(gap[1]+gap[3]-gap[0]-gap[2])*.5;
   const gain=.8*weight*smoothstep(high-low,.002,.012);
   angle.x=roll+clamp(angle.x-roll+gain*lateral/track,-.24,.24);
   if(!bird)angle.z=pitch+clamp(angle.z-pitch-gain*forward/span,-.22,.22);
   root.updateWorldMatrix(false,false);
  }
  return gap;
 };
}
