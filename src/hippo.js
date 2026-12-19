// Mateus Schwaab's Hippopotamus (CC BY 4.0), see assets/README.md.
// Authoring units are centimeters after the FBX transform. The game uses
// local metres before expression of the individual animal's unit scale.
import * as T from "../vendor/three.module.min.js";
import {rigInstance} from "./rig.js";
import {crown} from "./anatomy.js";

const feet=["BFeet_l_05","FFeet_l_013","BFeet_r_08","FFeet_r_016"];
const v=new T.Vector3();
const damp=T.MathUtils.damp;

export function hippo(asset,scene,spec,boss,g){
  const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,2.45,0),6));
  const joint=name=>body.getObjectByName(name);
  const jaw=joint("HeadJaw_019"),head=joint("Head_018"),neck=joint("Neck_017");
  const width=.5+.5*g.chest, length=.55+.45*g.frame;
  body.scale.set(.0025*width,.0025,.0025*length);
  body.rotation.y=Math.PI/2;
  root.add(body);
  const meshes=[];
  body.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    meshes.push(o);
    o.castShadow=o.receiveShadow=true;
    const mat=o.material;
    mat.metalness=0;
    mat.metalnessMap=null;
    mat.side=T.FrontSide;
    mat.roughness=.84;
    if(mat.normalMap)mat.normalScale.setScalar(.7);
    mat.color.multiplyScalar(.8+.1*g.shade);
    if(g.coat==="Melanistic")mat.color.multiplyScalar(.25);
    if(g.coat==="Pale"||g.coat==="Leucistic"||g.coat==="Albino"){
      // Retain the texture and folds under a lighter, warmer skin tone.
      mat.onBeforeCompile=shader=>{
        shader.uniforms.fade={value:g.coat==="Pale"?.25:.82};
        shader.fragmentShader="uniform float fade;\n"+shader.fragmentShader.replace(
          "#include <map_fragment>",`#include <map_fragment>
          diffuseColor.rgb+=fade*vec3(.58,.36,.32)*smoothstep(.005,.22,dot(diffuseColor.rgb,vec3(.5)));`);
      };
    }
  });
  const mixer=new T.AnimationMixer(body);
  const [idle,gape,scan,walk,run]=asset.animations.map(clip=>mixer.clipAction(clip).setEffectiveWeight(0).play());
  idle.setEffectiveWeight(1);
  mixer.update(0);
  root.updateMatrixWorld(true);

  // Attach once in the closed-jaw frame. The GLB's fixed lower canines
  // were removed. Render one measured pair using the existing tusk curves.
  const crownRoot=crown(root,spec,g,boss);
  crownRoot.scale.setScalar(.01/g.unit);
  const b=.30*(1+.22*(1-g.maturity));
  crownRoot.position.set(.869*length-.59*.72,.724+b*.68,0);
  // Preserve the measured paths through the non-uniform body scale.
  const bind=jaw.matrixWorld.clone().invert();
  crownRoot.updateMatrix();
  crownRoot.matrix.premultiply(bind);
  crownRoot.matrixAutoUpdate=false;
  jaw.add(crownRoot);
  root.scale.setScalar(g.unit);
  scene.add(root);
  const torso={
    position:new T.Vector3(-.22*length,.59,0),
    scale:new T.Vector3(.67*length,.36,.38*width)
  };
  function skinZone(part,p){
    if(/Head|Tongue|Eye/.test(part.name))return "Head";
    if(/Neck/.test(part.name))return "Neck";
    return p.y>.25&&p.x>-.85*length&&p.x<.46*length?"Torso":"Body";
  }
  // Present the jaw and scored tusks in inspections. Field actors start
  // from idle, then show the same threat display in response to alarm.
  function display(){
    idle.setEffectiveWeight(0);
    gape.setEffectiveWeight(1);
    mixer.setTime(1.62);
    root.updateMatrixWorld(true);
  }
  let motion=0, warning=0, glance=0, cycle=0, last=-1;
  function fieldPose(a,dt,trail,t,height){
    const p=root.position;
    if(mixer.time===0){
      idle.time=a.phase%idle.getClip().duration;
      scan.time=a.phase%scan.getClip().duration;
    }
    const speed=a.velocity/g.unit;
    const fast=T.MathUtils.smoothstep(speed,.65,1.7);
    const alert=a.mode==="alert"||a.mode==="charge";
    motion=damp(motion,speed>0?1:0,8,dt);
    warning=damp(warning,alert?.86:0,5,dt);
    glance=damp(glance,a.mode==="watch"?.68:0,3,dt);
    const still=1-motion;
    const threat=warning*(1-motion*.62);
    const calm=still*(1-threat);
    idle.setEffectiveWeight(calm*(1-glance));
    scan.setEffectiveWeight(calm*glance);
    gape.setEffectiveWeight(threat);
    walk.setEffectiveWeight(motion*(1-threat)*(1-fast));
    run.setEffectiveWeight(motion*(1-threat)*fast);
    cycle+=dt*speed/(1.03*length);
    for(const action of [walk,run]){
      action.timeScale=0;
      action.time=(cycle%1)*action.getClip().duration;
    }
    mixer.update(dt);
    const yaw=root.rotation.y, dx=height(p.x+.5,p.z)-height(p.x-.5,p.z);
    const dz=height(p.x,p.z+.5)-height(p.x,p.z-.5);
    root.rotation.order="YXZ";
    root.rotation.x=-Math.atan(dx*Math.sin(yaw)+dz*Math.cos(yaw));
    root.rotation.z=Math.atan(dx*Math.cos(yaw)-dz*Math.sin(yaw));
    a.ground=height(p.x,p.z);
    p.y=a.ground;
    if(a.hurt>0)root.rotation.z+=.067*Math.sin(Math.PI*a.hurt/.42);
    root.updateMatrixWorld(true);
    const step=Math.floor(cycle*4);
    if(speed&&step!==last)trail.step(a,joint(feet[step%4]).getWorldPosition(v),t);
    last=step;
  }
  function collapse(a,dt,height){
    const p=root.position;
    a.fall=(a.fall||0)+dt;
    const r=T.MathUtils.smoothstep(a.fall,0,1.05+.09*Math.sin(a.phase));
    const drift=Math.min(1.5,a.velocity||0)*dt*(1-r);
    p.x+=Math.cos(root.rotation.y)*drift;
    p.z-=Math.sin(root.rotation.y)*drift;
    root.rotation.x=(a.impacts.at(-1).direction[2]>0?1:-1)*r*1.49;
    p.y=0;
    root.updateMatrixWorld(true);
    let base=Infinity;
    for(const mesh of meshes){
      const pos=mesh.geometry.attributes.position;
      for(let i=0;i<pos.count;i+=r===1?1:8){
        mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
        base=Math.min(base,v.y-height(v.x,v.z));
      }
    }
    p.y=-base;
    a.ground=height(p.x,p.z);
    a.settled=r===1;
  }
  root.updateMatrixWorld(true);
  return {root,head,neck,torso,meshes,crownRoot,skinZone,display,fieldPose,collapse,
    dispose(){
      mixer.stopAllAction();
      mixer.uncacheRoot(body);
      for(const o of meshes){
        o.skeleton.dispose();
        o.material.dispose();
        o.geometry.dispose();
      }
      for(const o of crownRoot.children)o.geometry.dispose();
    }
  };
}
