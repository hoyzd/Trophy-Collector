import * as T from "../vendor/three.module.min.js";
import {specialists,marsh,ranchLever,twinSporting} from "./specialists.js";
import {twinProp} from "./v4TwinProp.js";
import {catalogProp} from "./v4CatalogProp.js";
import {repeater} from "./series.js";
import { loadAsset } from "./assets.js";
import { rod } from "./models.js";
import {opticArt,workshopPalette} from "./v4WeaponArt.js";

// Presentation only. Profiles index the existing rifle roster, never save data.
// Stock tint, wrap, optic length, hardware and kick.
const profiles = [
  [0xffffff,true,1,0xb5afa1,1],
  [0xffd494,false,1.18,0x92714a,.91],
  [0xbb8467,false,1.42,0x545b66,1.23],
  [0x718fa5,true,1.55,0x303c43,.76],
  [0xf5956d,false,1.72,0xffbd56,1.07],
  [0xffffff,false,1.5,0xcca471,.70],
  [0x83ae83,true,.91,0x394a40,.42],
  [0xbe623e,false,1.25,0xe2b379,1.63],
  [0xffffff,false,1,0x404449,1.38],
  // IDs 9–12 use the separate archery renderer.
  null,null,null,null,
  [0xaab8ad,false,1,0x737b7d,.70],
  [0xffffff,false,1,0x606968,1.05],
];

// A single shared soft flash, anchored to the muzzle in model space.
let glow;
function muzzleFlash() {
  if(!glow){
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=64;
    const ctx=canvas.getContext("2d");
    const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0,"#ffffea");
    gradient.addColorStop(.24,"#ffcb65e0");
    gradient.addColorStop(1,"#ff781000");
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,64,64);
    glow=new T.CanvasTexture(canvas);
  }
  return new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false}));
}

export function rimLight(scene) {
  const rim=new T.DirectionalLight(0xcdeaff,1.6);
  rim.position.set(2,3,-3);
  scene.add(rim);
}

export async function firearm(index, silent, preview=false, frost=false, custom=null) {
  if(specialists[index]?.prop){
    const rig=catalogProp(specialists[index].prop,preview,custom,frost);
    const flash=preview?null:muzzleFlash();
    if(flash){flash.scale.setScalar(.13);flash.visible=false;rig.fx.add(flash);}
    return {...rig,flash};
  }
  if(index===twinSporting){
    const rig=twinProp(preview,custom,frost);
    const flash=preview?null:muzzleFlash();
    if(flash){flash.position.set(.64,.055,0);flash.scale.setScalar(.16);flash.visible=false;rig.upper.add(flash);}
    return {...rig,flash};
  }
  if(index===marsh){
    const body=(await loadAsset("sporting.glb")).scene.clone();
    const root=new T.Group(),slide=body.getObjectByName("Slide");
    root.add(body);
    body.position.set(preview?0:.22,preview?0:-.052,0);
    if(preview)root.scale.setScalar(2.63);
    root.rotation.order="YXZ";
    const flash=preview?null:muzzleFlash();
    if(flash){
      flash.position.set(.625,.052,0);
      flash.scale.setScalar(.19);
      flash.visible=false;
      body.add(flash);
    }
    return {root,flash,slide,cycle(open,pull){slide.position.x=-.063*pull}};
  }
  const [stock,wrapped,length,metal] = profiles[index];
  const special=index===repeater||index===ranchLever;
  const [template,leverModel]=await Promise.all([loadAsset("rifle.glb"),special?loadAsset("repeater.glb"):null]);
  const bolt = template.scene.clone();
  const part = suffix => bolt.getObjectByName("bolt_action_rifle_7_62"+suffix);
  const scope=part("_scope"), wrap=part("_wrap"),slide=part("_bolt_b"),trigger=part("_trigger");
  let body=bolt, receiver=part(""), handle=part("_bolt_a");
  if(special){
    body=new T.Group();
    const wood=leverModel.scene.clone(), lever=wood.getObjectByName("Lever");
    receiver=wood.getObjectByName("Stock");
    // Keep the source's local axes for the lever. Pivot at the front of
    // the loop. Transform the assembled model into the shared view rig.
    handle=new T.Group();
    handle.position.set(0,.014,.31);
    lever.position.copy(handle.position).negate();
    handle.add(lever);
    wood.add(handle);
    wood.rotation.y=-Math.PI/2;
    wood.scale.setScalar(.55);
    wood.position.y=-.019;
    scope.position.set(-.15,.087,-.0138);
    body.add(wood,scope);
  }
  // Never recolor the cached template or another mounted instance.
  function finish(mesh,color) {
    mesh.traverse(child=>{
      if(!child.isMesh)return;
      child.material=child.material.clone();
      child.material.color.setHex(color);
    });
  }
  frost=frost&&!custom;
  const stainColor=new T.Color(stock);
  let maskedStain=false;
  finish(receiver,custom?.stock??stock);
  if(specialists[index]&&!special&&!frost&&!custom){
    // One mesh contains both the stock and barrel. Use the embedded metal
    // channel so wood stain never bleeds onto the blued steel.
    maskedStain=true;
    receiver.material.color.setHex(0xffffff);
    receiver.material.onBeforeCompile=shader=>{
      shader.uniforms.stain={value:stainColor};
      shader.fragmentShader="uniform vec3 stain;\n"+shader.fragmentShader.replace(
        "#include <metalnessmap_fragment>",`
          #include <metalnessmap_fragment>
          float steel=smoothstep(.04,.23,metalnessFactor);
          float tone=dot(diffuseColor.rgb,vec3(.3,.59,.11));
          diffuseColor.rgb=mix((diffuseColor.rgb*.32+tone*.68)*stain*1.45,
            vec3(.69,.78,.84)*tone,steel);`);
    };
  }
  if(frost){
    // Preserve the original wood grain and hardware maps. Frost Birch is
    // cosmetic and only affects this cloned instance of the receiver.
    receiver.traverse(child=>{
      if(!child.isMesh)return;
      child.material.onBeforeCompile=shader=>{
        shader.vertexShader="varying vec3 timber;\n"+shader.vertexShader.replace("#include <begin_vertex>",
          "#include <begin_vertex>\n timber=position;");
        shader.fragmentShader="varying vec3 timber;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
          #include <map_fragment>
          float grain = dot(diffuseColor.rgb,vec3(.299,.587,.114));
          float knot = sin(dot(timber,vec3(107.,24.,31.))+1.7*sin(timber.y*131.)+sin(timber.x*39.));
          vec3 birch=mix(vec3(.12,.22,.28),vec3(.81,.87,.86),smoothstep(-.95,-.72,knot));
          diffuseColor.rgb=mix(diffuseColor.rgb,birch*(.58+grain),smoothstep(.017,.11,grain));
        `);
      };
    });
  }
  if(custom?.pattern){
    // Decorative visual shader on cloned material, not a new gameplay part.
    receiver.traverse(child=>{if(!child.isMesh)return;child.material.onBeforeCompile=shader=>{
      shader.vertexShader="varying vec3 ornamentPos;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nornamentPos=position;");
      shader.fragmentShader="varying vec3 ornamentPos;\n"+shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
      float scroll=abs(sin(ornamentPos.x*114.+sin(ornamentPos.y*85.)*2.));
      float border=step(.87,scroll)*step(.80,abs(cos(ornamentPos.y*92.)));
      vec3 accent=${custom.pattern==="inlay"?"vec3(.91,.65,.22)":"vec3(.78,.81,.86)"};
      diffuseColor.rgb=mix(diffuseColor.rgb,accent,border*.70);`);
    };child.material.customProgramCacheKey=()=>custom.pattern;});
  }
  if(!special)finish(handle,custom?.metal??(frost?0xc89047:metal));
  finish(scope,custom?.metal??(frost?0x80919a:metal));
  wrap.visible=wrapped;
  scope.scale.y=length; // scope has a rotated local axis
  const muzzle = special ? .55 : .596;
  if(silent) rod(body,"#26292b",[muzzle-.022,.052,0],[muzzle+.145,.052,0],.024);
  const root = new T.Group();
  root.add(body);
  const center=new T.Box3().setFromObject(body).getCenter(new T.Vector3());
  body.position.copy(preview ? center : special ? new T.Vector3(-.21,.052,0) : handle.position).negate();
  if(preview) root.scale.setScalar(2.63);
  root.rotation.order="YXZ";
  const flash=preview || silent ? null : muzzleFlash();
  if(flash){
    flash.position.set(muzzle+.025,.052,0);
    flash.scale.setScalar(.16);
    flash.visible=false;
    body.add(flash);
  }
  const pivot=handle.position.x, rest=trigger.position.x;
  function cycle(open,pull,press) {
    if(special){
      handle.rotation.x=.96*pull;
      return;
    }
    handle.rotation.x=-open*1.03;
    handle.position.x=slide.position.x=pivot-.085*pull;
    trigger.position.x=rest-.005*press;
  }
  // Cache cloned-instance material colors so returning to factory equipment
  // does not destroy the selected cosmetic finish or recolor another weapon.
  const initialScale=scope.scale.clone(),scopeColors=[],bodyColors=[];
  scope.traverse(child=>{if(child.isMesh&&child.material?.color)scopeColors.push([child.material,child.material.color.clone()]);});
  receiver.traverse(child=>{if(child.isMesh&&child.material?.color)bodyColors.push([child.material,child.material.color.clone()]);});
  function setWorkshopLook(look={}){
    const opt=opticArt(index,look.optic);
    scope.scale.copy(initialScale);
    for(const [mat,color] of scopeColors){mat.color.copy(color);if(opt)mat.color.setHex(opt.color);}
    if(opt)scope.scale.y*=opt.shape;
    const palette=workshopPalette(look);
    if(maskedStain)stainColor.setHex(Number.isInteger(palette)?palette:stock);
    for(const [mat,color] of bodyColors){mat.color.copy(color);if(!maskedStain&&Number.isInteger(palette))mat.color.setHex(palette);}
    root.updateMatrixWorld(true);
    return {optic:opt?look.optic:"",palette:Number.isInteger(palette)};
  }
  return {root,flash,cycle,scope,handle,slide,trigger,setWorkshopLook};
}

// Original arcade presentation profiles: screen-space animation only.
// No effect on game accuracy, hit resolution, inventory, or equipment timing.
const catalogMotion=Object.freeze({
 "muzzleloader":Object.freeze([.78,1.16,.85]),
 "pistol":Object.freeze([.68,.82,.67]),
 "revolver":Object.freeze([.87,.90,.70]),
 "air-rifle":Object.freeze([.42,.76,.62]),
 "straight-pull":Object.freeze([.86,.94,.85]),
 "falling-block":Object.freeze([.94,1.10,.96]),
 "ar":Object.freeze([.63,.79,.78]),
 "shotgun":Object.freeze([1.02,1.03,.91])
});
export function catalogPresentation(index){
 const key=specialists[index]?.classId;
 return Object.hasOwn(catalogMotion,key)?catalogMotion[key]:null;
}
const smooth = (x,a,b) => T.MathUtils.smoothstep(x,a,b);
export function poseGun(rig,index,time,shot,reload,aim,aspect,reduced=false) {
  const {root,cycle}=rig;
  if(rig.flash)rig.flash.visible=!reduced && shot<.18;
  const progress=reload>0 ? 1-reload : shot;
  const open=smooth(progress,.09,.26)-smooth(progress,.81,.98);
  const pull=smooth(progress,.23,.45)-smooth(progress,.6,.84);
  cycle(open,pull,1-smooth(shot,0,.18),reload);
  const motion=catalogPresentation(index);
  const amplitude=motion&&reduced?.25:1;
  const lift=Math.sin(Math.PI*reload)*(motion?.[1]??1)*amplitude;
  const kick=(motion?.[0]??(specialists[index]?.prop?1:profiles[index][4]))*(1-smooth(shot,0,.48))*amplitude;
  const breath=Math.sin(time*2.1)*.003*(motion?.[2]??1)*amplitude;
  const side=Math.min(1,aspect*.94);
  root.position.set((.118+Math.sin(time*1.26)*.003-.104*aim-.056*lift)*side,
    -.114+breath+.073*aim+.015*kick+.016*lift,-.325+.044*kick-.082*lift);
  root.rotation.set(-.01-.31*lift,Math.PI/2+(.162-.16*aim)*side+.47*lift,
    .032+.087*kick+.15*lift+breath);
  root.rotateX(-.09+(index===marsh?0:.12*open)+.7*lift);
}
