import {deer} from "./reserve.js";
import {crown} from "./anatomy.js";
import {collect} from "./population.js";
import {selectVisibleShed} from "./v4ShedProof.js";
import * as T from "../vendor/three.module.min.js";
// Each static field shed is a single mesh. Keep the individual parts in
// the inspector, where the player can focus on any measured point.
function combine(group){
  const geo=new T.BufferGeometry(),indices=[];
  let offset=0;
  for(const key of ["position","normal","color"]){
    const data=[];
    for(const m of group.children)data.push(...m.geometry.attributes[key].array);
    geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  }
  for(const m of group.children){
    for(const i of m.geometry.index.array)indices.push(offset+i);
    offset+=m.geometry.attributes.position.count;
    m.geometry.dispose();
  }
  geo.setIndex(indices);
  const mesh=new T.Mesh(geo,group.children[0].material);
  group.parent.add(mesh);
  group.removeFromParent();
  return mesh;
}
export function shedField(scene,w,button,save,notify,height,accept=item=>item.c===undefined,onCollect,blocked){
  const objects=new Map();
  let focused;
  function sync(){
    for(const [item,mesh] of objects)if(!w.ground.includes(item)||!accept(item)){
      mesh.removeFromParent();
      mesh.traverse(o=>o.geometry?.dispose());
      objects.delete(item);
    }
    for(const item of w.ground){
      if(!accept(item)||objects.has(item))continue;
      const spec=deer.find(s=>s.name===item.species);
      const mesh=combine(crown(scene,spec,item.genes,false,item.side));
      mesh.scale.setScalar(.01);
      mesh.rotation.set(1.36,item.side*.4,0);
      const box=new T.Box3().setFromObject(mesh,true);
      mesh.position.set(item.x,height(item.x,item.z)+.025-box.min.y,item.z);
      mesh.userData.center=box.getCenter(new T.Vector3()).add(mesh.position);
      objects.set(item,mesh);
    }
    button.hidden=true;
    focused=null;
  }
  function scan(camera,glass){
    focused=null;
    if(glass){
      const origin=new T.Vector3(),direction=new T.Vector3(),ray=new T.Raycaster();
      camera.getWorldPosition(origin);
      focused=selectVisibleShed(objects,mesh=>mesh.userData.center.clone().project(camera),mesh=>{
        direction.copy(mesh.userData.center).sub(origin);
        const distance=direction.length();
        if(distance<=0)return false;
        ray.set(origin,direction.normalize());
        return !blocked?.(ray,distance);
      });
    }
    button.hidden=!focused;
    if(focused)button.textContent="Collect · "+focused.species+" "+(focused.side<0?"L":"R");
  }
  button.onpointerdown=e=>{
    e.preventDefault();
    if(!focused)return;
    const item=focused;
    const result=accept(item)&&collect(w,item);
    if(result){notify(result);onCollect?.(item);save()}
    sync();
  };
  sync();
  return {sync,scan};
}
