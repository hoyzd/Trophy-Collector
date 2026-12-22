import * as T from "../vendor/three.module.min.js";
import {legacyAuthoredSiteCandidate} from "./v4LegacyAuthoredSites.js";
import {legacyViewpointProfile} from "./v4LegacyViewpoints.js";
import {reserveLandmarkScene} from "./v4ReserveLandmarks.js";
import {serengetiLandmarkScene} from "./v4SerengetiLandmarks.js";
import {riftLandmarkScene} from "./v4RiftLandmarks.js";
import {okavangoLandmarkScene} from "./v4OkavangoLandmarks.js";
import {kalahariLandmarkScene} from "./v4KalahariLandmarks.js";
import {westCongoLandmarkScene,eastCongoLandmarkScene} from "./v4CongoLandmarks.js";
const builders=[serengetiLandmarkScene,riftLandmarkScene,okavangoLandmarkScene,kalahariLandmarkScene,westCongoLandmarkScene,eastCongoLandmarkScene,reserveLandmarkScene];
const text=s=>typeof s==="string"&&/^[a-z0-9.-]{1,80}$/.test(s);
const poseKeys=["x","y","z","yaw","pitch"];
// This is an exact reviewed authored-site contract, not an index into the
// independent generic Free Hunt viewpoints. The source candidate never
// grants review, and the actual composed scene must reproduce its reviewed
// fixed physical camera pose and sightline.
export function validLegacyAuthoredView(view,region,site,label,cover){
 const candidate=legacyAuthoredSiteCandidate(region,site,label),profile=candidate&&legacyViewpointProfile(region,candidate.viewpointId);
 return !!candidate&&!!profile&&view?.reviewed===true&&view.routeKind==="legacy-authored"&&view.region===region&&view.site===site&&view.label===label&&
 view.viewpointId===candidate.viewpointId&&view.siteRevision===candidate.revision&&view.mission===0&&
 text(view.revision)&&text(view.poseRevision)&&view.cover===(cover??null)&&view.half===profile.terrain.half&&view.far===profile.terrain.far&&
 view.pose?.id===candidate.viewpointId&&view.pose.checkedSightline===true&&poseKeys.every(k=>Number.isFinite(view.pose[k]));
}
export function createLegacyAuthoredField(scene,baseWorld,view,cover){
 if(!scene?.isScene||!validLegacyAuthoredView(view,view?.region,view?.site,view?.label,cover))return null;
 const builder=builders[view.region];if(typeof builder!=="function")return null;
 function clearSightline(world,origin,target){
  const start=new T.Vector3(origin.x,origin.y,origin.z),delta=new T.Vector3(target.x,target.y,target.z).sub(start),distance=delta.length();
  return distance>0&&!world.blocked(new T.Raycaster(start,delta.normalize()),Math.max(0,distance-.03));
 }
 const layer=builder(scene,baseWorld,view.site,view.label,{cover,clearSightline});
 if(!layer)return null;
 const actual=layer.pose;
 if(layer.sightlineChecked!==true||actual.id!==view.pose.id||poseKeys.some(k=>Math.abs(actual[k]-view.pose[k])>1e-6)){
  layer.dispose();return null;
 }
 // Reuse the exact wrapped world navigation/water/cover. Track witnesses
 // obtain actual authored physical site, not the generic viewpoint index.
 const world=Object.assign((...args)=>layer.world(...args),layer.world,{habitat:{...layer.world.habitat,site:view.site}});
 return Object.freeze({world,pose:{...actual,checkedSightline:true},dispose:layer.dispose});
}
