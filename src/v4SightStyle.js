// Optional player preference. No impact on weapon stats or the shot ray.
export const sightStyles=Object.freeze({standard:"Standard",fine:"Fine crosshair",dot:"Center dot",ring:"Open ring"});
export function validSightStyle(style){return style===undefined||(typeof style==="string"&&Object.hasOwn(sightStyles,style));}
export function sightStyle(profile){return validSightStyle(profile?.sightStyle)?profile?.sightStyle??"standard":"standard";}
export function setSightStyle(profile,style){
  if(!profile||typeof style!=="string"||!Object.hasOwn(sightStyles,style)||sightStyle(profile)===style)return false;
  if(style==="standard")delete profile.sightStyle;else profile.sightStyle=style;
  return true;
}
export function sightOptions(profile){
  const active=sightStyle(profile);
  return Object.entries(sightStyles).map(([id,label])=>'<option value="'+id+'"'+(id===active?' selected':'')+'>'+label+'</option>').join("");
}
