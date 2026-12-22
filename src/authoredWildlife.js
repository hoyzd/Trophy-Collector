import {snowshoeSeasonalCoat} from "./v4SnowshoeHareReview.js";
import {visitorGait,importedGaitDelay} from "./motion.js";
// Original anatomical mesh and skin, reproducible by dev/authoredWildlife.mjs.
import * as T from "../vendor/three.module.min.js";
import {rigInstance,releaseSkin,groundRig,rollRig,limb} from "./rig.js";
import {crown} from "./anatomy.js";
import {formation} from "./trophy.js";
import {randomStream} from "./dna.js";
const {smoothstep,damp,lerp}=T.MathUtils;
const supportCache=new WeakMap();
const configs={
 Buffalo:{center:[-.06,.82,0],radii:[.64,.35,.31],stride:.67,lift:.08,rest:.35,graze:1.23,feedDip:.19},
 Bushpig:{center:[-.12,.69,0],radii:[.55,.29,.24],stride:.57,lift:.08,rest:.29,graze:1.18,feedDip:.16},
 Ostrich:{center:[-.11,1.08,0],radii:[.53,.32,.31],stride:.83,lift:.15,rest:.51,graze:1.15,feedDip:.29},
 Pronghorn:{center:[-.06,.74,0],radii:[.45,.20,.17],stride:.52,strideTrot:.08,runStride:.23,lift:.085,runLift:.02,bodyMotion:.45,rest:.30,graze:1.28,feedDip:.23,reviewOnly:true},
 "Snowshoe hare":{center:[-.035,.165,0],radii:[.159,.114,.094],stride:.25,strideTrot:.18,runStride:.42,lift:.031,runLift:.028,bodyMotion:.35,rest:.035,graze:.62,feedDip:.039,gaitScale:1.8,hop:true,reviewOnly:true},
 Marmot:{center:[-.035,.155,0],radii:[.185,.113,.106],stride:.16,strideTrot:.035,runStride:.075,lift:.024,runLift:.018,rest:.047,graze:.48,feedDip:.037,bodyMotion:.23,gaitScale:2.1,reviewOnly:true}
};
export function authoredWildlife(asset,scene,spec,boss,g){
 const cfg=configs[spec.name],bird=spec.name==="Ostrich",buff=spec.name==="Buffalo";
 if(!cfg||cfg.reviewOnly&&g?.reviewOnly!==true)throw Error("Unknown or unapproved authored species");
 const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(...cfg.center),2.6),scene);
 const length=.53+.47*g.frame,width=.45+.55*g.chest,unit=g.unit;
 if(![length,width,unit].every(v=>Number.isFinite(v)&&v>0))throw Error("Invalid inherited dimensions");
 body.scale.set(length,1,width);root.scale.setScalar(unit);root.add(body);scene.add(root);
 const joint=name=>body.getObjectByName(name),mesh=joint("Coat");
 const spine=joint("Spine"),neck=joint("Neck"),head=joint("Head"),tail=joint("Tail"),brush=joint("Brush");
 if(!mesh?.isSkinnedMesh||mesh.skeleton.bones.length!==(bird?14:19)||!head||!neck||!spine)throw Error("Authored rig mismatch");
 if(!mesh.geometry.attributes.color)throw Error("Missing original pigment");
 mesh.castShadow=mesh.receiveShadow=true;
 const material=mesh.material,detail=cfg.reviewOnly&&g.reviewFurTexture?.isTexture?g.reviewFurTexture:null,variant=["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"].indexOf(g.coat);
 material.color.setScalar(.94+.045*g.shade);
 const mark=new T.Vector4(variant,randomStream(g.seed+"/authored-hide")()*6,bird?1:buff?2:spec.name==="Pronghorn"?4:spec.name==="Marmot"?5:spec.name==="Snowshoe hare"?6:3,g.sex==="Female"?1:0);
 if(detail)material.customProgramCacheKey=()=>"authored-review-fur-v1";
 material.onBeforeCompile=shader=>{
   shader.uniforms.mark={value:mark};
   shader.uniforms.hareWinter={value:spec.name==="Snowshoe hare"?(snowshoeSeasonalCoat(g.month??6)??0):0};
   shader.vertexShader="varying vec3 authoredRest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nauthoredRest=position;");
   // The base pigment is COLOR_0. Apply rare coats after color_fragment,
   // so genuinely pale animals are not multiplied back into a dark coat.
   shader.fragmentShader="varying vec3 authoredRest;uniform vec4 mark;uniform float hareWinter;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
     #include <color_fragment>
     vec3 p=authoredRest;
     float plumage=smoothstep(.65,.83,p.y)*(1.-smoothstep(1.30,1.44,p.y))*(1.-smoothstep(.32,.47,p.x));
     float mammalFur=smoothstep(.09,.20,p.y)*(1.-smoothstep(.90,1.10,p.x));
     float bodyMask=mark.z==1.?plumage:mammalFur;
     float value=dot(diffuseColor.rgb,vec3(.299,.587,.114));
     if(mark.z==5.)bodyMask=smoothstep(.024,.064,p.y)*(1.-smoothstep(.262,.308,p.x));
     if(mark.z==6.){
       bodyMask=smoothstep(.017,.055,p.y)*(1.-smoothstep(.236,.258,p.x));
       float eyeMask=1.-smoothstep(.7,1.6,length(vec3((p.x-.205)/.016,(p.y-.226)/.015,(abs(p.z)-.047)/.009)));
       bodyMask*=1.-eyeMask;
     }
     if(mark.z>=4.)bodyMask*=smoothstep(.045,.135,value);
     // Ordinary snowshoe seasonal coat is a natural phenotype, not a rare
     // color lottery. Preserve black ear tips/eyes and separate inherited coat.
     if(mark.z==6.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.82,.74)*(.84+.16*value),hareWinter*bodyMask);
     float variation=.92+.08*sin(p.x*21.+mark.y+sin(p.y*13.));
     float fine=.94+.06*sin(p.x*255.+sin(p.y*169.+mark.y))*sin(p.z*221.-p.y*195.);
     if(mark.z>=4.){
       // Directional fur microtexture avoids repeated diagonal checker
       // bands on small original source bodies. Uneven phases are stable.
       float off=sin(p.x*81.+sin(p.z*47.+mark.y)*2.7)*1.8+sin(p.y*67.+p.z*39.)*1.1;
       fine=.91+.06*sin(p.y*430.+off+p.x*35.)+.03*sin(p.z*537.+p.y*131.+off*2.);
       variation=.96+.04*sin(p.x*26.+sin(p.z*21.+mark.y)*1.9);
     }
     diffuseColor.rgb*=mix(1.,variation*fine,bodyMask);
     if(mark.z==1.&&mark.w>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.155,.112)*(.65+value),.82*bodyMask);
     if(mark.x==1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.235,.17)*(.45+value),.40*bodyMask);
     if(mark.x==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.61,.50)*(.73+.27*value),.82*bodyMask);
     if(mark.x==3.){
       // Albino feathers/fur lose pigment; bare skin becomes lighter and
       // warmer while dark eyes and hoof/toe ends keep readable definition.
       float bare=mark.z==1.?smoothstep(1.38,1.56,p.y)*(1.-smoothstep(1.87,1.94,p.y)):smoothstep(.36,.70,p.y)*smoothstep(.80,1.02,p.x);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.69,.60)*(.79+.21*value),.95*bodyMask);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.29,.25)*(.72+.28*value),.65*bare*smoothstep(.035,.10,value));
     }
     if(mark.x==4.)diffuseColor.rgb*=1.-.74*bodyMask;
     if(mark.x==5.){
       float patches=sin(p.x*9.+mark.y+sin(p.y*7.))+.67*cos(p.z*12.+mark.y*.7)+.32*sin(p.y*15.+p.z*8.);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.60,.51)*(.82+.18*value),bodyMask*smoothstep(.36,.56,patches));
     }
   `);
   if(detail){
    shader.uniforms.originalFurLuma={value:detail};
    shader.uniforms.originalFurScale={value:spec.name==="Pronghorn"?1.8:spec.name==="Snowshoe hare"?3.2:2.5};
    shader.vertexShader="varying vec3 authoredRestN;\n"+shader.vertexShader.replace("#include <beginnormal_vertex>","#include <beginnormal_vertex>\nauthoredRestN=normal;");
    shader.fragmentShader=`
      varying vec3 authoredRestN;uniform sampler2D originalFurLuma;uniform float originalFurScale;
      float originalHair(vec3 p){
       vec3 w=pow(abs(normalize(authoredRestN)),vec3(4.));w/=max(.00001,w.x+w.y+w.z);
       vec3 uv=p*originalFurScale;
       return texture2D(originalFurLuma,uv.zy).r*w.x+texture2D(originalFurLuma,uv.xz).r*w.y+texture2D(originalFurLuma,uv.xy).r*w.z;
      }
    `+shader.fragmentShader.replace("diffuseColor.rgb*=mix(1.,variation*fine,bodyMask);",`
      float sourceHair=originalHair(p);
      // Directional photographed-style original grayscale hair detail;
      // species coat and individual hereditary markings remain canonical.
      diffuseColor.rgb*=mix(1.,variation*(1.+.82*(sourceHair-.5)),bodyMask);
    `).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      normal=normalize(normal+vec3(dFdx(sourceHair),dFdy(sourceHair),0.)*.15*bodyMask);
    `);
   }
 };
 const names=bird?["HindL","HindR"]:["HindL","ForeL","HindR","ForeR"];
 const legs=names.map(n=>limb(joint,n,{bendFromRest:!!cfg.reviewOnly})),ears=["EarL","EarR"].map(joint).filter(Boolean),wings=["WingL","WingR"].map(joint).filter(Boolean),mid=joint("NeckMid"),upper=joint("NeckUpper");
 const point=new T.Vector3(),torso={position:new T.Vector3(cfg.center[0]*length,cfg.center[1],cfg.center[2]),scale:new T.Vector3(cfg.radii[0]*length,cfg.radii[1],cfg.radii[2]*width)};
 let crownRoot;
 if(!bird&&!cfg.reviewOnly){
  root.updateMatrixWorld(true);
  const anchor=root.worldToLocal(head.getWorldPosition(new T.Vector3()));
  // Seat both scored horns against the actual frontal surface, not the
  // generic skull origin. Translate the pair together to retain exact
  // measured lengths, spread, asymmetry and archived trophy geometry.
  if(buff){
   anchor.x-=.035*length;
   const vertices=mesh.geometry.attributes.position;
   const parts=formation(spec,g);
   let target=Infinity;
   for(const part of parts){
    const base=part.path[0],x=anchor.x+.01*base[0]/unit,z=anchor.z+.01*base[2]/unit;
    let surface=-Infinity;
    for(let i=0;i<vertices.count;i++){
     if(Math.abs(vertices.getX(i)*length-x)<.065&&Math.abs(vertices.getZ(i)*width-z)<.065)
      surface=Math.max(surface,vertices.getY(i));
    }
    if(Number.isFinite(surface)){
     const embed=T.MathUtils.clamp(.005*part.radius/unit,.025,.085);
     target=Math.min(target,surface-.01*base[1]/unit-embed);
    }
   }
   if(Number.isFinite(target))anchor.y=T.MathUtils.clamp(target,anchor.y-.16,anchor.y+.015);
  }
  crownRoot=crown(head,spec,g,boss);
  // Keep the measured centimeter paths at their original scale, attached
  // to the actual horn/tusk socket. No duplicate fixed donor trophies.
  crownRoot.matrix.copy(head.matrixWorld.clone().invert().multiply(root.matrixWorld).multiply(new T.Matrix4().compose(anchor,new T.Quaternion(),new T.Vector3().setScalar(.01/unit))));
  crownRoot.matrixAutoUpdate=false;
  // The original horn loft is open at its root. Close that ring without
  // moving any measured vertices or reordering its existing hit triangles.
  if(buff)for(const horn of crownRoot.children){
   const n=horn.userData.rings?.[0],geo=horn.geometry;
   if(!Number.isInteger(n)||n<3||!geo?.index)continue;
   const pos=geo.attributes.position;
   const a=new T.Vector3().fromBufferAttribute(pos,0),b=new T.Vector3().fromBufferAttribute(pos,1),c=new T.Vector3().fromBufferAttribute(pos,2);
   const along=new T.Vector3().fromBufferAttribute(pos,n+1).sub(a);
   const reverse=b.sub(a).cross(c.sub(a)).dot(along)>0;
   const indices=Array.from(geo.index.array);
   for(let j=1;j<n-1;j++)indices.push(0,...(reverse?[j+1,j]:[j,j+1]));
   geo.setIndex(indices);
  }
 }
 function skinZone(part,p){
  if(part===head||ears.includes(part))return "Head";
  if(part===neck||part===mid||part===upper)return "Neck";
  if(part!==spine&&!wings.includes(part))return "Body";
  const d=p.clone().sub(torso.position).divide(torso.scale);
  return Math.abs(d.x)<1.12&&Math.abs(d.y)<1.15&&Math.abs(d.z)<1.15?"Torso":"Body";
 }
 // Only vertices influenced by feet or the terminal leg chain need to be
 // sampled during normal locomotion. Reuse indices per immutable geometry.
 let supportData=supportCache.get(mesh.geometry);
 if(!supportData){
  const indices=mesh.geometry.attributes.skinIndex,weights=mesh.geometry.attributes.skinWeight;
  const feet=new Set(names.map(n=>mesh.skeleton.bones.indexOf(joint(n+"Foot"))));
  const supports=[];
  for(let i=0;i<weights.count;i++){
   let k=0;for(let j=1;j<4;j++)if(weights.getComponent(i,j)>weights.getComponent(i,k))k=j;
   const bone=indices.getComponent(i,k);
   if(feet.has(bone))supports.push(i);
   
  }
  if(!supports.length)throw Error("Missing planted foot surface");
  supportData={supports};supportCache.set(mesh.geometry,supportData);
 }
 const {supports}=supportData;
 const rest=spine.position.y;
 let phase=0,movement=0,feeding=0,bedding=0,alert=0,injury=0,disposed=false;
 function fieldPose(a,dt,trail,t,height){
  if(disposed)throw Error("Disposed authored rig");
  if(!Number.isFinite(dt)||dt<0||dt>1)throw Error("Invalid field interval");
  const stationary=["watch","drink","feed","rest","alert"].includes(a.mode);
  const speed=stationary?0:Math.max(0,a.velocity||0)/unit,gait=visitorGait(spec.type,speed*(cfg.gaitScale??1),spec.name),run=gait.run,stride=cfg.stride+(cfg.strideTrot??.13)*gait.trot+(cfg.runStride??(bird?.66:.44))*run,stance=cfg.hop?.40:gait.stance;
  movement=damp(movement,speed>0?1:0,9,dt);feeding=damp(feeding,["graze","drink","feed"].includes(a.mode)&&!a.grazeScan?1:0,4,dt);bedding=damp(bedding,a.mode==="rest"?1:0,4,dt);alert=damp(alert,["alert","flee","charge"].includes(a.mode)?1:0,5,dt);
  injury=damp(injury,a.hurt>0?1:0,12,dt);
  const prior=phase;phase+=speed*dt/Math.max(cfg.gaitScale ? .08 : .22,stride*length);const wave=phase*Math.PI*2,clock=t+(a.phase||0);
  const dip=movement*.022*(cfg.bodyMotion??1)*(1-.65*Math.cos(wave*2))+cfg.rest*bedding+cfg.feedDip*feeding*(1-.85*movement)+injury*.055*(cfg.bodyMotion??1);
  spine.position.y=rest-dip;
  const contacts=[];
  for(const [i,leg] of legs.entries()){
   const delay=cfg.hop?(i%2===0?0:.44):bird?i*.5:importedGaitDelay(i,gait,spec.type);
   if(movement>.0001||dip>.0001){leg.solve((phase+1-delay)%1,movement,dip,cfg.hop?(i%2===0?Math.min(.33,stride*.58):Math.min(.21,stride*.44)):stride,stance,cfg.hop&&i%2===1?.027+run*.014:cfg.lift+run*(cfg.runLift??(bird?.12:.06)));
     if(cfg.hop){
       // The planted animal has strongly folded short limbs. Keep the actual
       // IK motion within anatomically plausible rotations instead of
       // forcing a mammal-length reach through its small elbow and hock.
       const limits=i%2===1?[.34,.53,.26]:[.38,.53,.28];
       for(const [j,n] of [names[i],names[i]+"Knee",names[i]+"Foot"].entries()){
         const bone=joint(n);bone.rotation.z=T.MathUtils.clamp(bone.rotation.z,-limits[j],limits[j]);
       }
     }
   }else{for(const n of [names[i],names[i]+"Knee",names[i]+"Foot"])joint(n).rotation.set(0,0,0);}
   if(movement>.05&&Math.floor(phase-delay)!==Math.floor(prior-delay)&&trail?.step)contacts.push(leg);
  }
  neck.rotation.z=.014*Math.sin(clock*1.5)-cfg.graze*feeding-.07*bedding+.16*alert-.14*injury;
  head.rotation.z=(bird?.41:.13)*feeding+.016*Math.cos(clock*2)-.04*alert;
  head.rotation.y=(.15+.12*alert)*Math.sin(clock*(.86+.55*alert))*(1-movement)*(1-feeding);
  if(bird){
   // A running bird leans its neck into travel without curling its head
   // like a feeding bird. Distribute bend over the articulated neck.
   const running=run*movement*(1-feeding)*(1-bedding);
   neck.rotation.z=-1.65*feeding-.36*running-.12*bedding+.13*alert-.10*injury+.014*Math.sin(clock*1.5);
   mid.rotation.z=-1.00*feeding-.15*running+.045*Math.sin(clock*1.1)*(1-running);
   upper.rotation.z=-.43*feeding+.19*running+.035*Math.cos(clock*.8);
   head.rotation.z=.80*feeding+.24*running+.025*Math.cos(clock*1.9);
  }
  if(tail){
   const tuck=bird?0:Math.max(bedding,.55*feeding);
   tail.rotation.y=.12*Math.sin(clock*2.5)+.08*movement*Math.sin(wave)+.24*tuck;
   tail.rotation.z=(bird?.09:buff?.13:.17)*Math.sin(clock*2)-.85*tuck;
  }
  if(brush){brush.rotation.y=.19*Math.sin(clock*3-1);brush.rotation.z=-.23*bedding;}
  for(const [i,ear] of ears.entries())ear.rotation.y=(i?1:-1)*(.12*alert+.16*Math.max(0,Math.sin(clock*2+i))**8);
  for(const [i,wing] of wings.entries())wing.rotation.x=(i?1:-1)*(.11*run+.025*movement*Math.sin(wave));
  groundRig(a,height);
  // Keep actual deformed feet on the support plane rather than a guessed root
  // offset. The imported mesh is immutable and shared by all actors.
  mesh.skeleton.update();let min=Infinity;
  // Feeding or bedding can put other body parts near the ground; scan
  // the full body in those modes. For locomotion check the actual soles.
  const lowPose=feeding>.1||bedding>.1;
  const sample=i=>{mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);min=Math.min(min,point.y-height(point.x,point.z));};
  if(lowPose){for(let i=0;i<mesh.geometry.attributes.position.count;i++)sample(i);}
  else for(const i of supports)sample(i);
  if(!Number.isFinite(min))throw Error("Invalid skin grounding");
  root.position.y-=min;
  if(cfg.hop){
   const cycle=((phase%1)+1)%1,air=cycle>.84?Math.sin(Math.PI*(cycle-.84)/.16)**2:cycle>.40&&cycle<.44?Math.sin(Math.PI*(cycle-.40)/.04)**2*.23:0;
   root.position.y+=unit*movement*air*(.027+.051*run);
  }
  root.updateMatrixWorld(true);
  for(const leg of contacts)trail.step(a,leg.foot.getWorldPosition(point),t);
 }
 root.updateMatrixWorld(true);
 return {root,head,neck,meshes:[mesh],torso,crownRoot,skinZone,fieldPose,collapse:rollRig,reviewOnly:!!cfg.reviewOnly,dispose(){if(disposed)return;disposed=true;for(const o of crownRoot?.children??[])o.geometry?.dispose();releaseSkin(mesh);root.removeFromParent();}};
}
