import {expansionSiteForSlot,expansionWater} from "./v4ExpansionTerrain.js";
import {expansionSiteWildlifeWeight} from "./v4ExpansionEcology.js";
import * as T from "../vendor/three.module.min.js";
// Drivers are compiled, reviewed animation implementations. An empty registry
// deliberately prevents a scripted contract from becoming playable as a still
// image or a timer. No driver can be registered by a profile/save/UI payload.
const drivers=new Map(),verifiedWitnesses=new WeakSet();
export const sceneEventDriver=id=>drivers.get(id)??null;
const key=value=>typeof value==="string"&&/^[a-z0-9.-]{1,128}$/.test(value);
const finite=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const position=(p,site)=>p&&finite(p.x,-site.half+2,site.half-2)&&finite(p.z,-site.far+2,-5);
export function bindSceneEvent(raw,where,region,species,driver=sceneEventDriver(raw?.driver)){
 const site=expansionSiteForSlot(region,where?.site);
 if(!raw||raw.kind!=="protected-scene"||!site||raw.site!==where.site||raw.region!==region||raw.id!==where.evidenceId||raw.species!==where.species||
 !key(raw.id)||!(/^[a-z0-9-]{1,48}$/.test(raw.revision??""))||!key(raw.driver)||driver?.id!==raw.driver||driver?.revision!==raw.revision||typeof driver.create!=="function"||
 !Array.isArray(raw.actors)||raw.actors.length!==2||!Array.isArray(species)||raw.actors.map(a=>a?.role).join(",")!=="predator,prey"||
 raw.actors[0].species!==raw.species||raw.actors[0].species===raw.actors[1].species||
 raw.actors.some(a=>!a||!species.includes(a.species)||!key(a.bodyVersion)||!expansionSiteWildlifeWeight(region,a.species,raw.site))||
 !position(raw.contact,site)||!position(raw.departure,site)||!finite(raw.contactRadius,.2,4)||!finite(raw.witnessSeconds,.3,3)||
 Math.hypot(raw.contact.x-raw.departure.x,raw.contact.z-raw.departure.z)<3||
 (raw.waterExit===true&&(!site.water||!expansionWater(site,raw.departure.x,raw.departure.z)||expansionWater(site,raw.contact.x,raw.contact.z))))return null;
 return Object.freeze({...raw,actors:Object.freeze(raw.actors.map(a=>Object.freeze({...a}))),contact:Object.freeze({...raw.contact}),departure:Object.freeze({...raw.departure})});
}
// A witness observes rendered protected actors rather than accepting a driver's
// claim or a time marker. This is the shared verifier, not animation content.
// Neither an encounter nor these actors belongs to the harvestable census.
export function protectedSceneWitness(profile,scene,actors,terrain){
 if(!profile||!scene?.isScene||!Array.isArray(actors)||actors.length!==2||typeof terrain?.blocked!=="function"||
 actors.some((a,i)=>!a?.root?.isObject3D||a.root.parent!==scene||a.target!==false||a.record||a.spec?.name!==profile.actors[i].species||a.bodyVersion!==profile.actors[i].bodyVersion))return null;
 let phase="approach",seen=0,contactSeen=false,closed=false,largestMovement=0;
 const origin=actors.map(a=>a.root.position.clone()),ray=new T.Raycaster(),screen=new T.Vector2();
 const near=(point,p,r)=>Math.hypot(point.x-p.x,point.z-p.z)<=r;
 const valid=()=>actors.every(a=>a.root.parent===scene&&a.root.visible&&a.target===false&&!a.record);
 const observable=(camera,i)=>{
  ray.setFromCamera(screen,camera);
  const hit=ray.intersectObject(actors[i].root,true).find(h=>h.object.isMesh&&h.object.visible&&h.distance>0);
  return !!hit&&!terrain.blocked(ray,hit.distance);
 };
 return Object.freeze({
  observe(camera,dt,{glass=false}={}){
   if(closed||!valid()||!camera?.isCamera||!finite(dt,0,.25))return null;
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   const [p,q]=actors.map(a=>a.root.position);
   largestMovement=Math.max(largestMovement,p.distanceTo(origin[0]),q.distanceTo(origin[1]));
   if(phase==="approach"&&largestMovement>.5&&near(p,profile.contact,profile.contactRadius)&&near(q,profile.contact,profile.contactRadius)&&p.distanceTo(q)<=profile.contactRadius){phase="contact";}
   if(phase==="contact"){
    if(glass&&(observable(camera,0)||observable(camera,1))&&p.distanceTo(q)<=profile.contactRadius){seen+=dt;if(seen>=profile.witnessSeconds)contactSeen=true;}
    if(near(p,profile.departure,profile.contactRadius)&&near(q,profile.departure,profile.contactRadius))phase="departure";
   }
   if(phase==="departure"&&contactSeen&&glass&&(observable(camera,0)||observable(camera,1))){closed=true;const proof=Object.freeze({kind:"protected-scene",id:profile.id,species:profile.species,region:profile.region,site:profile.site,revision:profile.revision});verifiedWitnesses.add(proof);return proof;}
   return null;
  },
  abandon(){closed=true;}
 });
}

// Evidence objects are issued only by the live witness above, and consumed
// exactly once by the bound surveying session. A copied profile is no proof.
export function consumeSceneWitness(proof,profile){
 if(!verifiedWitnesses.has(proof)||!profile||proof.id!==profile.id||proof.species!==profile.species||proof.region!==profile.region||proof.site!==profile.site||proof.revision!==profile.revision)return false;
 verifiedWitnesses.delete(proof);return true;
}
// Live field lifecycle for compiled drivers only. Drivers animate independent,
// protected actors, outside normal population/harvest management. All their
// geometry is subject to the real terrain visibility check.
export function expansionSceneField(scene,terrain,profiles,build,roster){
 if(!Array.isArray(profiles)||!profiles.length||typeof build!=="function")return null;
 const active=[];
 const dispose=()=>{for(const e of active.splice(0)){e.witness.abandon();e.event.dispose();}};
 try{
  for(const profile of profiles){
   const driver=sceneEventDriver(profile.driver);
   if(!driver||driver.revision!==profile.revision)throw Error("Unreviewed scripted scene driver");
   const event=driver.create({scene,terrain,profile,build,roster});
   if(!event||typeof event.update!=="function"||typeof event.dispose!=="function")throw Error("Invalid scripted scene driver lifecycle");
   const witness=protectedSceneWitness(profile,scene,event.actors,terrain);
   if(!witness){event.dispose();throw Error("Invalid protected scene participants");}
   active.push({event,witness});
  }
 }catch(error){dispose();throw error;}
 return Object.freeze({
  step(dt,camera,glass){
   const evidence=[];for(const e of active){e.event.update(dt);const proof=e.witness.observe(camera,dt,{glass});if(proof)evidence.push(proof);}return evidence;
  },dispose
 });
}
