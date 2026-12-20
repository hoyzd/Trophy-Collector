import {binocularProfile} from "./v4Binoculars.js";
// Read metrics already derived by the existing generator. Never regenerate
// an antler, access the mesh, or reroll a gene during the frequent scan loop.
export function fieldSubject(actor){
 const g=actor?.genes;
 if(!actor?.spec?.name||typeof g?.seed!=="string"||!g.seed||actor.mode==="down")return null;
 return {identity:g.seed,species:actor.spec.name,sex:g.sex,age:g.age,storedWeightKg:g.kg,
  surface:{coat:g.coat},metrics:g.metrics??null,feature:g.feature};
}
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
export function fieldVisibility({distanceM,optics,weather,hour}={}){
 if(!Number.isFinite(distanceM)||distanceM<0||!Number.isFinite(optics)||optics<=0)return 0;
 const weatherFactor=weather==="Mist"?.55:weather==="Cloudy"?.85:1;
 const light=Number.isFinite(hour)?clamp((hour-5)/2,.35,1)*clamp((20-hour)/2,.35,1):.8;
 return weatherFactor*light*clamp(optics/8,.25,1)*clamp(1-distanceM/500,.15,1);
}
// An uninterrupted clear ray is needed. If the subject or site changes, the
// observer starts again. Observation state is local to a single hunt.
export function createFieldProfileObserver(){
 let key,last,start;
 return {reset(){key=last=start=undefined},observe(actor,context,now){
  const subject=fieldSubject(actor);
  if(!subject||!context?.clear||!Number.isFinite(now)||!Number.isFinite(context.distanceM)||
     context.distanceM<0||!Number.isFinite(context.optics)||context.optics<=0){
   this.reset();return null;
  }
  const next=subject.identity+"/"+(context.site??"field");
  if(next!==key||now<last||now-last>.5){key=next;start=now}
  last=now;
  const seconds=now-start,visibility=fieldVisibility(context);
  if(seconds<.5)return {searching:true,species:subject.species};
  // A center-ray hit does not prove the rack or face is exposed. The caller
  // must separately confirm any visible trophy features from the render view.
  const visible=["distance"];
  if(visibility>=.18&&context.bodyVisible===true)visible.push("sex","age","weight","coat");
  if(visibility>=.30&&context.trophyVisible===true){
   visible.push("length","spread");
   if(subject.feature==="Antler")visible.push("points");
  }
  const result=binocularProfile(subject,{identified:true,distanceM:context.distanceM,seconds,
   optics:clamp(context.optics/12,0,1),visibility,rangefinder:context.rangefinder===true,visible});
  return result?{...result,feature:subject.feature}:null;
 }};
}
function rangeLabel(range,scale,unit){
 if(!range)return "";
 const low=Math.round(range.low*scale),high=Math.round(range.high*scale);
 return (low===high?String(low):low+"–"+high)+" "+unit;
}
export function formatFieldProfile(profile){
 if(!profile)return "";
 if(profile.searching)return "Hold steady · "+profile.species;
 const header=[profile.species,profile.sex,profile.coat&&profile.coat!=="Natural"?profile.coat:null].filter(Boolean).join(" · ");
 const detail=[rangeLabel(profile.ageYears,1,"yr"),rangeLabel(profile.weightKg,1/.45359237,"lb"),
  rangeLabel(profile.distanceM,1/.9144,"yd")].filter(Boolean).join(" · ");
 const feature=[profile.lengthCm&&((profile.feature??"Trophy")+" "+rangeLabel(profile.lengthCm,1/2.54,"in")),
  profile.spreadCm&&("Spread "+rangeLabel(profile.spreadCm,1/2.54,"in")),
  rangeLabel(profile.points,1,"pts")].filter(Boolean).join(" · ");
 return [header,detail,feature].filter(Boolean).join("\n");
}
