// CC BY 4.0 adaptations of assets by daniel.jibi, Bromzii and hendrikReyneke. See assets/README.md.
import * as T from "../vendor/three.module.min.js";
import {bindShotFrame} from "./v4ShotPose.js";
import {groundRig,rollRig,rigInstance,releaseSkin,limb} from "./rig.js";

const {smoothstep,damp,lerp}=T.MathUtils;
function coat(mesh,g,maned){
  const mass=maned?Math.min(1.45,g.mane):1,pigment=maned?smoothstep(mass,.21,.86):-1;
  const {position}=mesh.geometry.attributes;
  // Preserve facial features and shoulder contacts. Scale the male
  // hair envelope around the neck axis as the mane develops.
  if(maned)for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    if(x<.14||y<.45)continue;
    const center=.66+.39*x;
    const edge=smoothstep(x,.15,.46)*(1-smoothstep(x,.7,.94))*smoothstep(y,.45,.65);
    const scale=1+(mass-1)*edge*.39;
    position.setXYZ(i,x,center+(y-center)*scale,z*scale);
  }
  const mat=mesh.material;
  mat.color.setRGB(.9+.04*g.shade,.86+.055*g.shade,.79+.065*g.shade);
  const rare=["Pale","Leucistic","Albino","Melanistic"].indexOf(g.coat);
  const tone=new T.Color(g.maneColor||"#945529");
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fur={value:new T.Vector4(tone.r,tone.g,tone.b,pigment)};
    shader.uniforms.rare={value:rare};
    shader.fragmentShader="uniform vec4 fur; uniform float rare;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      vec2 p=vMapUv;
      vec3 c=diffuseColor.rgb;
      if(fur.a>=0. && p.y<.377 && p.x>.417){
        float lightness=dot(c,vec3(.38,.49,.13));
        vec3 undercoat=vec3(.48,.238,.087)*(.79+lightness*.9);
        c=mix(undercoat,c*(.29+fur.rgb*vec3(3.6,7.,12.)),fur.a);
      }
      if(rare>=0.){
        float l=dot(c,vec3(.32,.54,.14));
        float hair=smoothstep(.015,.086,l);
        if(rare==3.)c*=.055+.14*l;
        else if(rare==0.)c=mix(c,vec3(l*1.4,l*1.06,l*.74),hair*.7);
        else c=mix(rare==2.?vec3(.34,.14,.1):c,vec3(.45,.418,.37)+l*.57,hair);
      }
      diffuseColor.rgb=c;
    `);
  };
}

export const lion=(male,female,scene,spec,boss,g)=>{
  const maned=g.sex!=="Female"&&g.mane>=.44;
  return feline(maned?male:female,scene,g,maned,false);
};
export const cheetah=(asset,scene,spec,boss,g)=>feline(asset,scene,g,false,true);
function feline(asset,scene,g,maned,runner){
  const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,.65,0),1.68),maned?null:scene);
  const length=.45+.55*g.frame,width=.37+.63*g.chest;
  body.scale.set(length,1,width);
  // Young cats grow into their ears, head and paws.
  const young=maned?0:1-smoothstep(g.maturity,.12,.78);
  if(!maned){
    body.getObjectByName("Head").scale.setScalar(1+.12*young);
    for(const name of ["ForeL","ForeR","HindL","HindR"]){
      const paw=body.getObjectByName(name+"Foot");
      paw.scale.set(1+.11*young,1,1+.11*young);
    }
  }
  root.scale.setScalar(g.unit);
  root.add(body);
  scene.add(root);
  const joint=name=>body.getObjectByName(name);
  const mesh=joint("Coat"),meshes=[mesh];
  mesh.castShadow=mesh.receiveShadow=true;
  coat(mesh,g,maned);
  const spine=joint("Spine"),head=joint("Head"),neck=joint("Neck"),tail=joint("Tail"),brush=joint("Brush");
  const ears=[joint("EarL"),joint("EarR")];
  const legs=["HindL","ForeL","HindR","ForeR"].map(name=>limb(joint,name));
  const torso=runner?
    {position:new T.Vector3(.048*length,.724,0),scale:new T.Vector3(.43*length,.213,.176*width)}:
    {position:new T.Vector3(.018*length,.714,0),scale:new T.Vector3(.511*length,.236,.202*width)};
  const shotFrame=bindShotFrame(root,spine,torso);
  function skinZone(part,p){
    if(part===head||ears.includes(part))return "Head";
    if(part===neck&&p.x>.49*length)return "Neck";
    return p.y>.45&&p.y<1.04&&p.x>-.5*length&&p.x<.55*length?"Torso":"Body";
  }
  const rest=spine.position.y,point=new T.Vector3();
  let cycle=0,motion=0,lower=0,drinking=0,watch=0;
  function fieldPose(a,dt,trail,t,height){
    const speed=a.velocity/g.unit,run=smoothstep(speed,1.45,3);
    const stalk=a.stalk&&!a.stalk.rush;
    const stride=runner?.91+1.14*run:.85+.79*run,stance=.63-(runner?.34:.27)*run;
    motion=damp(motion,speed>0?1:0,11,dt);
    lower=damp(lower,stalk?1:a.mode==="rest"?.61:0,5,dt);
    drinking=damp(drinking,a.mode==="drink"||a.mode==="feed"?1:0,4,dt);
    watch=damp(watch,a.mode==="alert"||a.mode==="charge"?1:0,7,dt);
    const prior=cycle;
    cycle+=speed*dt/(stride*length);
    const wave=cycle*2*Math.PI,clock=t+a.phase;
    const dip=motion*(.055-.012*Math.cos(wave*2)+.041*run*Math.sin(wave))+.091*lower+(runner?.164:.113)*drinking;
    spine.position.y=rest-dip;
    for(const [i,leg] of legs.entries()){
      const delay=lerp(i/4,[0,.38,.12,.52][i],run);
      leg.solve((cycle+1-delay)%1,motion,dip,stride,stance,.092+.072*run);
      if(Math.floor(cycle-delay)!==Math.floor(prior-delay))trail.step(a,leg.foot.getWorldPosition(point),t);
    }
    // The sentinel follows the sound with his eyes before turning to leave.
    const cue=a.scentAt===undefined?0:Math.sin(Math.PI*Math.min(1,(t-a.scentAt)/1.7));
    neck.rotation.z=.017*Math.sin(clock*2.4)+.043*motion*Math.sin(2*wave)-.37*lower-.23*run-(runner?1.54-.1*young:maned?1.19:1.44-.145*young)*drinking;
    head.rotation.z=.2*lower+.14*run+.27*drinking+.07*cue;
    head.rotation.y=.28*Math.sin(clock*.79)*(1-motion)*(1-drinking)+.79*cue;
    neck.rotation.y=.27*cue;
    tail.rotation.z=(runner?-.24:maned?-.21:.35)-(runner?.44:maned?.52:.39)*motion+.15*Math.cos(clock*1.55);
    tail.rotation.x=.25*Math.sin(clock*2.16)+(runner?.3*run*Math.cos(wave):0);
    brush.rotation.x=.33*Math.sin(clock*2.16-1.25);
    brush.rotation.z=.15*Math.sin(clock*3)-(runner?-.18:maned?.28:0);
    for(const [i,ear] of ears.entries())ear.rotation.y=(i?1:-1)*(.45*Math.max(0,Math.sin(2.2*clock+i))**8+.28*watch+.6*cue);
    groundRig(a,height);
  }
  root.updateMatrixWorld(true);
  return {root,head,neck,meshes,torso,shotSpine:spine,shotFrame,fieldPose,skinZone,collapse:rollRig,dispose(){
    releaseSkin(mesh);
  }};
}
