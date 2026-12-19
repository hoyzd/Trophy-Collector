import * as T from "../vendor/three.module.min.js";
import {rigInstance} from "./rig.js";
import {loadAsset} from "./assets.js";

// The version is part of the saved encounter. Never replace a pre-rig
// stakeout report with an invented model.
export const scragg="scragg-2",silver="streak-2";
export const isFox=variant=>variant===silver||variant==="streak-1";
export const loadCanid=()=>loadAsset("../story/canis.glb");

// Bind-space coordinates keep the guard hairs and interrupted shoulder
// stripe on the skin as the foreleg moves. The original fur cards are
// omitted because their order is unstable through magnified optics.
function coat(material,revision){
  const revised=revision===silver||revision===scragg;
  const variant=isFox(revision)?silver:revision==="scragg-1"?scragg:revision;
  material.roughness=.93;
  material.customProgramCacheKey=()=>"canid-"+revision;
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
      ${revised?markings(variant===silver):""}
      diffuseColor.rgb=fur;`);
  };
}

// Skin coordinates travel with the jaw, limbs and ears. Keep the old coat
// shader intact for archived reports and for unmarked trail-camera visitors.
function markings(fox){
  return `
    vec3 p=vec3(abs(pelt.x),pelt.yz);
    vec2 coatUV=vec2(p.y+p.x*.29,p.z+.32*p.y+.25*p.x);
    float hairsFine=fract(sin(dot(floor(coatUV*vec2(265.,815.)),vec2(61.7,38.3)))*4118.);
    float softness=1.-smoothstep(.45,2.,fwidth(coatUV.y)*815.);
    float streak=(hairsFine-.5)*softness;
    float drift=.004*streak+.013*(fleck-.1);
    float face=1.-smoothstep(-.365,-.268,p.y);
    float cheek=smoothstep(.01,.041,p.x)*(1.-smoothstep(.472,.507,p.z+drift));
    float bib=(1.-smoothstep(.378,.455,p.z+drift))*smoothstep(-.417,-.32,p.y)
                 *(1.-smoothstep(-.295,-.17,p.y))*(1.-smoothstep(.043,.084,p.x));
    float muzzle=1.-smoothstep(-.443,-.397,p.y);
    float chin=(1.-smoothstep(.448,.464,p.z+drift))*face;
    float ear=smoothstep(.529,.564,p.z)*face*smoothstep(.014,.038,p.x);
    float bridge=1.-smoothstep(.007,.022,p.x);
    float socket=length((p.yz-vec2(-.391,.505))/vec2(.017,.008));
    float eyebrow=length((p.yz-vec2(-.388,.516))/vec2(.023,.009));
    float nose=(1.-smoothstep(-.459,-.448,p.y+${fox?".009":".021"}))*smoothstep(.454,.466,p.z);
    float jawline=1.-smoothstep(.0005,.0027,abs(p.z-.444+.21*(p.y+.438)));
    ${fox?`
      // Silver-tipped flanks, dark stockings, black mask and a frost-edged ruff.
      float cape=smoothstep(-.353,-.23,p.y)*(1.-smoothstep(.164,.316,p.y))
                *smoothstep(.278,.405,p.z);
      float frost=clamp(.25+gray+fleck*.4+streak*.54,.04,.72);
      fur=mix(fur,vec3(.74,.82,.92)*frost,cape*.64);
      fur=mix(fur,vec3(.63,.68,.76)*frost,face*(.38*bridge+.97*cheek));
      fur+=vec3(.24,.26,.29)*frost*max(chin,bib);
      fur=mix(fur,vec3(.024,.018,.017)+gray*.12,muzzle*.52);
      fur+=vec3(.021,.013,.009)*face;
      fur+=vec3(.089,.071,.046)*(1.-smoothstep(.15,1.2,eyebrow));
      float band=smoothstep(.311,.43,p.y)*(1.-smoothstep(.5,.575,p.y));
      fur+=vec3(.044,.048,.057)*band*(.48+streak);
    `:`
      // Buff cheek, sable saddle and dark tail tip. The shoulder keeps the
      // forked wire scar used to identify Scragg in the camera sequence.
      float saddle=smoothstep(.37,.49,p.z+drift)*(1.-face);
      fur*=mix(vec3(1.19,1.03,.9),vec3(.69,.76,.83),saddle);
      fur+=vec3(.28,.225,.154)*max(cheek*face,max(bib,chin))*(.81+streak*.56);
      fur+=vec3(.24,.165,.092)*(1.-smoothstep(.18,1.15,eyebrow));
      fur*=1.-.73*smoothstep(.465,.538,p.y+drift);
      fur*=1.-.4*bridge*muzzle;
    `}
    fur*=1.-.74*(1.-smoothstep(.36,1.36,socket));
    fur*=1.-.6*jawline*(1.-smoothstep(-.43,-.395,p.y));
    fur=mix(fur,vec3(.087,.044,.031)+gray*.34,ear*.56);
    fur*=1.+.25*streak;
    fur=mix(fur,vec3(.012,.011,.01)+gray*.08,nose);
  `;
}

function eyes(mat,fox){
  mat.roughness=.17;
  mat.customProgramCacheKey=()=>"iris-"+fox;
  mat.onBeforeCompile=shader=>{
    // Aim the pupil in the bind pose. Only the catchlight follows the viewer.
    shader.vertexShader="varying vec2 irisUV;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>",`#include <begin_vertex>
      vec3 eye=vec3(abs(position.x),position.yz)-vec3(.0237,-.3912,.5055);
      irisUV=vec2(dot(eye.xy,vec2(.8,.6)),eye.z)/.0057;`);
    shader.fragmentShader="varying vec2 irisUV;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
      vec3 sky=reflect(-normalize(vViewPosition),normal);
      float glint=pow(max(0.,dot(sky,normalize(vec3(.22,.48,1.)))),32.);
      float rim=1.-smoothstep(.72,1.02,length(irisUV));
      float pupil=length(irisUV*vec2(${fox?"2.1":"1.0"},1.));
      float iris=rim*smoothstep(.39,.63,pupil);
      outgoingLight=outgoingLight*.21+iris*${fox?"vec3(.27,.088,.014)":"vec3(.22,.111,.026)"}
        +vec3(.91,.94,1.)*glint+vec3(.034,.051,.069)*smoothstep(.38,1.,sky.y);
      #include <opaque_fragment>`);
  };
}

// Modify matching vertices on all submeshes so the teeth and eyes stay
// seated. Keep the index buffers and bind weights for hit reconstruction.
function refine(o,fox){
  const pos=o.geometry.attributes.position,smooth=T.MathUtils.smoothstep;
  const eye=o.material.name==="Wolf_Eyes";
  if(eye)eyes(o.material,fox);
  for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const sign=Math.sign(x),ax=Math.abs(x);
    const ear=smooth(z,.527,.572);
    const snout=1-smooth(y,-.456,-.392);
    const cheek=smooth(ax,.021,.049)*(1-smooth(y,-.348,-.281))*(1-smooth(z,.48,.523));
    const rib=smooth(y,-.287,-.153)*(1-smooth(y,.046,.189))*smooth(z,.179,.271);
    const bib=smooth(y,-.36,-.278)*(1-smooth(y,-.24,-.17))*smooth(z,.2,.32);
    if(eye){
      x+=sign*.0016;
      y+=(y+.391)*.35;
      z+=(z-.505)*.32;
    }
    x*=1+cheek*(fox?.26:.055)-snout*(fox?.215:.09)-rib*(fox?.23:.105)-bib*(fox?.16:.08);
    x+=sign*ear*(fox?.009:.004);
    z+=snout*(fox?.012:.002)+ear*(fox?.004:.016)-rib*(z-.354)*(fox?.146:.061);
    if(!fox&&x>0)z-=ear*.018;
    y-=snout*(fox?.009:.021);
    pos.setXYZ(i,x,y,z);
  }
}

export function canid(asset,variant=scragg){
  const skin=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,0,.3),1.1));
  const root=new T.Group();
  root.add(skin);
  // Narrower torso and more pronounced ears than the source wolf.
  const fox=isFox(variant);
  if(fox)skin.scale.set(.90,1.01,1.13);
  else skin.scale.set(1.25,1.47,1.64);
  let body;
  skin.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    o.material.side=T.FrontSide;
    if(variant===scragg||variant===silver)refine(o,fox);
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
        if(variant===silver){
          const fan=brush*(1-T.MathUtils.smoothstep(y,.463,.567));
          pos.setX(i,pos.getX(i)*(1+.34*fan));
          pos.setZ(i,z+(1.23*brush+.48*fan)*(z-.347));
          pos.setY(i,y+.112*brush);
          continue;
        }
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
  const actor=canid(asset,variant),{root,body}=actor,fox=isFox(variant);
  root.rotation.order="YXZ";
  root.rotation.y=-Math.PI/2;
  // Preselect skin samples for the short ground contact solve.
  const p=new T.Vector3(),paws=[];
  const positions=body.geometry.attributes.position;
  for(let i=0;i<positions.count;i++)if(positions.getZ(i)<.014)paws.push(i);
  function move(elapsed,dt){
    const approach=Math.max(0,(fox?5:4)-elapsed),leave=Math.max(0,elapsed-17);
    const at=x+approach*(fox?.34:.85)-leave*(fox?1.65:2.04);
    const rise=height(at+.3,z)-height(at-.3,z);
    root.position.set(at,height(at,z),z);
    root.rotation.x=Math.atan(rise/.6);
    actor.pose(approach?(fox?"creep":"Walk"):leave?"Run":"Idle",dt);
    // Plant the lowest pad on the bank. Keep the airborne phase of a run.
    if(!leave){
      let floor=Infinity;
      for(const i of paws){
        body.getVertexPosition(i,p).applyMatrix4(body.matrixWorld);
        floor=Math.min(floor,p.y-height(p.x,p.z));
      }
      root.position.y+=.002-floor;
      root.updateMatrixWorld(true);
    }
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
