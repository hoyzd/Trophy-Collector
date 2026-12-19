import * as T from "../vendor/three.module.min.js";
import {rigInstance} from "./rig.js";
import {loadAsset} from "./assets.js";

// The version is part of the saved encounter. Never replace a pre-rig
// stakeout report with an invented model.
export const scragg="scragg-1",silver="streak-1";
export const loadCanid=()=>loadAsset("../story/canis.glb");

// Bind-space coordinates keep the guard hairs and interrupted shoulder
// stripe on the skin as the foreleg moves. The original fur cards are
// omitted because their order is unstable through magnified optics.
function coat(material,variant){
  material.roughness=.93;
  material.customProgramCacheKey=()=>"canid-v1-"+variant;
  material.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 pelt;\n"+shader.vertexShader
      .replace("#include <begin_vertex>","#include <begin_vertex>\n pelt=position;");
    shader.fragmentShader="varying vec3 pelt;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      vec3 fur=diffuseColor.rgb;
      float fleck=texture2D(map, vMapUv*6.).g;
      float gray=dot(fur,vec3(.299,.587,.114));
      float mantle=smoothstep(.27,.46,pelt.z+fleck*.12);
      float belly=1.-smoothstep(.26,.38,pelt.z);
      vec3 tawny=mix(vec3(1.9,1.42,1.14),vec3(1.18,1.08,1.),mantle);
      fur=mix(fur,vec3(gray),.5)*tawny*(1.34+fleck*1.7);
      fur+=vec3(.10,.08,.06)*belly;
      ${variant===silver?`
        float neck=smoothstep(-.35,-.20,pelt.y);
        float legs=smoothstep(.20,.35,pelt.z);
        // Short, backward-leaning silver guard hairs. Fade fine detail
        // at low magnification to avoid sparkling in motion.
        vec2 strands=vec2(pelt.y,pelt.z+pelt.y*.37)*vec2(91.,510.);
        vec2 cell=floor(strands);
        float grain=fract(52.982*fract(dot(cell,vec2(.06711,.005837))));
        float hairs=mix(grain,.48,smoothstep(.38,1.6,fwidth(strands.y)));
        vec3 undercoat=vec3(.009,.012,.017)+min(gray,.24)*vec3(.16,.17,.22);
        float jacket=neck*legs*(1.-smoothstep(.18,.48,pelt.y))*(.45+mantle*.55);
        float cheeks=smoothstep(-.44,-.36,pelt.y)*(1.-neck)*(1.-smoothstep(.405,.465,pelt.z));
        float silvering=.04+min(gray,.18)*.5+hairs*hairs*.40+min(.045,fleck*.26);
        fur=undercoat+vec3(.81,.87,.94)*silvering*(jacket+.85*cheeks);
        float brush=smoothstep(.535,.585,pelt.y+fleck*.06);
        fur=mix(fur,vec3(.68,.66,.59)+gray*1.6,brush);
      `:variant===scragg?`
        vec2 marks=pelt.yz-vec2(-.188,.352);
        float edge=marks.x+.48*marks.y+.004*sin(marks.y*120.)+.014*(fleck-.12);
        float slash=length(vec2(edge/.012,marks.y/.069));
        float notch=length(vec2((edge-.024)/.006,(marks.y+.016)/.039));
        float scar=1.-smoothstep(.55,1.15,min(slash,notch));
        float bristle=smoothstep(.04,.19,fleck)*smoothstep(.02,.09,abs(pelt.x));
        fur=mix(fur,vec3(.33,.245,.15),.4*bristle);
        if(pelt.x>.025){
          fur*=1.-.48*(1.-smoothstep(.9,1.75,slash));
          fur=mix(fur,vec3(.74,.61,.43),scar*.94);
        }
      `:variant==="dusk"?"fur*=vec3(.62,.65,.71);":"fur*=vec3(1.18,1.,.83);"}
      diffuseColor.rgb=fur;`);
  };
}

export function canid(asset,variant=scragg){
  const skin=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,0,.3),1.1));
  const root=new T.Group();
  root.add(skin);
  // Narrower torso and more pronounced ears than the source wolf.
  const fox=variant===silver;
  if(fox)skin.scale.set(.90,1.01,1.13);
  else skin.scale.set(1.25,1.47,1.64);
  let body;
  skin.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    o.material.side=T.FrontSide;
    if(o.material.name!=="Wolf_Body")return;
    body=o;
    coat(o.material,variant);
    const pos=o.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i),y=pos.getY(i);
      if(z>.521&&y<-.27){
        const ear=(z-.521)*(fox?.87:.45);
        pos.setZ(i,z+ear);
        pos.setX(i,pos.getX(i)+Math.sign(pos.getX(i))*ear*.35);
      }
      if(fox&&y>.245){
        const brush=T.MathUtils.smoothstep(y,.245,.38);
        pos.setX(i,pos.getX(i)*(1+1.55*brush));
        pos.setZ(i,z+1.23*brush*(z-.347));
        pos.setY(i,y+.079*brush);
      }else if(y>.275){
        const tail=T.MathUtils.smoothstep(y,.275,.44);
        pos.setX(i,pos.getX(i)*(1+.38*tail));
        pos.setY(i,y+.036*tail);
      }
    }
    o.geometry.computeVertexNormals();
  });
  const mixer=new T.AnimationMixer(skin);
  const actions=Object.fromEntries(["Idle","Walk","Run","creep"].map(label=>
    [label,mixer.clipAction(asset.animations.find(a=>a.name.includes(label)))]));
  let action;
  function pose(name,dt=0){
    if(actions[name]!==action){
      const previous=action;
      action=actions[name].reset().play();
      if(previous)action.crossFadeFrom(previous,.22,false);
    }
    mixer.update(dt);
    root.updateMatrixWorld(true);
  }
  pose("Idle",1.9);
  return {root,body,pose,dispose(){
    mixer.stopAllAction();mixer.uncacheRoot(skin);
    skin.traverse(o=>{
      if(o.isSkinnedMesh){o.skeleton.dispose();o.geometry.dispose();o.material.dispose()}
    });
  }};
}

// Store the triangle and its barycentric coordinates instead of a world
// position. An impact stays on the same patch of coat in the studio pose.
function face(mesh,index){
  const tri=new T.Triangle();
  [tri.a,tri.b,tri.c].forEach((p,i)=>mesh.getVertexPosition(mesh.geometry.index.getX(index*3+i),p));
  return tri;
}
function report(hit,rig){
  const mesh=hit.object,tri=face(mesh,hit.faceIndex);
  const point=mesh.worldToLocal(hit.point.clone());
  const weights=tri.getBarycoord(point,new T.Vector3());
  if(!weights||weights.x<-.001)return;
  const bind=new T.Vector3(),pos=mesh.geometry.attributes.position;
  for(const [i,w] of weights.toArray().entries()){
    const v=mesh.geometry.index.getX(hit.faceIndex*3+i);
    bind.addScaledVector(new T.Vector3().fromBufferAttribute(pos,v),w);
  }
  // Fictional in-game contact regions in this asset's bind coordinates.
  if(bind.y>.295 || bind.z<.217)return;
  const zone=bind.y<-.327?"Head":bind.y<-.245?"Neck":bind.y>.025?"Abdomen":"Body";
  return {rig,zone,contact:[hit.faceIndex,...weights.toArray()]};
}
export function contactPoint(mesh,[index,a,b,c]){
  const t=face(mesh,index);
  return mesh.localToWorld(t.a.multiplyScalar(a).addScaledVector(t.b,b).addScaledVector(t.c,c));
}
export function onTrail(asset,x,z,height,variant=scragg){
  const actor=canid(asset,variant),{root,body}=actor,fox=variant===silver;
  root.rotation.order="YXZ";
  root.rotation.y=-Math.PI/2;
  // Preselect skin samples for the short ground contact solve.
  const p=new T.Vector3();
  function move(elapsed,dt){
    const approach=Math.max(0,(fox?5:4)-elapsed),leave=Math.max(0,elapsed-17);
    const at=x+approach*(fox?.34:.85)-leave*(fox?1.65:2.04);
    const rise=height(at+.3,z)-height(at-.3,z);
    root.position.set(at,height(at,z),z);
    root.rotation.x=Math.atan(rise/.6);
    actor.pose(approach?(fox?"creep":"Walk"):leave?"Run":"Idle",dt);
  }
  function settle(time,dt){
    const roll=T.MathUtils.smoothstep(time,.15,.88);
    root.rotation.z=-roll*1.44;
    actor.pose("creep",Math.min(dt,Math.max(0,.48-time)));
    let bottom=Infinity;
    for(let i=0;i<body.geometry.attributes.position.count;i+=9){
      body.getVertexPosition(i,p).applyMatrix4(body.matrixWorld);
      bottom=Math.min(bottom,p.y);
    }
    root.position.y+=height(root.position.x,z)+.004-bottom;
    root.updateMatrixWorld(true);
  }
  return {...actor,move,settle,hit(ray){
    if(ray.ray.distanceSqToPoint(root.position)>2.25)return;
    const hit=ray.intersectObject(body,false)[0];
    if(hit)hit.record=report(hit,variant);
    return hit;
  }};
}
