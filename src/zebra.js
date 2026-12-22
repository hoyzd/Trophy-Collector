import {visitorGait,importedGaitDelay} from "./motion.js";
// CC BY 4.0 adaptation of hendrikReyneke's Zebra, Warthog and Wildebeest. See assets/README.md.
import * as T from "../vendor/three.module.min.js";
import {bindShotFrame} from "./v4ShotPose.js";
import {groundRig,rollRig,rigInstance,releaseSkin,limb} from "./rig.js";
import {crown} from "./anatomy.js";
import {randomStream} from "./dna.js";

const {smoothstep,damp,lerp}=T.MathUtils;
function stripes(material,g,boss){
  const rand=randomStream(g.seed+"/stripes");
  material.color.setRGB(.89+.05*g.shade,.88+.045*g.shade,.82+.05*g.shade);
  const mark=new T.Vector4(rand()*5,rand(),boss?1:0,
      ["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"].indexOf(g.coat));
  material.onBeforeCompile=shader=>{
    shader.uniforms.mark={value:mark};
    shader.vertexShader="varying vec3 rest;\n"+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\nrest=position;");
    shader.fragmentShader="varying vec3 rest; uniform vec4 mark;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      vec3 p=vec3(rest.xy,abs(rest.z));
      float trunk=(1.-smoothstep(.32,.53,abs(p.x)))*smoothstep(.45,.62,p.y);
      float value=dot(diffuseColor.rgb,vec3(.33));
      float pigment=smoothstep(.006,.13,value);
      float shade=.5+.5*sin(21.*p.x+mark.x+sin(9.*p.y+mark.x));
      diffuseColor.rgb*=1.+trunk*(shade-.5)*(.21+mark.y*.49)*(1.-pigment);
      float hair=smoothstep(.051,.103,p.y)*(1.-smoothstep(.91,1.015,p.x));
      if(mark.w==1.)diffuseColor.rgb+=.095*hair;
      if(mark.w==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.67,.57),.55*hair);
      if(mark.w==3.)diffuseColor.rgb=mix(vec3(.59,.31,.25),vec3(.69,.64,.57)+diffuseColor.rgb*.22,hair);
      if(mark.w==4.)diffuseColor.rgb*=.065+.05*pigment;
      if(mark.w==5.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.69,.6),
        hair*smoothstep(.48,.58,sin(p.x*9.+mark.x+sin(12.*p.y))+.61*cos(14.*p.z)));
      if(mark.z>0.){
        float stripe=p.x-.18-.048*sin(p.y*16.)+.003*sin(p.y*122.+p.z*76.);
        float fork=min(abs(stripe),abs(stripe+.58*max(0.,.82-p.y)));
        float width=.014*smoothstep(.48,.77,p.y);
        float flash=1.-smoothstep(width*.63,width+fwidth(fork),fork);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.072,.055,.046)+.09*diffuseColor.rgb,flash*trunk*smoothstep(.07,.15,p.z));
      }
    `);
  };
}
// Red Earth carries clay on both shoulders from the bank above the wallow.
function bristles(material,g,boss){
  const rare=["Natural","Pale","Leucistic","Albino","Melanistic"].indexOf(g.coat);
  const tint=[0xffffff,0xdfcdb1,0xb2a28d,0xe7dacf,0x191715][rare]??0xffffff;
  material.color.set(tint).multiplyScalar(1.31+.1*g.shade);
  material.onBeforeCompile=shader=>{
    shader.uniforms.hide={value:new T.Vector3(rare,boss?1:0,randomStream(g.seed+"/mud")()*6)};
    shader.vertexShader="varying vec3 rest;\n"+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\nrest=position;");
    shader.fragmentShader="varying vec3 rest; uniform vec3 hide;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      float hair=smoothstep(.09,.16,rest.y)*(1.-smoothstep(1.06,1.14,rest.x));
      float lum=dot(diffuseColor.rgb,vec3(.333));
      if(hide.x==1.)diffuseColor.rgb+=.092*hair;
      if(hide.x==2.||hide.x==3.)diffuseColor.rgb+=hair*(.13+.27*smoothstep(.013,.16,lum));
      if(hide.x==3.)diffuseColor.rgb+=vec3(.23,.08,.06)*(1.-hair)*smoothstep(.9,1.02,rest.x);
      float bank=.032*sin(19.*rest.x+hide.z)+.028*sin(34.*rest.z)+.009*sin(86.*rest.x);
      float clay=1.-smoothstep(.31,.39,rest.y+bank);
      if(hide.y>0.)clay+=1.-smoothstep(.22,.39,length(rest.xy-vec2(.36,.49))+bank-.76*lum);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.066,.019)*(.26+lum*3.),clamp(clay,0.,1.)*(.25+.58*hide.y));
    `);
  };
}
export function hoofed(asset,scene,spec,boss,g){
  const hog=spec.name==="Warthog",bull=spec.name==="Wildebeest",okapi=spec.name==="Okapi",elk=spec.name==="Elk",giraffe=spec.name==="Giraffe",moose=spec.name==="Moose";
  const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,giraffe?1.1:.65,0),giraffe?2.5:1.65),scene);
  const length=.52+.48*g.frame,width=.44+.56*g.chest;
  body.scale.set(length,1,width);
  root.scale.setScalar(g.unit);
  root.add(body);
  scene.add(root);
  const joint=name=>body.getObjectByName(name);
  const mesh=joint("Coat"),meshes=[mesh];
  mesh.castShadow=mesh.receiveShadow=true;
  if(bull){
    const mat=mesh.material;
    const tint={Albino:0xe8dbcc,Leucistic:0xe7d6b8,Melanistic:0x696c80,Pale:0xf8dfa9};
    mat.color.set(tint[g.coat]??0xffffff).multiplyScalar(1.12+.12*g.shade);
    if(g.coat==="Melanistic")mat.roughness=.65;
    if(["Pale","Leucistic","Albino"].includes(g.coat)){
      const light=g.coat==="Pale"?.07:g.coat==="Albino"?.37:.25;
      mat.onBeforeCompile=shader=>{
        shader.uniforms.lightHair={value:light};
        shader.fragmentShader="uniform float lightHair;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
          #include <map_fragment>
          diffuseColor.rgb+=lightHair*vec3(1.,.92,.8)*smoothstep(.005,.14,diffuseColor.r);
        `);
      };
    }
  }else if(okapi||elk||giraffe||moose){
    const mat=mesh.material;
    const variant=["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"].indexOf(g.coat);
    const seed=randomStream(g.seed+"/"+spec.name)()*6;
    mat.color.setScalar(.92+.09*g.shade);
    mat.onBeforeCompile=shader=>{
      shader.uniforms.variation={value:new T.Vector2(variant,seed)};
      shader.vertexShader="varying vec3 rest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nrest=position;");
      shader.fragmentShader="varying vec3 rest; uniform vec2 variation;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        float hair=smoothstep(.06,.13,rest.y);
        if(variation.x==1.)diffuseColor.rgb+=.09*hair;
        if(variation.x==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.67,.60),.68*hair);
        if(variation.x==3.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.76,.69),.88*hair);
        if(variation.x==4.)diffuseColor.rgb*=.22;
        if(variation.x==5.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.69,.62),hair*smoothstep(.49,.6,sin(rest.x*10.+variation.y+sin(rest.y*13.))+.53*cos(rest.z*16.)));
      `);
    };
  }else (hog?bristles:stripes)(mesh.material,g,boss);
  const spine=joint("Spine"),head=joint("Head"),neck=joint("Neck");
  const neckMid=giraffe?joint("NeckMid"):null;
  const tail=joint("Tail"),brush=joint("Brush"),ears=[joint("EarL"),joint("EarR")];
  const legs=["HindL","ForeL","HindR","ForeR"].map(name=>limb(joint,name));
  let crownRoot;
  if(elk||giraffe||moose){
    root.updateMatrixWorld(true);
    crownRoot=crown(head,spec,g,boss);
    // Convert the measured centimeter paths into root space, then bind
    // the root-space crown to the animated skull without inherited scale.
    // Source cow has no static antlers, including the shed/juvenile states.
    const at=giraffe?new T.Vector3(.817*length,2.075,0):moose?new T.Vector3(.735*length,1.275,0):new T.Vector3(.645*length,1.255,0);
    crownRoot.matrix.copy(head.matrixWorld.clone().invert().multiply(root.matrixWorld)
      .multiply(new T.Matrix4().compose(at,new T.Quaternion(),new T.Vector3().setScalar(.01/g.unit))));
    crownRoot.matrixAutoUpdate=false;
  }else if(hog||bull){
    // Bind in rest space, cancelling body scale so arc lengths stay in cm.
    body.updateMatrixWorld(true);
    crownRoot=crown(head,spec,g,boss);
    crownRoot.scale.setScalar(.01/g.unit);
    if(bull)crownRoot.position.set(.879*length,.84-.17*.82*(1+.22*(1-g.maturity)),0);
    else crownRoot.position.set(1.018*length-.45*.72,.49+.19*.68*(1+.22*(1-g.maturity)),0);
    crownRoot.updateMatrix();
    crownRoot.matrix.premultiply(head.matrixWorld.clone().invert());
    crownRoot.matrixAutoUpdate=false;
  }
  const torso=moose?{position:new T.Vector3(-.02*length,.94,0),scale:new T.Vector3(.50*length,.31,.23*width)}:giraffe?{position:new T.Vector3(-.045*length,1.08,0),scale:new T.Vector3(.39*length,.28,.19*width)}:elk?{position:new T.Vector3(-.012*length,.825,0),scale:new T.Vector3(.46*length,.29,.22*width)}:okapi?{position:new T.Vector3(-.01*length,.85,0),scale:new T.Vector3(.42*length,.27,.21*width)}:hog?{position:new T.Vector3(-.008*length,.65,0),scale:new T.Vector3(.48*length,.256,.228*width)}:{position:new T.Vector3(.027*length,.735,0),scale:new T.Vector3(.49*length,.242,.22*width)};
  const shotFrame=bindShotFrame(root,spine,torso);
  function skinZone(part,p){
    if(part===head||ears.includes(part))return (elk||moose)&&g.length?"Horns":"Head";
    if(part===neck||part===neckMid)return "Neck";
    return p.y>(giraffe?.80:moose?.64:elk||okapi?.58:.47)&&p.x>-.45*length&&p.x<.49*length?"Torso":"Body";
  }
  const rest=spine.position.y,point=new T.Vector3();
  let cycle=0,motion=0,feeding=0,alert=0,drinking=0;
  function fieldPose(a,dt,trail,t,height){
    const speed=Math.max(0,a.velocity||0)/g.unit,gait=visitorGait(spec.type,speed,spec.name),run=gait.run;
    const stride=moose?.76+.49*run:giraffe?.72+.64*run:elk?.68+.54*run:okapi?.65+.48*run:hog?.64+.45*run:bull?.71+.53*run:.76+.55*run,stance=gait.stance;
    motion=damp(motion,speed>0?1:0,10,dt);
    feeding=damp(feeding,a.mode==="graze"&&!a.grazeScan||a.mode==="drink"?1:0,4,dt);
    drinking=damp(drinking,a.mode==="drink"?1:0,4,dt);
    alert=damp(alert,a.mode==="alert"||a.mode==="flee"?1:0,6,dt);
    const prior=cycle;
    cycle+=speed*dt/(stride*length);
    const wave=cycle*2*Math.PI,clock=t+a.phase;
    const dip=motion*(.037-.009*Math.cos(wave*2)+.031*run*Math.sin(wave))+.012*feeding;
    spine.position.y=rest-dip;
    for(const [i,leg] of legs.entries()){
      const delay=importedGaitDelay(i,gait,spec.type);
      leg.solve((cycle+1-delay)%1,motion,dip,stride,stance,.083+.035*gait.trot+.065*run);
      if(Math.floor(cycle-delay)!==Math.floor(prior-delay))trail.step(a,leg.foot.getWorldPosition(point),t);
    }
    if(giraffe){
      // A giraffe browses high foliage and bends its two neck segments
      // farther only while drinking; do not reuse the short-neck graze.
      legs[1].foot.rotation.x=.10*drinking;
      legs[3].foot.rotation.x=-.10*drinking;
    }
    const attention=a.scentAt===undefined?0:Math.sin(Math.PI*Math.min(1,(t-a.scentAt)/1.45));
    neck.rotation.z=(hog?.012:.023)*Math.sin(clock*1.7)+.052*motion*Math.sin(2*wave)-(hog?.61:bull?.842:1.26)*feeding+.093*alert+.16*attention;
    head.rotation.z=(hog?-.03:bull?.706:.74)*feeding+.027*Math.cos(clock*2.1)-.075*alert;
    if(giraffe){
      neck.rotation.z=.06*Math.sin(clock*1.7)+.09*feeding-.83*drinking+.05*alert;
      neckMid.rotation.z=.14*feeding-.56*drinking+.03*Math.sin(clock*1.2);
      head.rotation.z=-.19*feeding-.17*drinking+.03*Math.cos(clock*2.1);
    }
    head.rotation.y=.21*Math.sin(clock*.88)*(1-motion)*(1-feeding)+.57*attention;
    if(bull&&attention>0){
      const shake=attention*Math.sin((t-a.scentAt)*12);
      head.rotation.y+=.37*shake;
      head.rotation.x=.22*shake;
    }else if(bull)head.rotation.x=0;
    tail.rotation.z=moose?.08*Math.sin(clock*3)-.06*run:giraffe?.12*Math.sin(clock*3)-.16*run:elk?.10*Math.sin(clock*3)-.10*run:okapi?.12*Math.sin(clock*3)-.20*run:bull?.16*Math.sin(clock*3)-.54*run:hog?.15*Math.sin(5*clock)-2.24*run-.15*alert:.43+.18*Math.sin(clock*2.7)-.41*motion;
    tail.rotation.x=.25*Math.sin(clock*3.6);
    brush.rotation.x=.34*Math.sin(clock*3.6-1.1);
    for(const [i,ear] of ears.entries())ear.rotation.y=(i?1:-1)*(.37*Math.max(0,Math.sin(2.8*clock+i))**10+.22*alert+.76*attention);
    groundRig(a,height);
  }
  tail.rotation.z=hog||bull||okapi||elk||giraffe||moose?0:.49;
  root.updateMatrixWorld(true);
  return {root,head,neck,crownRoot,meshes,torso,shotSpine:spine,shotFrame,fieldPose,skinZone,collapse:rollRig,dispose(){
    for(const o of crownRoot?.children??[])o.geometry.dispose();
    releaseSkin(mesh);
  }};
}
