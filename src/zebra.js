// CC BY 4.0 adaptation of hendrikReyneke's Zebra. See assets/README.md.
import * as T from "../vendor/three.module.min.js";
import {groundRig,rollRig,rigInstance,limb} from "./rig.js";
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
export function zebra(asset,scene,spec,boss,g){
  const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,.65,0),1.65));
  const length=.52+.48*g.frame,width=.44+.56*g.chest;
  body.scale.set(length,1,width);
  root.scale.setScalar(g.unit);
  root.add(body);
  scene.add(root);
  const joint=name=>body.getObjectByName(name);
  const mesh=joint("Coat"),meshes=[mesh];
  mesh.castShadow=mesh.receiveShadow=true;
  stripes(mesh.material,g,boss);
  const spine=joint("Spine"),head=joint("Head"),neck=joint("Neck");
  const tail=joint("Tail"),brush=joint("Brush"),ears=[joint("EarL"),joint("EarR")];
  const legs=["HindL","ForeL","HindR","ForeR"].map(name=>limb(joint,name));
  const torso={position:new T.Vector3(.027*length,.735,0),scale:new T.Vector3(.49*length,.242,.22*width)};
  function skinZone(part,p){
    if(part===head||ears.includes(part))return "Head";
    if(part===neck)return "Neck";
    return p.y>.47&&p.x>-.45*length&&p.x<.49*length?"Torso":"Body";
  }
  const rest=spine.position.y,point=new T.Vector3();
  let cycle=0,motion=0,feeding=0,alert=0;
  function fieldPose(a,dt,trail,t,height){
    const speed=a.velocity/g.unit,run=smoothstep(speed,.89,2.3);
    const stride=.76+.55*run,stance=.62-.22*run;
    motion=damp(motion,speed>0?1:0,10,dt);
    feeding=damp(feeding,a.mode==="graze"||a.mode==="drink"?1:0,4,dt);
    alert=damp(alert,a.mode==="alert"||a.mode==="flee"?1:0,6,dt);
    const prior=cycle;
    cycle+=speed*dt/(stride*length);
    const wave=cycle*2*Math.PI,clock=t+a.phase;
    const dip=motion*(.037-.009*Math.cos(wave*2)+.031*run*Math.sin(wave))+.012*feeding;
    spine.position.y=rest-dip;
    for(const [i,leg] of legs.entries()){
      const delay=lerp(i/4,[0,.29,.14,.44][i],run);
      leg.solve((cycle+1-delay)%1,motion,dip,stride,stance,.083+.065*run);
      if(Math.floor(cycle-delay)!==Math.floor(prior-delay))trail.step(a,leg.foot.getWorldPosition(point),t);
    }
    const attention=a.scentAt===undefined?0:Math.sin(Math.PI*Math.min(1,(t-a.scentAt)/1.45));
    neck.rotation.z=.023*Math.sin(clock*1.7)+.052*motion*Math.sin(2*wave)-1.26*feeding+.093*alert+.16*attention;
    head.rotation.z=.74*feeding+.027*Math.cos(clock*2.1)-.075*alert;
    head.rotation.y=.21*Math.sin(clock*.88)*(1-motion)*(1-feeding)+.57*attention;
    tail.rotation.z=.43+.18*Math.sin(clock*2.7)-.41*motion;
    tail.rotation.x=.25*Math.sin(clock*3.6);
    brush.rotation.x=.34*Math.sin(clock*3.6-1.1);
    for(const [i,ear] of ears.entries())ear.rotation.y=(i?1:-1)*(.37*Math.max(0,Math.sin(2.8*clock+i))**10+.22*alert+.76*attention);
    groundRig(a,height);
  }
  tail.rotation.z=.49;
  root.updateMatrixWorld(true);
  return {root,head,neck,meshes,torso,fieldPose,skinZone,collapse:rollRig,dispose(){
    mesh.material.dispose();
    mesh.skeleton.dispose();
    mesh.geometry.dispose();
  }};
}
