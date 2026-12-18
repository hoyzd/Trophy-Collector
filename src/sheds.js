import {deer} from "./reserve.js";
import {crown} from "./anatomy.js";
import {collect} from "./population.js";
import * as T from "../vendor/three.module.min.js";
export function shedField(scene,w,button,save,notify){
  const objects=new Map();
  let focused;
  function sync(){
    for(const [item,mesh] of objects)if(!w.ground.includes(item)){
      mesh.removeFromParent();
      mesh.traverse(o=>o.geometry?.dispose());
      objects.delete(item);
    }
    for(const item of w.ground){
      if(objects.has(item))continue;
      const spec=deer.find(s=>s.name===item.species);
      const mesh=crown(scene,spec,item.genes,false,item.side);
      mesh.scale.setScalar(.01);
      mesh.rotation.set(1.36,item.side*.4,0);
      const box=new T.Box3().setFromObject(mesh,true);
      mesh.position.set(item.x,.025-box.min.y,item.z);
      objects.set(item,mesh);
    }
    button.hidden=true;
    focused=null;
  }
  function scan(camera,glass){
    focused=null;
    let best=.57;
    if(glass)for(const [item,mesh] of objects){
      const p=new T.Box3().setFromObject(mesh).getCenter(new T.Vector3()).project(camera);
      const d=Math.hypot(p.x,p.y);
      if(p.z<1&&d<best){best=d;focused=item}
    }
    button.hidden=!focused;
    if(focused)button.textContent="Collect · "+focused.species+" "+(focused.side<0?"L":"R");
  }
  button.onpointerdown=e=>{
    e.preventDefault();
    if(!focused)return;
    notify(collect(w,focused));
    sync();save();
  };
  sync();
  return {sync,scan};
}
