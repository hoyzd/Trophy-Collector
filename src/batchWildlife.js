// Draft CC0 wildlife rigs. Each asset uses measured native landmarks,
// individual genetic transforms, and independently owned skeleton poses.
import * as T from "../vendor/three.module.min.js";
import {rigInstance,releaseSkin,limb,groundRig,rollRig} from "./rig.js";
import {crown} from "./anatomy.js";
import {formation} from "./trophy.js";
import {randomStream} from "./dna.js";
const {smoothstep,damp,lerp}=T.MathUtils;
const profiles={
 Buffalo:{center:[0,.68,0],scale:[.51,.31,.27],stride:.66,head:[.66,.94,0]},
 Leopard:{center:[0,.82,.10],scale:[.49,.26,.24],stride:.85},
 Crocodile:{center:[0,.58,0],scale:[.75,.30,.42],stride:.38},
 Ostrich:{center:[0,.82,0],scale:[.49,.28,.30],stride:.87},
 Bushpig:{center:[0,.57,0],scale:[.46,.26,.17],stride:.58,head:[.55,.40,0]}
};
export function batchAnimal(asset,scene,spec,boss,g){
 const name=spec.name,cfg=profiles[name],bird=name==="Ostrich",croc=name==="Crocodile",cat=name==="Leopard",buff=name==="Buffalo",pig=name==="Bushpig";
 const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(...cfg.center),croc?3.2:2.1),scene);
 const length=.53+.47*g.frame,width=.45+.55*g.chest;
 body.scale.set(length,1,width);root.scale.setScalar(g.unit);root.add(body);scene.add(root);
 const joint=n=>body.getObjectByName(n);
 const mesh=joint("Coat"),meshes=[mesh];mesh.castShadow=mesh.receiveShadow=true;
 const spine=joint("Spine"),neck=joint("Neck"),head=joint("Head"),mid=joint("NeckMid"),jaw=joint("Jaw"),tail=joint("Tail"),tailMid=joint("TailMid"),brush=joint("Brush");
 const ears=[joint("EarL"),joint("EarR")].filter(Boolean);
 const names=bird?["HindL","HindR"]:["HindL","ForeL","HindR","ForeR"];
 const legs=names.map(n=>croc?{upper:joint(n),knee:joint(n+"Knee"),foot:joint(n+"Foot")}:limb(joint,n));
 const material=mesh.material,variant=["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"].indexOf(g.coat);
 material.color.setScalar(.93+.08*g.shade);
 material.onBeforeCompile=shader=>{
   shader.uniforms.variant={value:new T.Vector2(variant,randomStream(g.seed+"/new-coat")()*6)};
   shader.uniforms.femaleBird={value:bird&&g.sex==="Female"?1:0};
   shader.uniforms.bushpig={value:pig?1:0};
   shader.uniforms.speciesArt={value:new T.Vector2(buff?1:0,cat?1:0)};
   shader.vertexShader="varying vec3 rest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nrest=position;");
   shader.fragmentShader="varying vec3 rest;uniform vec2 variant;uniform float femaleBird;uniform float bushpig;uniform vec2 speciesArt;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
    #include <map_fragment>
    float hair=smoothstep(.07,.18,rest.y);
    if(bushpig>0.){
      float bristle=.5+.5*sin(rest.x*130.+sin(rest.y*80.)+rest.z*94.);
      float mask=smoothstep(.40,.52,rest.x)*smoothstep(.42,.68,rest.y);
      float light=dot(diffuseColor.rgb,vec3(.32,.48,.20));
      diffuseColor.rgb=mix(vec3(.31,.16,.085)*(.65+light*1.25),vec3(.40,.30,.22)*(.65+light*1.2),mask)*(.83+.27*bristle);
    }
    if(speciesArt.x>0.){
      float crownPatch=smoothstep(.55,.73,rest.x)*smoothstep(.83,.98,rest.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.39,.32,.27),crownPatch*.76);
    }
    if(speciesArt.y>0.){
      float l=dot(diffuseColor.rgb,vec3(.32,.54,.14));
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.73+.42*smoothstep(.05,.28,l)),.65);
    }
    if(femaleBird>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.235,.19)+diffuseColor.rgb*.42,smoothstep(.5,.68,rest.y)*(1.-smoothstep(1.02,1.23,rest.y)));
    if(variant.x==1.)diffuseColor.rgb+=.08*hair;
    if(variant.x==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.67,.58),.62*hair);
    if(variant.x==3.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.76,.69),.82*hair);
    if(variant.x==4.)diffuseColor.rgb*=.20;
    if(variant.x==5.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.69,.60),hair*smoothstep(.49,.6,sin(rest.x*10.+variant.y+sin(rest.y*13.))+.53*cos(rest.z*16.)));
   `);
 };
 let crownRoot;
 if(buff||pig){
   root.updateMatrixWorld(true);crownRoot=crown(head,spec,g,boss);
   const parts=formation(spec,g).filter(p=>["Horn","Tusk"].includes(p.kind));
   const socket=new T.Vector3(cfg.head[0]*length,cfg.head[1],0);
   // Align the centroid of the actual measured roots with the donor skull.
   // Translation preserves every measured length and spread.
   const center=new T.Vector3();
   if(parts.length){for(const p of parts)center.add(new T.Vector3(...p.path[0]));center.multiplyScalar(.01/(parts.length*g.unit));}
   const offset=socket.clone().sub(center);
   crownRoot.matrix.copy(head.matrixWorld.clone().invert().multiply(root.matrixWorld).multiply(new T.Matrix4().compose(offset,new T.Quaternion(),new T.Vector3().setScalar(.01/g.unit))));
   crownRoot.userData.socket=socket.toArray();
   crownRoot.matrixAutoUpdate=false;
 }
 const torso={position:new T.Vector3(cfg.center[0]*length,cfg.center[1],cfg.center[2]),scale:new T.Vector3(cfg.scale[0]*length,cfg.scale[1],cfg.scale[2]*width)};
 function skinZone(part,p){
   if(part===head||part===jaw||ears.includes(part))return "Head";
   if(part===neck||part===mid)return "Neck";
   const delta=p.clone().sub(torso.position).divide(torso.scale);
   return Math.abs(delta.x)<1.05&&Math.abs(delta.y)<1.12?"Torso":"Body";
 }
 let phase=0,motion=0,feeding=0,alert=0,bedding=0;
 const rest=spine.position.y,point=new T.Vector3();
 function fieldPose(a,dt,trail,t,height){
   const speed=(a.velocity||0)/g.unit,run=smoothstep(speed,.85,2.7);
   const stride=cfg.stride+(bird?.76:cat?.85:croc?.18:.46)*run,stance=.63-.23*run;
   motion=damp(motion,speed>0?1:0,9,dt);feeding=damp(feeding,["drink","graze","feed"].includes(a.mode)?1:0,4,dt);
   alert=damp(alert,["alert","flee","charge"].includes(a.mode)?1:0,5,dt);
   bedding=damp(bedding,a.mode==="rest"||cat&&a.stalk&&!a.stalk.rush?1:0,5,dt);
   const previous=phase;phase+=speed*dt/Math.max(.2,stride*length);
   const wave=phase*Math.PI*2,clock=t+(a.phase||0);
   const dip=motion*(croc?.014:.028)*(1-.6*Math.cos(wave*2))+(bird?.20:cat?.12:croc?.07:.08)*bedding;
   spine.position.y=rest-dip;
   for(const [i,leg] of legs.entries()){
     const delay=bird?i*.5:lerp(i/4,[0,.35,.12,.47][i],run);
     const step=(phase+1-delay)%1;
     if(croc){
       const w=step*Math.PI*2;
       leg.upper.rotation.y=.26*Math.cos(w)*motion;leg.upper.rotation.x=.12*Math.sin(w)*motion;
       leg.knee.rotation.y=-.22*Math.cos(w)*motion;leg.foot.rotation.x=.14*Math.max(0,Math.sin(w))*motion;
     }else leg.solve(step,motion,dip,stride,stance,bird?.18+.13*run:.08+.07*run);
     if(Math.floor(phase-delay)!==Math.floor(previous-delay))trail.step(a,leg.foot.getWorldPosition(point),t);
   }
   neck.rotation.z=.025*Math.sin(clock*1.8)-(bird?.75:croc?.04:cat?.32:pig?.58:.83)*feeding-.12*bedding+.07*alert;
   head.rotation.z=(cat?-.12:.21)*feeding+.025*Math.cos(clock*2.1);
   head.rotation.y=.19*Math.sin(clock*.8)*(1-motion)*(1-feeding);
   if(mid){mid.rotation.z=-.75*feeding+.08*Math.sin(clock*1.3);head.rotation.z=-.23*feeding;}
   if(jaw)jaw.rotation.z=.15-.23*alert-.025*Math.sin(clock*1.9)*(1-motion);
   if(tail){tail.rotation.y=croc?.30*Math.sin(wave)*motion:.10*Math.sin(clock*2);tail.rotation.z=cat?-.12-.15*motion:bird?.08*Math.sin(wave)*motion:.03*Math.sin(clock*2);}
   if(tailMid)tailMid.rotation.y=.15*Math.sin(wave-.8)*motion;
   if(brush)brush.rotation.y=(croc?.11:.20)*Math.sin(wave-1.4)*motion;
   for(const [i,ear] of ears.entries())ear.rotation.y=(i?1:-1)*(.17*alert+.28*Math.max(0,Math.sin(clock*2+i))**8);
   if(bird)for(const [i,s] of ["L","R"].entries())joint("Wing"+s).rotation.x=(i?1:-1)*(.12*run+.025*Math.sin(wave)*motion);
   groundRig(a,height);
 }
 root.updateMatrixWorld(true);
 return {root,head,neck,meshes,torso,crownRoot,fieldPose,skinZone,collapse:rollRig,dispose(){for(const o of crownRoot?.children??[])o.geometry?.dispose();releaseSkin(mesh);}};
}
