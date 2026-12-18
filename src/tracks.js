import * as T from "../vendor/three.module.min.js";
import {sound} from "./audio.js";

// One instanced draw call. Reuse slots, fading to the terrain before expiry.
export function tracks(scene,terrain){
  const limit=144,slots=[],dummy=new T.Object3D();
  const batch=new T.InstancedMesh(new T.CircleGeometry(1,9),new T.MeshBasicMaterial(),limit);
  let cursor=0,nextSound=0;
  batch.count=0;
  batch.frustumCulled=false;
  scene.add(batch);
  function add(t,x,z,yaw,r,w,color,duration,ripple=false){
    const i=cursor++%limit;
    slots[i]={x,z,yaw,r,w,t,duration,ripple};
    batch.setColorAt(i,new T.Color(color));
    batch.instanceColor.needsUpdate=true;
    batch.count=slots.length;
  }
  return {
    step(a,p,t){
      const {x,z}=p,wet=terrain.water(x,z),yaw=a.root.rotation.y;
      const volume=Math.min(1,5/Math.hypot(x,z));
      if(t>nextSound){
        sound(wet?"splash":"step",volume,a.spec.size);
        nextSound=t+.16;
      }
      const r=Math.min(.15,a.root.scale.x*.066);
      if(wet)add(t,x,z,yaw,r,r,0xbcd9bf,.46,true);
      else if(a.spec.horn||a.spec.type==="pig"){
        for(const side of [-1,1])add(t,x+side*r*.38*Math.sin(yaw),z+side*r*.38*Math.cos(yaw),yaw,r,r*.31,0x554332,29);
      }else add(t,x,z,yaw,r*1.1,r*.85,0x504335,21);
      if(a.bleed>0)add(t,x+.12*Math.sin(t*52),z+.06*Math.cos(t*61),yaw,.02+.002*a.bleed,.025,0x611e18,38);
    },
    update(t){
      slots.forEach((s,i)=>{
        const age=(t-s.t)/s.duration;
        const size=age>=1?0:s.ripple?.5+2*age:Math.min(1,(1-age)*3);
        dummy.position.set(s.x,terrain.height(s.x,s.z)+(s.ripple?.028:.018),s.z);
        dummy.rotation.set(-Math.PI/2,0,s.yaw);
        dummy.scale.set(size*s.r,size*s.w,1);
        dummy.updateMatrix();
        batch.setMatrixAt(i,dummy.matrix);
      });
      batch.instanceMatrix.needsUpdate=true;
    }
  };
}
