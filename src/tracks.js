import * as T from "../vendor/three.module.min.js";
import {sound} from "./audio.js";

// Witnesses originate only from the actual visible instanced mark reader.
// The public mark shape stays backward compatible for ordinary clue display;
// consumers that settle campaign evidence must consume its one-use identity.
const trackWitnesses=new WeakMap();
export function consumeTrackEvidence(mark){
 const proof=trackWitnesses.get(mark);
 if(!proof)return null;
 trackWitnesses.delete(mark);
 return proof;
}
const siteIndex=n=>Number.isSafeInteger(n)&&n>=0&&n<6;
const visibleLayer=o=>{for(;o;o=o.parent)if(o.visible===false)return false;return true;};

// One instanced draw call. Reuse slots, fading to the terrain before expiry.
export function tracks(scene,terrain,audioCue=null){
  const effects=atmosphere(scene);
  const limit=144,slots=[],dummy=new T.Object3D();
  const batch=new T.InstancedMesh(new T.CircleGeometry(1,9),new T.MeshBasicMaterial(),limit);
  let cursor=0,nextSound=0;
  batch.count=0;
  batch.frustumCulled=false;
  scene.add(batch);
  function add(t,x,z,yaw,r,w,color,duration,ripple=false,identity=null){
    const i=cursor++%limit;
    slots[i]={x,z,yaw,r,w,t,duration,ripple,color,identity};
    batch.setColorAt(i,new T.Color(color));
    batch.instanceColor.needsUpdate=true;
    batch.count=slots.length;
  }
  return {
    step(a,p,t){
      const {x,z}=p,wet=terrain.water(x,z),yaw=a.root.rotation.y;
      const kind=wet?"splash":"step";
      const cue=audioCue?audioCue(p,kind):{volume:Math.min(1,5/Math.hypot(x,z)),pan:0};
      if(t>nextSound&&cue.volume>.001){
        sound(kind,cue.volume,a.spec.size,undefined,cue.pan);
        nextSound=t+.16;
      }
      const r=Math.min(.15,a.root.scale.x*.066);
      const actualSite=siteIndex(terrain.habitat?.site)?terrain.habitat.site:siteIndex(a.record?.trip?.site)?a.record.trip.site:undefined;
      const identity=a.record?.seed&&a.spec?.name?{animalId:a.record.seed,species:a.spec.name,site:actualSite}:null;
      if(wet || a.velocity>2)effects.puff(p,t,wet?"water":"dust");
      if(wet)add(t,x,z,yaw,r,r,0xbcd9bf,.46,true);
      else if(a.spec.horn||a.spec.type==="pig"){
        for(const side of [-1,1])add(t,x+side*r*.38*Math.sin(yaw),z+side*r*.38*Math.cos(yaw),yaw,r,r*.31,0x554332,29,false,identity);
      }else add(t,x,z,yaw,r*1.1,r*.85,0x504335,21,false,identity);
      if(a.bleed>0)add(t,x+.12*Math.sin(t*52),z+.06*Math.cos(t*61),yaw,.02+.002*a.bleed,.025,0x611e18,38);
    },
    read(camera,t,occlusion=false){
      // Read only evidence under the binoculars. Never reveal a live position.
      let best=.28, found;
      const v=new T.Vector3(),origin=occlusion?camera.getWorldPosition(new T.Vector3()):null;
      for(const s of slots){
        if(t-s.t>=s.duration || s.ripple)continue;
        v.set(s.x,terrain.height(s.x,s.z)+.018,s.z);
        if(origin){const direction=v.clone().sub(origin),distance=direction.length();if(distance<=0||terrain.blocked(new T.Raycaster(origin,direction.normalize()),Math.max(0,distance-.04)))continue;}
        v.project(camera);
        const d=Math.hypot(v.x,v.y);
        if(v.z>=1 || v.z< -1 || d>=best)continue;
        best=d;
        found=s;
      }
      if(!found)return "";
      const kind=found.color===0x611e18?"Blood sign":"Hoofprints";
      return kind+" · "+(t-found.t<10?"Fresh":"Fading")+" · "+(Math.cos(found.yaw)>0?"Right →":"← Left");
    },
    readEvidence(camera,t){
      if(!camera?.isCamera||!Number.isFinite(t)||t<0||batch.parent!==scene||!visibleLayer(batch))return null;
      let best=.28,found,foundDistance;
      const v=new T.Vector3(),direction=new T.Vector3(),ray=new T.Raycaster();
      const origin=camera.getWorldPosition(new T.Vector3());
      for(const s of slots){
        if(!s.identity||s.ripple||s.color===0x611e18||t<s.t||t-s.t>=Math.min(10,s.duration)||
           !Number.isFinite(s.drawnAt)||s.drawnAt<s.t||s.drawnAt>t)continue;
        v.set(s.x,terrain.height(s.x,s.z)+.035,s.z);
        direction.copy(v).sub(origin);const distance=direction.length();
        if(distance<=0)continue;
        ray.set(origin,direction.normalize());
        if(terrain.blocked(ray,Math.max(0,distance-.04)))continue;
        v.project(camera);const d=Math.hypot(v.x,v.y);
        if(v.z< -1||v.z>=1||d>=best)continue;
        best=d;found=s;foundDistance=distance;
      }
      if(!found)return null;
      const {animalId,species,site}=found.identity,mark=Object.freeze({animalId,species,ageSeconds:t-found.t});
      trackWitnesses.set(mark,Object.freeze({version:1,animalId,species,...(siteIndex(site)?{site}:{}),
        x:found.x,z:found.z,laidAt:found.t,drawnAt:found.drawnAt,readAt:t,distanceM:foundDistance,clear:true}));
      return mark;
    },
    update(t,dt,herd){
      effects.update(t,dt,herd);
      slots.forEach((s,i)=>{
        const age=(t-s.t)/s.duration;
        if(age>=0&&age<1)s.drawnAt=t;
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

// Small fixed particle pool shared by winter breath, dry footfalls and splashes.
export function atmosphere(scene){
  const count=64,positions=new T.BufferAttribute(new Float32Array(count*3).fill(-1000),3);
  const colors=new T.BufferAttribute(new Float32Array(count*3),3);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",positions);geometry.setAttribute("color",colors);
  const cloud=new T.Points(geometry,new T.PointsMaterial({vertexColors:true,transparent:true,opacity:.29,size:.066,depthWrite:false}));
  cloud.frustumCulled=false;
  scene.add(cloud);
  let cursor=0;
  const particles=[];
  function puff(p,t,kind){
    for(let j=0;j<5;j++){
      const i=cursor++%count;
      positions.setXYZ(i,p.x+Math.random()*.09,p.y+.025,p.z+Math.random()*.07);
      colors.setXYZ(i,...(kind==="dust"?[.85,.56,.26]:[.85,.93,.97]));
      const splash=kind==="water";
      particles[i]={until:t+(splash?.29:.56),dx:Math.random()*.42-.13,dy:splash?.91:Math.random()*.28,dz:Math.random()*.38-.19,splash};
    }
    colors.needsUpdate=true;
  }
  const nose=new T.Vector3();
  return {puff,update(t,dt,herd){
    for(const a of herd){
      if(a.spec.type!=="deer"||a.genes.month>1&&a.genes.month<11||a.mode==="down")continue;
      if((a.breath??0)>t)continue;
      a.breath=t+1.8+a.temper*1.2;
      nose.set(a.jaw,-.08,0);
      a.head.localToWorld(nose);
      puff(nose,t,"breath");
    }
    particles.forEach((p,i)=>{
      if(!p)return;
      if(p.until<t){
        positions.setXYZ(i,0,-1000,0);
        particles[i]=null;
      }else{
        if(p.splash)p.dy-=dt*5;
        positions.setXYZ(i,positions.getX(i)+p.dx*dt,positions.getY(i)+p.dy*dt,positions.getZ(i)+p.dz*dt);
      }
    });
    positions.needsUpdate=true;
  }};
}
