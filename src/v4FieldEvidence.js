import {recoveredCameraSites} from "./v4CameraProof.js";
import {harvestEvent} from "./v4Objectives.js";
import {shedProof} from "./v4ShedProof.js";
// Mission evidence is separate from the approximate public binocular profile.
// Only the hunt's confirmed ray, persisted farm clock and actual recovered records qualify.
const text=x=>typeof x==="string"&&x.length>0;
const finite=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
export function createFieldEvidence({world,account,region,sessionId,readConditions,species,emit,cameras=false}={}){
 if(region!==7||!world?.farm||!text(sessionId)||typeof readConditions!=="function"||typeof emit!=="function")return null;
 let subject,since,last,lastGlass,serial=0;
 const emitted=new Set();
 function context(){
  const site=world.farm.site;
  if(!Number.isSafeInteger(site)||site<0||site>=6||!finite(world.seconds))return null;
  const sky=readConditions(world);
  if(!sky||!finite(sky.hour)||sky.hour>=24||!text(sky.weather))return null;
  return {sessionId,region,site,hour:sky.hour,weather:sky.weather,gameSeconds:world.seconds};
 }
 function reset(){subject=since=last=undefined}
 function submit(proof,ctx=context()){
  if(!proof||!ctx||proof.sessionId!==sessionId||proof.region!==region||proof.site!==ctx.site||
     !text(proof.id)||emitted.has(proof.id))return null;
  if(proof.kind!=="sighting")emitted.add(proof.id);
  const event={...proof,...ctx};
  if(Array.isArray(proof.cameraSites))event.cameraSites=[...proof.cameraSites];
  return emit(event);
 }
 function observe(actor,distanceM,now,clear){
  const ctx=context(),g=actor?.genes;
  if(clear!==true||!ctx||!finite(now)||!finite(distanceM)||actor?.mode==="down"||
     actor?.root?.visible===false||!text(actor?.record?.seed)||g?.seed!==actor.record.seed||!text(actor?.spec?.name)){
   reset();return null;
  }
  // Do not carry dwell over to another actor, viewpoint, behavior or weather.
  const key=JSON.stringify([g.seed,ctx.site,actor.mode,ctx.weather,Math.floor(ctx.hour)]);
  if(subject!==key||now<last||now-last>.45){subject=key;since=now;serial++}
  last=now;
  if(now-since<.65)return null;
  // Range can change after an animal has been identified; exact proof remains
  // private to the objective engine and count objectives use distinct identity.
  const id="glass/"+g.seed+"/"+ctx.site+"/"+serial+"/"+Math.floor(distanceM*100);
  if(id===lastGlass)return null;
  lastGlass=id;
  return submit({id,kind:"sighting",sessionId,region,site:ctx.site,animalId:g.seed,species:actor.spec.name,
   sex:g.sex,age:g.age,points:g.metrics?.points,score:g.score,weightKg:g.kg,
   ...(cameras?{cameraSites:recoveredCameraSites(world,g.seed,region)}:{}),
   form:g.form,stage:g.stage,coat:g.coat,mode:actor.mode,distanceM},ctx);
 }
 function recover(report){
  if(!Array.isArray(account?.harvests)||!account.harvests.includes(report))return null;
  return submit(harvestEvent(report,species,sessionId,"harvest/"+report?.genes?.seed));
 }
 function shed(item){
  const ctx=context();
  return ctx?submit(shedProof(world,item,ctx),ctx):null;
 }
 function cameraCount(actor){
  return recoveredCameraSites(world,actor?.record?.seed,region).length;
 }
 return {observe,reset,recover,shed,cameraCount,trackReader:{sessionId,submit:proof=>submit(proof)}};
}
