import * as T from "../vendor/three.module.min.js";
// Texture loading fails closed: no invisible marker can award a clue.
export async function loadExpansionEvidence(artifacts=[]){
 const loaded=new Map();
 try{
  for(const a of artifacts){
   const texture=await new T.TextureLoader().loadAsync(a.asset);
   texture.colorSpace=T.SRGBColorSpace;loaded.set(a.id,texture);
  }
  return loaded;
 }catch(error){for(const t of loaded.values())t.dispose();throw error;}
}
export function expansionEvidenceField(scene,terrain,artifacts,textures){
 const nodes=new Map(),read=new Set(),ray=new T.Raycaster(),origin=new T.Vector3(),point=new T.Vector3();
 for(const a of artifacts){
  const texture=textures?.get(a.id);
  if(!texture)throw Error("Missing authored field evidence");
  const geometry=new T.PlaneGeometry(a.width,a.height),material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(a.x,terrain.height(a.x,a.z)+a.height*.5+.35,a.z);
  mesh.lookAt(0,mesh.position.y,0);scene.add(mesh);mesh.updateMatrixWorld(true);
  nodes.set(a.id,{a,mesh});
 }
 return {
  scan(camera){
   ray.setFromCamera(new T.Vector2(),camera);
   let nearest=null;
   for(const {a,mesh} of nodes.values()){
    if(read.has(a.id))continue;
    const hit=ray.intersectObject(mesh,false)[0];
    if(hit&&(!nearest||hit.distance<nearest.distance)&&!terrain.blocked(ray,hit.distance))nearest={a,distance:hit.distance};
   }
   return nearest?{...nearest.a,distanceM:nearest.distance}:null;
  },
  acknowledge(id){if(!nodes.has(id)||read.has(id))return false;read.add(id);return true;},
  dispose(){for(const {mesh} of nodes.values()){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();}for(const t of textures?.values()??[])t.dispose();nodes.clear();}
 };
}
