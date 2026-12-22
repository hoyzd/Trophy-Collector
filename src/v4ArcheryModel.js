import * as T from "../vendor/three.module.min.js";
import {archeryState} from "./v4Archery.js";

// Original stylized game props. Coordinates are artistic scene units only.
export function archeryModel(scene,style){
  const root=new T.Group();scene.add(root);
  const dark=new T.MeshStandardMaterial({color:0x282e2b,roughness:.62});
  const olive=new T.MeshStandardMaterial({color:0x5d6749,roughness:.8});
  const metal=new T.MeshStandardMaterial({color:0x515a5b,metalness:.52,roughness:.35});
  const cord=new T.LineBasicMaterial({color:0xc8b58b});
  const shafts=new T.MeshStandardMaterial({color:0xa79d80,roughness:.6});
  const sightMetal=new T.MeshBasicMaterial({color:0x202725});
  const marker=new T.MeshBasicMaterial({color:0xa6f577});
  function shape(geometry,mat,x,y,z=0){
    const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);root.add(o);return o;
  }
  function box(x,y,z,w,h,d,mat){return shape(new T.BoxGeometry(w,h,d),mat,x,y,z);}
  function limb(points,width){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return shape(new T.TubeGeometry(curve,16,width,8,false),olive,0,0);
  }
  let ends,rest;
  if(style==="compound"){
    box(0,0,0,.12,.32,.13,dark);
    for(const side of [-1,1]){
      limb([[0,side*.12,0],[.12,side*.37,0],[-.02,side*.61,0],[-.17,side*.75,0]],.038);
      shape(new T.TorusGeometry(.095,.023,8,22),metal,-.17,side*.75);
      box(-.04,side*.30,0,.1,.08,.13,metal);
    }
    ends=[[-.17,.75,0],[-.17,-.75,0]];rest=[-.17,0,0];
  }else if(style==="crossbow"){
    box(-.28,0,0,.94,.13,.18,dark);
    box(-.59,-.14,0,.26,.23,.16,olive);
    box(.12,.09,0,.56,.05,.10,metal);
    for(const side of [-1,1]){
      limb([[.31,0,0],[.23,0,side*.33],[.03,0,side*.61]],.045);
      const cam=shape(new T.TorusGeometry(.08,.02,8,22),metal,.03,0,side*.61);cam.rotation.x=Math.PI/2;
    }
    ends=[[.03,0,.61],[.03,0,-.61]];rest=[-.32,.04,0];
  }else throw Error("Unknown game archery style");
  const string=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(...ends[0]),new T.Vector3(...rest),new T.Vector3(...ends[1])]),cord);root.add(string);
  const arrow=box(.20,style==="compound"?0:.09,0,.67,.016,.016,shafts);
  // Original stylized game sight meshes, attached to the preview and field model.
  // The camera aligns with this rendered aperture, rather than a screen reticle.
  const aperture=new T.Vector3(.25,style==="compound"?.24:.25,style==="compound"?.19:0);
  const ring=shape(new T.TorusGeometry(.12,.018,8,40),sightMetal,...aperture.toArray());
  ring.rotation.y=Math.PI/2;ring.name="GameSightHousing";
  const bar=box(aperture.x,aperture.y-.12,aperture.z,.045,.12,.046,sightMetal);
  if(style==="compound"){
    box(aperture.x,aperture.y-.16,aperture.z/2,.05,.045,.19,sightMetal);
  }else{
    const tube=shape(new T.CylinderGeometry(.128,.128,.17,32,1,true),sightMetal,aperture.x-.085,aperture.y,aperture.z);
    tube.rotation.z=Math.PI/2;
  }
  const dot=shape(new T.SphereGeometry(.012,10,8),marker,...aperture.toArray());dot.name="GameSightCenter";
  const resting=new T.Vector3(.49,-.48,-1.72),alignedPosition=new T.Vector3();
  const state=archeryState(style,6);
  function pose(snapshot=state.snapshot()){
    const drawn=style==="compound"?(snapshot.phase==="held"?1:snapshot.phase==="drawing"?snapshot.progress:0):
      snapshot.phase==="ready"?1:snapshot.phase==="reloading"?snapshot.progress:0;
    const center=new T.Vector3(...rest);center.x-=.27*drawn;
    if(style==="crossbow")center.x+=.31*(1-drawn);
    const pos=string.geometry.attributes.position;pos.setXYZ(1,center.x,center.y,center.z);pos.needsUpdate=true;
    string.geometry.computeBoundingSphere();
    arrow.position.x=.20-.27*drawn;
    arrow.visible=["ready","drawing","held","reloading"].includes(snapshot.phase);
  }
  function fieldPose(snapshot,view){
    pose(snapshot);
    const raise=T.MathUtils.smoothstep(view.raise,0,1);
    root.rotation.set(-.06*(1-raise),Math.PI/2,.02*(1-raise));
    alignedPosition.copy(aperture).applyQuaternion(root.quaternion).negate().add(new T.Vector3(0,0,-1.45));
    root.position.copy(resting).lerp(alignedPosition,raise);
    root.updateMatrixWorld(true);
  }
  pose();
  return {root,state,pose,fieldPose,sightCenter:dot,dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of [dark,olive,metal,cord,shafts,sightMetal,marker])m.dispose();root.removeFromParent();}};
}
