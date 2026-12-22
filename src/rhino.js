// LasquetiSpice's animated rhino. Bind-space landmarks are specific to
// this GLB revision. Never add a second set of horns to the imported skin.
import * as T from "../vendor/three.module.min.js";
import {rigInstance,groundRig,rollRig} from "./rig.js";
import {formation} from "./trophy.js";

function shapeHorns(mesh,spec,g,head){
  const geometry=mesh.geometry, p=geometry.attributes.position;
  const lengthUnit=mesh.getWorldScale(new T.Vector3()).y*g.unit*100;
  const mask=new Uint8Array(p.count);
  const eye=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
    const d=(Math.abs(p.getX(i))-69)**2+(p.getY(i)-332.8)**2+(p.getZ(i)-483.9)**2;
    if(d<174)eye[i]=1;
  }
  geometry.setAttribute("cornea",new T.BufferAttribute(eye,1));
  const group=new T.Group();
  head.add(group);
  // Resolve the two peaks in the sloping plane of the muzzle. Keep shared
  // rings at the base fixed. Warp the original UVs and normals with the skin.
  for(const part of formation(spec,g)){
    const front=part.side>0, top=front?753.72:681.58;
    const pts=part.path, base=pts[0], sample=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const h=.8*y+.6*z, t=.8*z-.6*y;
      if(h<=620||t<=160||(t>=244)!==front)continue;
      const u=Math.min(1,(h-620)/(top-620));
      const f=u*(pts.length-1),j=Math.min(pts.length-2,Math.floor(f));
      const offset=k=>(T.MathUtils.lerp(pts[j][k],pts[j+1][k],f-j)-base[k])/lengthUnit;
      const rise=620+offset(1);
      const axis=front?292+25*Math.sin(u*Math.PI):216;
      const width=front?34:17;
      const taper=T.MathUtils.lerp(1,T.MathUtils.clamp(part.radius/lengthUnit/width,.63,1.36),
        T.MathUtils.smoothstep(u,0,.38));
      const along=(t-axis)*taper+(front?292:216)+offset(0);
      p.setXYZ(i,x*taper,.8*rise-.6*along,.6*rise+.8*along);
      mask[i]=1;
      sample.push(i);
    }
    // Invisible markers frame the actual shaped horn for measurement zoom.
    const points=sample.map(i=>head.worldToLocal(
      mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld)));
    const marker=new T.Points(new T.BufferGeometry().setFromPoints(points),new T.PointsMaterial());
    marker.visible=false;
    marker.raycast=()=>{};
    group.add(marker);
  }
  geometry.computeVertexNormals();
  return {crownRoot:group,hornAt:f=>mask[f.a]+mask[f.b]+mask[f.c]>=2};
}

export function rhino(asset,scene,spec,boss,g){
  const root=new T.Group();
  const body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,318,0),1160));
  root.add(body);
  const joint=name=>body.getObjectByName(name);
  const head=joint("Head10_10"),neck=joint("Neck9_9");
  const feet=["L_Ball66_66","L_Hand47_47","R_Ball73_73","R_Hand58_58"].map(joint);
  const length=.91*(.55+.45*g.frame);
  body.rotation.y=Math.PI/2;
  body.scale.set(.91*(.5+.5*g.chest),.91,length);
  root.updateMatrixWorld(true);
  const meshes=[];
  body.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
  const skin=meshes[0],mat=skin.material;
  skin.castShadow=skin.receiveShadow=true;
  mat.color.setRGB(.79,.91,1.04).multiplyScalar(.83+.09*g.shade);
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fade={value:g.coat==="Pale"?.16:g.coat==="Albino"||g.coat==="Leucistic"?.63:0};
    shader.vertexShader="attribute float cornea;varying float eye;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\neye=cornea;");
    shader.fragmentShader="varying float eye;uniform float fade;\n"+shader.fragmentShader
      .replace("#include <map_fragment>",`#include <map_fragment>
        diffuseColor.rgb+=fade*vec3(.72,.60,.48)*(1.-eye)*smoothstep(.006,.16,dot(diffuseColor.rgb,vec3(.55)));`)
      .replace("#include <opaque_fragment>",`vec3 reflection=reflect(-normalize(vViewPosition),normal);
        outgoingLight+=eye*(vec3(.07,.09,.11)*smoothstep(.25,.95,reflection.y)
          +vec3(.87,.82,.72)*pow(max(0.,dot(reflection,normalize(vec3(.35,.65,.68)))),88.));
        #include <opaque_fragment>`);
  };
  const horns=shapeHorns(skin,spec,g,head);
  root.scale.setScalar(g.unit);
  scene.add(root);
  const torso={position:new T.Vector3(-.21*length,.61,0),scale:new T.Vector3(.72*length,.34,.32)};
  function anchor(part){
    // Keep compact paths even for the nested lip and toe controls.
    while(part.isBone){
      if(part===head||part===neck||/Spine|Root|Hip|Shoulder|Tail77/.test(part.name))return part;
      part=part.parent;
    }
    return head;
  }
  function skinZone(part,p){
    if(part===head)return "Horns";
    if(part===neck)return "Neck";
    return p.y>.28&&p.x>-.88*length&&p.x<.49*length?"Torso":"Body";
  }
  const mixer=new T.AnimationMixer(body);
  const walk=mixer.clipAction(asset.animations[0]).play();
  walk.timeScale=0;
  const down=new T.Vector3(1,0,0),baseNeck=neck.quaternion.clone();
  let cycle=0,last=-1,weight=0,bend=0;
  function fieldPose(a,dt,trail,t,height){
    const speed=a.velocity/g.unit;
    weight=T.MathUtils.damp(weight,speed?1:0,7,dt);
    cycle+=dt*speed/(1.24*length);
    walk.time=cycle%1*walk.getClip().duration;
    walk.setEffectiveWeight(weight);
    neck.quaternion.copy(baseNeck);
    mixer.update(dt);
    const feeding=a.mode==="graze"&&!a.grazeScan||a.mode==="drink";
    const target=feeding?.28:a.mode==="alert"?-.16:a.mode==="charge"?.12:0;
    bend=T.MathUtils.damp(bend,target,5,dt);
    const nod=bend+.023*Math.sin(t*1.9+a.phase);
    // Apply in the imported scene's sagittal plane.
    down.set(1,0,0).applyQuaternion(neck.parent.getWorldQuaternion(new T.Quaternion()).invert()
      .multiply(body.getWorldQuaternion(new T.Quaternion())));
    neck.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(down,nod));
    groundRig(a,height);
    const step=Math.floor(cycle*4);
    if(speed&&step!==last)trail.step(a,feet[step%4].getWorldPosition(new T.Vector3()),t);
    last=step;
  }
  root.updateMatrixWorld(true);
  return {root,meshes,torso,head,neck,...horns,anchor,skinZone,fieldPose,collapse:rollRig,
    dispose(){
      mixer.stopAllAction();
      mixer.uncacheRoot(body);
      for(const m of [...meshes,...horns.crownRoot.children]){
        m.skeleton?.dispose();m.geometry.dispose();m.material.dispose();
      }
    }};
}
