import * as T from "../vendor/three.module.min.js";
import {workshopPalette} from "./v4WeaponArt.js";

// Original stylized game prop. Coordinates are arbitrary display-space art
// units only. This is a decorative silhouette, not a functional mechanism.
export function twinProp(preview=false,custom=null,frost=false){
 const root=new T.Group(),body=new T.Group(),upper=new T.Group();
 root.add(body);body.add(upper);
 const timber=new T.MeshStandardMaterial({color:custom?.stock??(frost?0xaebdc0:0x8c5537),roughness:.68});
 const steel=new T.MeshStandardMaterial({color:custom?.metal??0x50575b,roughness:.34,metalness:.52});
 const trim=new T.MeshStandardMaterial({color:0xaeb8b6,roughness:.52,metalness:.48});
 const shadow=new T.MeshStandardMaterial({color:0x242925,roughness:.82});
 function mesh(parent,geometry,material,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,material);o.position.set(x,y,z);parent.add(o);return o;
 }
 function silhouette(parent,points,depth,material,z=0){
  const s=new T.Shape();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();
  const o=mesh(parent,new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3}),material);
  o.position.z=z-depth/2;return o;
 }
 silhouette(body,[[-.64,.035],[-.34,.04],[-.22,-.025],[-.09,-.02],[-.06,-.13],[-.25,-.15],[-.33,-.22],[-.64,-.24]],.09,timber);
 silhouette(body,[[-.66,.04],[-.63,.04],[-.63,-.24],[-.66,-.24]],.11,shadow);
 silhouette(body,[[-.18,.045],[.03,.045],[.07,-.065],[-.12,-.105],[-.18,-.055]],.11,steel);
 for(const z of [-.038,.038]){
  const rail=mesh(upper,new T.CapsuleGeometry(.027,.54,4,14),steel,.30,.055,z);
  rail.rotation.z=Math.PI/2;
 }
 silhouette(upper,[[.04,.035],[.32,.035],[.34,-.035],[.08,-.065]],.105,timber);
 for(const z of [-.065,.065]){
  const detail=mesh(body,new T.SphereGeometry(.041,16,10),trim,-.073,-.022,z);
  detail.scale.set(.88,.72,.12);
 }
 const loop=mesh(body,new T.TorusGeometry(.052,.012,8,24),shadow,-.17,-.14);
 loop.scale.x=1.5;
 body.position.set(preview?0:.12,preview?.08:-.045,0);
 if(preview)root.scale.setScalar(2.63);
 root.rotation.order="YXZ";
 // Decorative game-art medallion and curved inlays add visual identity without functional detail.
 for(const z of [-.060,.060]){
  const badge=mesh(body,new T.SphereGeometry(.025,18,12),trim,-.47,-.085,z);badge.scale.set(.6,1,.14);
  const inlay=mesh(body,new T.TorusGeometry(.023,.0035,6,24),trim,-.47,-.085,z);inlay.scale.y=1.45;
 }
 const base=timber.color.clone();
 return {root,upper,cycle(open,_pull,_press,reload=0){upper.rotation.z=reload>0?-.52*open:0;},
 setWorkshopLook(look={}){timber.color.copy(base);const palette=workshopPalette(look);if(Number.isInteger(palette))timber.color.setHex(palette);return {optic:"",palette:Number.isInteger(palette)};}};
}
