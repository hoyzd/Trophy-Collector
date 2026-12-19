// ELEPHANT by onderonvermez, CC BY 4.0. Rig and adaptations in assets/README.md.
import * as T from "../vendor/three.module.min.js";
import {groundRig,rollRig,rigInstance} from "./rig.js";
import {crown} from "./anatomy.js";

const {damp,smoothstep,clamp}=T.MathUtils;
const tau=2*Math.PI;

// Solve in the animal's sagittal plane, before terrain and genetic scales.
// Opposite knee bends for the front and rear legs. Restore level soles in stance.
function limb(joint,name){
  const upper=joint(name),knee=joint(name+"Knee"),foot=joint(name+"Foot");
  const a=knee.position,b=foot.position;
  const first=a.length(),second=b.length(),sign=name.startsWith("Fore")?1:-1;
  const hip=Math.atan2(a.x,-a.y),shin=Math.atan2(b.x,-b.y);
  const homeX=a.x+b.x,homeY=a.y+b.y;
  function solve(phase,weight,dip,stride){
    const swing=Math.max(0,(phase-.6)/.4);
    const sweep=swing?smoothstep(swing,0,1):1-phase/.6;
    const lift=Math.sin(Math.PI*swing)**2*weight;
    const x=homeX+(sweep-.5)*stride*.6*weight;
    const y=homeY+dip+.104*lift;
    const reach=Math.min(first+second,Math.hypot(x,y));
    const bend=sign*Math.acos(clamp((reach*reach-first*first-second*second)/(2*first*second),-1,1));
    const turn=Math.atan2(x,-y)-Math.atan2(second*Math.sin(bend),first+second*Math.cos(bend));
    upper.rotation.z=turn-hip;
    knee.rotation.z=bend-shin+hip;
    foot.rotation.z=shin-turn-bend-.22*lift;
  }
  return {solve,foot};
}

export function elephant(asset,scene,spec,boss,g){
  const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(.3,.75,0),1.8));
  const width=.5+.5*g.chest,length=.55+.45*g.frame;
  body.scale.set(length,1,width);
  root.add(body);
  const meshes=[];
  body.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    meshes.push(o);
    o.castShadow=o.receiveShadow=true;
    const m=o.material;
    m.side=T.FrontSide;
    if(!m.map){
      m.roughness=.17;
      m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`
          vec3 sky=reflect(-normalize(vViewPosition),normal);
          outgoingLight+=vec3(.06,.08,.1)*smoothstep(.3,.95,sky.y)+
            vec3(.7)*pow(max(0.,dot(sky,normalize(vec3(.35,.6,1.)))),55.);
          #include <opaque_fragment>`);
      };
      m.color.set(g.coat==="Albino"?0x7a4037:0x211811);
      return;
    }
    m.roughness=.91;
    // Keep the delta cow's warmer dust and the forest bull's slate tones.
    const cool=boss&&g.sex==="Male";
    m.color.set(cool?0xa7c0d8:0xbac7d5).multiplyScalar(.85+.09*g.shade);
    if(g.coat==="Melanistic")m.color.multiplyScalar(.21);
    if(["Albino","Leucistic","Pale"].includes(g.coat)){
      m.onBeforeCompile=shader=>{
        shader.uniforms.fade={value:g.coat==="Pale"?.21:.72};
        shader.fragmentShader="uniform float fade;\n"+shader.fragmentShader.replace(
          "#include <map_fragment>",`#include <map_fragment>
          diffuseColor.rgb+=fade*vec3(.65,.51,.46)*smoothstep(.006,.25,dot(diffuseColor.rgb,vec3(.6)));`);
      };
    }
  });
  const joint=name=>body.getObjectByName(name);
  const spine=joint("Spine"),head=joint("Head"),neck=joint("Neck"),tail=joint("Tail"),brush=joint("Brush");
  const ears=[joint("EarL"),joint("EarR")];
  const trunk=Array.from({length:6},(_,i)=>joint("Trunk"+i));
  const legs=["HindL","ForeL","HindR","ForeR"].map(name=>limb(joint,name));
  const rest=spine.position.y,contact=new T.Vector3();
  const torso={position:new T.Vector3(-.13*length,.96,0),scale:new T.Vector3(.66*length,.405,.37*width)};

  // Counter the body's nonuniform scaling so the measured ivory keeps its arc.
  root.updateMatrixWorld(true);
  const crownRoot=crown(root,spec,g,boss);
  crownRoot.scale.setScalar(.01/g.unit);
  crownRoot.position.set(1.034*length-.42*.74,.891+.286*(1+.22*(1-g.maturity))*.59,0);
  crownRoot.updateMatrix();
  crownRoot.matrix.premultiply(head.matrixWorld.clone().invert());
  crownRoot.matrixAutoUpdate=false;
  head.add(crownRoot);
  root.scale.setScalar(g.unit);
  scene.add(root);
  root.updateMatrixWorld(true);
  function skinZone(part,p){
    if(/Head|Ear/.test(part.name))return "Head";
    if(part===neck)return "Neck";
    return p.y>.56&&p.x>-.77*length&&p.x<.53*length?"Torso":"Body";
  }

  let cycle=0,motion=0,warning=0,reach=0,time=0;
  function fieldPose(a,dt,trail,t,height){
    time+=dt;
    const clock=time+a.phase,speed=a.velocity/g.unit;
    const stride=.86+.22*smoothstep(speed,.52,1.9);
    motion=damp(motion,speed>0?1:0,9,dt);
    warning=damp(warning,["alert","charge","flee"].includes(a.mode)?1:0,4,dt);
    reach=damp(reach,["graze","drink"].includes(a.mode)?1:0,3,dt);
    const previous=cycle;
    cycle+=dt*speed/(stride*length);
    const wave=cycle*tau;
    const dip=motion*(.073-.013*Math.cos(2*wave));
    spine.position.y=rest-dip;
    for(const [i,leg] of legs.entries())leg.solve((cycle+1-i/4)%1,motion,dip,stride);
    neck.rotation.z=.019*(1-reach)*Math.sin(clock*1.6)+.028*motion*Math.sin(2*wave)+.075*warning-.077*reach;
    head.rotation.y=.07*Math.sin(clock*.91)*(1-motion);
    head.rotation.z=.058*warning-.033*reach;
    // The survey is a short wind check. Lift the base first, then uncurl
    // the tip, carrying the motion down the chain before relaxing.
    const sniff=a.scentAt===undefined?0:t-a.scentAt;
    for(const [i,bone] of trunk.entries()){
      bone.rotation.x=.039*Math.sin(clock*1.54-i*.54)+.045*motion*Math.sin(wave-i*.4);
      bone.rotation.z=.035*(1-reach)*Math.sin(clock*1.03-i*.45)+warning*(i<2?-.27:.27)+
        (i>1?-.2*motion:0);
      if(sniff>0){
        const u=clamp((sniff-i*.085)/3,0,1);
        bone.rotation.z+=(i<3?.4:.56)*Math.sin(Math.PI*u)**2;
      }
    }
    for(const [i,ear] of ears.entries()){
      const flap=Math.max(0,Math.sin(clock*2.14+i*.38))**6;
      ear.rotation.y=(i?1:-1)*(.26*flap+.36*warning);
    }
    tail.rotation.x=.18*Math.sin(clock*2.4);
    brush.rotation.x=.26*Math.sin(clock*2.4-1);
    groundRig(a,height);
    const step=Math.floor(cycle*4);
    if(step!==Math.floor(previous*4))trail.step(a,legs[step%4].foot.getWorldPosition(contact),t);
  }
  return {root,head,neck,torso,meshes,crownRoot,skinZone,fieldPose,collapse:rollRig,
    dispose(){
      for(const o of meshes){
        o.skeleton.dispose();
        o.material.dispose();
        o.geometry.dispose();
      }
      for(const o of crownRoot.children)o.geometry.dispose();
    }
  };
}
