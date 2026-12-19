import * as T from "../vendor/three.module.min.js";
import {rigInstance} from "./rig.js";
import {loadAsset} from "./assets.js";

// The version is part of the saved encounter. Never replace a pre-rig
// stakeout report with an invented model.
export const scragg="scragg-1";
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
      ${variant===scragg?`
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
  skin.scale.set(1.25,1.47,1.64);
  skin.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    o.material.side=T.FrontSide;
    if(o.material.name!=="Wolf_Body")return;
    coat(o.material,variant);
    const pos=o.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i),y=pos.getY(i);
      if(z>.521&&y<-.27){
        const ear=(z-.521)*.45;
        pos.setZ(i,z+ear);
        pos.setX(i,pos.getX(i)+Math.sign(pos.getX(i))*ear*.35);
      }
      if(y>.275){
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
  return {root,pose,dispose(){
    mixer.stopAllAction();mixer.uncacheRoot(skin);
    skin.traverse(o=>{
      if(o.isSkinnedMesh){o.skeleton.dispose();o.geometry.dispose();o.material.dispose()}
    });
  }};
}
