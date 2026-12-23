import {seasonalOffset,localMonth} from "./v4RegionalCalendar.js";
// Preview a forward-only season change in the existing wildlife clock.
// No mutation or direct clock jump: caller must use the existing monthly
// population advance routine and save only after a successful advance.
export const seasonMonths=Object.freeze({Spring:3,Summer:6,Fall:9,Winter:12});
export function planSeason(seconds,target,monthSeconds=30,{nextYear=false,region}={}){
 if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(monthSeconds)||monthSeconds<=0||
   !Object.hasOwn(seasonMonths,target)||typeof nextYear!=="boolean")return null;
 const tick=Math.floor(seconds/monthSeconds);
 if(!Number.isSafeInteger(tick))return null;
 const month=localMonth(tick%12,region),localTick=tick+seasonalOffset(region),year=Math.floor(localTick/12);
 const current=["Winter","Spring","Summer","Fall"][Math.floor(((month+1)%12)/3)];
 // Existing game's seasons are Dec–Feb, Mar–May, Jun–Aug, Sep–Nov.
 // Midseason targets use April, July, October or January (0-based).
 const anchor=seasonMonths[target]%12;
 let endTick=year*12+anchor-seasonalOffset(region);
 if(current===target&&!nextYear)return {target,fromTick:tick,toTick:tick,seconds:0,months:0};
 if(current===target&&nextYear){
  // December belongs to the winter whose January anchor is next year.
  if(target==="Winter"&&month===11)endTick+=12;
  endTick+=12;
 }else if(endTick*monthSeconds<seconds)endTick+=12;
 const delta=endTick*monthSeconds-seconds;
 if(!Number.isSafeInteger(endTick)||!Number.isFinite(delta)||delta<0)return null;
 return {target,fromTick:tick,toTick:endTick,seconds:delta,months:endTick-tick};
}
