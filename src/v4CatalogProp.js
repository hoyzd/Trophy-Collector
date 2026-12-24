import * as T from "../vendor/three.module.min.js";
import {workshopPalette} from "./v4WeaponArt.js";

// Original decorative 3-D game props. All coordinates are arbitrary scene-art
// units; these closed silhouettes do not represent functional mechanisms.
const designs=Object.freeze({
 heritage:{wood:0x76513a,metal:0x4a5154,accent:0xb99b62,outline:[[-.72,.025],[-.44,.05],[-.22,-.01],[.08,.01],[.4,.015],[.41,-.065],[-.14,-.08],[-.34,-.13],[-.61,-.21],[-.72,-.22]],overlay:[[-.22,.055],[.69,.055],[.69,.015],[-.22,.015]],motion:"sweep",long:true},
 compact:{wood:0x3d4b49,metal:0x555d61,accent:0x9bafaa,outline:[[-.28,.015],[.07,.025],[.08,-.065],[-.1,-.08],[-.19,-.31],[-.31,-.27],[-.26,-.09]],overlay:[[-.28,.085],[.32,.085],[.32,-.02],[-.28,-.02]],motion:"glide",long:false},
 wheel:{wood:0x815840,metal:0x70787a,accent:0xb8a080,outline:[[-.25,.025],[.09,.03],[.12,-.09],[-.13,-.09],[-.22,-.29],[-.36,-.26],[-.32,-.13]],overlay:[[-.11,.085],[.42,.075],[.42,.015],[.08,.015],[.07,-.07],[-.11,-.07]],motion:"turn",long:false},
 air:{wood:0x55675b,metal:0x4e595e,accent:0x8f9c8a,outline:[[-.68,.04],[-.42,.035],[-.21,-.015],[.27,.015],[.42,-.06],[-.12,-.09],[-.22,-.22],[-.35,-.18],[-.39,-.10],[-.68,-.19]],overlay:[[-.21,.095],[.62,.095],[.62,.025],[-.21,.025]],motion:"glide",long:true},
 straight:{wood:0x73594c,metal:0x586167,accent:0x9caaa8,outline:[[-.68,.065],[-.39,.05],[-.2,-.01],[.44,.025],[.46,-.06],[-.1,-.11],[-.26,-.21],[-.39,-.14],[-.68,-.19]],overlay:[[-.2,.09],[.65,.09],[.65,.03],[-.20,.03]],motion:"glide",long:true},
 block:{wood:0x83563b,metal:0x6e7774,accent:0xb6a37f,outline:[[-.65,.02],[-.39,.035],[-.23,-.02],[.3,.005],[.35,-.065],[-.17,-.1],[-.31,-.16],[-.61,-.21],[-.65,-.19]],overlay:[[-.20,.085],[.64,.085],[.64,.025],[-.20,.025]],motion:"sweep",long:true},
 sport:{wood:0x3a4645,metal:0x49545b,accent:0x82968e,outline:[[-.64,.04],[-.38,.04],[-.29,-.025],[-.08,-.015],[.43,.02],[.44,-.09],[.06,-.085],[-.04,-.22],[-.15,-.23],[-.22,-.08],[-.38,-.12],[-.64,-.17]],overlay:[[-.22,.10],[.56,.10],[.56,.04],[-.22,.04]],motion:"glide",long:true},
 reed:{"wood":8873286,"metal":5462619,"accent":8886670,"outline":[[-0.73,0.035],[-0.48,0.045],[-0.29,-0.02],[0.22,0.025],[0.32,-0.035],[0.18,-0.09],[-0.21,-0.08],[-0.43,-0.14],[-0.69,-0.22],[-0.73,-0.19]],"overlay":[[-0.21,0.095],[0.78,0.095],[0.78,0.032],[0.37,0.032],[0.33,-0.025],[-0.21,-0.025]],"motion":"glide","long":true},
 upland:{"wood":9792847,"metal":7831168,"accent":12100211,"outline":[[-0.76,0.055],[-0.47,0.055],[-0.27,0.005],[0.3,0.02],[0.39,-0.025],[0.28,-0.065],[-0.22,-0.065],[-0.4,-0.15],[-0.73,-0.19],[-0.76,-0.16]],"overlay":[[-0.18,0.135],[0.82,0.135],[0.82,0.015],[0.24,0.015],[0.15,-0.035],[-0.18,-0.035]],"motion":"sweep","long":true},
 solo:{"wood":6576459,"metal":6778482,"accent":10659233,"outline":[[-0.34,0.075],[-0.12,0.08],[0.16,0.015],[0.14,-0.06],[-0.08,-0.09],[-0.19,-0.34],[-0.33,-0.29],[-0.28,-0.12],[-0.34,-0.055]],"overlay":[[-0.18,0.11],[0.52,0.11],[0.52,0.025],[0.05,0.025],[-0.05,-0.04],[-0.18,-0.035]],"motion":"sweep","long":false}
});
export const catalogPropStyles=Object.freeze(Object.keys(designs));
export function catalogProp(style,preview=false,custom=null,frost=false){
 const d=designs[style];if(!Object.hasOwn(designs,style))throw Error("Unknown game prop style");
 const root=new T.Group(),body=new T.Group(),detail=new T.Group(),fx=new T.Group();root.add(body);body.add(detail,fx);
 const surface=new T.MeshStandardMaterial({color:custom?.stock??(frost?0xaeb9b4:d.wood),roughness:.56});
 const metal=new T.MeshStandardMaterial({color:custom?.metal??d.metal,roughness:.38,metalness:.35});
 const accent=new T.MeshStandardMaterial({color:d.accent,roughness:.46,metalness:.25});
 const dark=new T.MeshStandardMaterial({color:0x242d2c,roughness:.77});
 function silhouette(group,points,depth,material){
  const shape=new T.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.015,bevelThickness:.012,bevelSegments:3});
  const mesh=new T.Mesh(geometry,material);mesh.position.z=-depth/2;group.add(mesh);return mesh;
 }
 silhouette(body,d.outline,.11,surface);
 silhouette(detail,d.overlay,.095,metal);
 const cx=d.long?-.18:-.12,cy=d.long?-.035:-.055;
 for(const z of [-.068,.068]){
  const ornament=new T.Mesh(new T.SphereGeometry(.035,16,10),accent);ornament.position.set(cx,cy,z);ornament.scale.set(.8,.92,.13);body.add(ornament);
  const badge=new T.Mesh(new T.SphereGeometry(.025,12,8),dark);badge.position.set(cx-.085,cy-.015,z);badge.scale.set(1.1,.6,.14);body.add(badge);
 }
 if(style==="wheel"){
  const emblem=new T.Mesh(new T.SphereGeometry(.094,24,16),metal);emblem.position.set(-.025,.005,0);emblem.scale.set(1,.86,.75);detail.add(emblem);
 }
 fx.position.set(Math.max(...d.overlay.map(p=>p[0])),.08,0);
 body.position.set(preview?0:(d.long?.12:.16),preview?.06:-.07,0);
 if(preview)root.scale.setScalar(2.63);root.rotation.order="YXZ";
 root.userData.catalogStyle=style;
 const initial=surface.color.clone();
 function cycle(open=0,pull=0,_press=0,reload=0){
  detail.position.x=detail.rotation.z=detail.rotation.x=0;
  const activity=Math.max(0,Math.min(1,Number.isFinite(reload)?reload:0));
  if(d.motion==="sweep")detail.rotation.z=-.22*Math.sin(Math.PI*activity);
  else if(d.motion==="turn")detail.rotation.x=.40*Math.sin(Math.PI*activity);
  else detail.position.x=-.035*Math.max(0,Math.min(1,Number.isFinite(pull)?pull:0));
 }
 function setWorkshopLook(look={}){
  surface.color.copy(initial);const palette=workshopPalette(look);
  if(Number.isInteger(palette))surface.color.setHex(palette);
  return {optic:"",palette:Number.isInteger(palette)};
 }
 return {root,detail,fx,cycle,setWorkshopLook};
}
