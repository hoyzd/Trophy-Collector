// Never turn a rejected save into a blank profile that can be played or exported.
export const saveKey="trophy.v2";
export const legacySaveKey="trophy.v1";
export function readLocalProfile(storage,restore,fresh){
  let raw=null,source=null;
  try{
    raw=storage.getItem(saveKey);source=saveKey;
    if(raw===null){raw=storage.getItem(legacySaveKey);source=legacySaveKey;}
    if(raw===null)return {state:fresh(),raw:null,source:null,status:"new"};
    return {state:restore(raw),raw,source,status:"ready"};
  }catch{
    return {state:null,raw,source,status:"recovery"};
  }
}
export function exportLocalProfile(profile,state){
  if(profile.status==="recovery")return profile.raw;
  return JSON.stringify(state);
}
// Validate the imported profile, then persist and verify it before releasing
// recovery mode. Storage setItem is atomic; do not delete the old key first.
export function installLocalProfile(storage,raw,restore){
  const state=restore(raw),serialized=JSON.stringify(state);
  // Validate the exact representation that will be read at the next launch.
  restore(serialized);
  storage.setItem(saveKey,serialized);
  if(storage.getItem(saveKey)!==serialized)throw Error("Save could not be verified");
  return {state,raw:serialized,source:saveKey,status:"ready"};
}
