import * as T from "../vendor/three.module.min.js";
import {archeryState,drawStyle} from "./v4Archery.js";

// Original stylized game props. Coordinates are artistic scene units only.
export function archeryModel(scene,style){
  const root=new T.Group();scene.add(root);
  const dark=new T.MeshStandardMaterial({color:0x282e2b,roughness:.62});
  const olive=new T.MeshStandardMaterial({color:0x5d6749,roughness:.8});
  const metal=new T.MeshStandardMaterial({color:0x515a5b,metalness:.52,roughness:.35});
  const cord=new T.LineBasicMaterial({color:0xc8b58b});
  const shafts=new T.MeshStandardMaterial({color:0xa79d80,roughness:.6});
  const sightMetal=new T.MeshStandardMaterial({color:0x242b2b,roughness:.46,metalness:.54});
  const trim=new T.MeshStandardMaterial({color:0x768078,roughness:.4,metalness:.6});
  const grip=new T.MeshStandardMaterial({color:0x191e1c,roughness:.94});
  let gripMesh;
  const marker=new T.MeshBasicMaterial({color:0xa6f577});
  function shape(geometry,mat,x,y,z=0){
    const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);root.add(o);return o;
  }
  function box(x,y,z,w,h,d,mat){return shape(new T.BoxGeometry(w,h,d),mat,x,y,z);}
  // Beveled illustrative silhouettes and trim only; not engineering geometry.
  function panel(points,depth,mat,x=0,y=0,z=0){
    const s=new T.Shape();points.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
    const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,steps:1,curveSegments:8});
    geo.translate(0,0,-depth/2);return shape(geo,mat,x,y,z);
  }
  function limb(points,width){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return shape(new T.TubeGeometry(curve,16,width,8,false),olive,0,0);
  }
  let ends,rest;
  if(style==="compound"){
    panel([[-.075,-.23],[.045,-.30],[.13,-.18],[.08,-.06],[.08,.07],[.14,.19],[.05,.30],[-.08,.23],[-.04,.11],[-.045,-.11]],.10,dark);
    gripMesh=panel([[-.09,-.12],[.04,-.15],[.065,-.07],[.065,.08],[.035,.15],[-.09,.12]],.14,grip);
    for(const side of [-1,1]){
      panel([[-.045,.145],[.055,.145],[.10,.20],[.025,.25],[-.035,.22]],.014,trim,0,0,side*.061);
      panel([[-.045,-.145],[.055,-.145],[.10,-.20],[.025,-.25],[-.035,-.22]],.014,trim,0,0,side*.061);
    }
    for(const side of [-1,1]){
      limb([[0,side*.12,0],[.12,side*.37,0],[-.02,side*.61,0],[-.17,side*.75,0]],.038);
      shape(new T.TorusGeometry(.095,.023,12,32),metal,-.17,side*.75);
      shape(new T.CylinderGeometry(.039,.039,.09,20),trim,-.17,side*.75).rotation.x=Math.PI/2;
      shape(new T.TorusGeometry(.061,.008,8,24),dark,-.17,side*.75,.037);
      box(-.04,side*.30,0,.1,.08,.13,metal);
    }
    ends=[[-.17,.75,0],[-.17,-.75,0]];rest=[-.17,0,0];
  }else if(style==="crossbow"){
    panel([[-.81,.025],[-.63,.06],[-.39,.055],[-.22,.09],[.22,.07],[.25,-.055],[-.34,-.075],[-.51,-.13],[-.76,-.15],[-.83,-.105]],.16,olive);
    gripMesh=panel([[-.58,-.055],[-.39,-.085],[-.47,-.25],[-.59,-.27],[-.62,-.21]],.14,grip);
    panel([[-.83,.025],[-.80,.03],[-.76,-.14],[-.82,-.15]],.18,grip);
    for(const side of [-1,1]){
      panel([[-.70,-.04],[-.45,-.015],[-.37,-.045],[-.54,-.10],[-.70,-.105]],.012,dark,0,0,side*.092);
      panel([[-.24,-.02],[.15,.018],[.20,-.03],[-.21,-.045]],.012,trim,0,0,side*.091);
    }
    box(.12,.09,0,.56,.05,.10,metal);
    for(const side of [-1,1]){
      limb([[.31,0,0],[.23,0,side*.33],[.03,0,side*.61]],.045);
      const cam=shape(new T.TorusGeometry(.08,.02,8,22),metal,.03,0,side*.61);cam.rotation.x=Math.PI/2;
    }
    ends=[[.03,0,.61],[.03,0,-.61]];rest=[-.32,.04,0];
  }else if(style==="recurve"||style==="longbow"){
    // Original illustrative silhouettes; all dimensions are arbitrary scene
    // art units. Reuse the same animated string and projectile rig.
    const traditional=new T.MeshStandardMaterial({color:style==="longbow"?0xb28a62:0x73796b,roughness:.58});
    const height=style==="longbow"?.94:.78;
    for(const side of [-1,1]){
      const outline=style==="longbow"?
        [[.03,side*.06,0],[.09,side*.34,0],[.02,side*.65,0],[-.15,side*height,0]]:
        [[.04,side*.08,0],[.12,side*.32,0],[-.08,side*.59,0],[-.01,side*height,0]];
      const curve=new T.CatmullRomCurve3(outline.map(p=>new T.Vector3(...p)));
      shape(new T.TubeGeometry(curve,32,.023,10,false),traditional,0,0);
      shape(new T.TubeGeometry(curve,32,.009,6,false),trim,0,0,.021);
    }
    gripMesh=panel([[-.05,-.12],[.05,-.12],[.07,.12],[-.045,.12]],.08,grip);
    const tip=style==="longbow"?-.15:-.01;
    ends=[[tip,height,0],[tip,-height,0]];rest=[tip,0,0];
    root.userData.traditionalMaterial=traditional;
  }else throw Error("Unknown game archery style");
  const string=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(...ends[0]),new T.Vector3(...rest),new T.Vector3(...ends[1])]),cord);root.add(string);
  const arrow=box(.20,drawStyle(style)?0:.09,0,.67,.016,.016,shafts);
  // Original stylized game sight meshes, attached to the preview and field model.
  // The camera aligns with this rendered aperture, rather than a screen reticle.
  const traditional=style==="recurve"||style==="longbow";
  const aperture=traditional?new T.Vector3(.25,.08,.04):new T.Vector3(.25,style==="compound"?.24:.25,style==="compound"?.19:0);
  const ring=shape(new T.TorusGeometry(.12,.018,8,40),sightMetal,...aperture.toArray());
  ring.rotation.y=Math.PI/2;ring.name="GameSightHousing";
  const bar=box(aperture.x,aperture.y-.12,aperture.z,.045,.12,.046,sightMetal);
  if(style==="compound"){
    box(aperture.x,aperture.y-.16,aperture.z/2,.05,.045,.19,sightMetal);
  }else{
    const tube=shape(new T.CylinderGeometry(.128,.128,.17,32,1,true),sightMetal,aperture.x-.085,aperture.y,aperture.z);
    tube.rotation.z=Math.PI/2;
  }
  const edge=shape(new T.TorusGeometry(.12,.005,8,40),trim,aperture.x+.013,aperture.y,aperture.z);
  edge.rotation.y=Math.PI/2;
  const dot=shape(new T.SphereGeometry(.009,12,10),marker,...aperture.toArray());dot.name="GameSightCenter";
  // Traditional bows retain the game HUD reference; no fictional scope is
  // visible on their model. Hidden meshes remain excluded from preview bounds.
  if(traditional){ring.visible=false;bar.visible=false;edge.visible=false;dot.visible=false;root.children.filter(o=>o.material===sightMetal).forEach(o=>o.visible=false);}
  root.userData.virtualSight=traditional?"hud":"mesh";
  const resting=new T.Vector3(.49,-.48,-1.72),alignedPosition=new T.Vector3();
  const state=archeryState(style,6);
  function pose(snapshot=state.snapshot()){
    const drawn=drawStyle(style)?(snapshot.phase==="held"?1:snapshot.phase==="drawing"?snapshot.progress:0):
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
  const baseGrip=grip.color.getHex();
  function setPartLook(look={}){
    grip.color.setHex(look.grip?.color??baseGrip);
    gripMesh.scale.setScalar(look.grip?.style===1?1.07:look.grip?.style===2?.94:1);
    cord.color.setHex(look.string?.color??0xc8b58b);
    shafts.color.setHex(look.arrow?.color??look.bolt?.color??0xa79d80);
  }
  pose();
  return {root,state,pose,fieldPose,setPartLook,sightCenter:dot,dispose(){root.traverse(o=>o.geometry?.dispose());for(const m of [dark,olive,metal,cord,shafts,sightMetal,marker,trim,grip,root.userData.traditionalMaterial])m?.dispose();root.removeFromParent();}};
}
