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

// A stale tab must never replace newer progress from a different game window.
// Keep the last exact persisted bytes as the expected value; this is not a
// cross-tab atomic lock, so the release worker's one-window rule still matters.
function unchanged(storage,profile){
  const current=storage.getItem(saveKey);
  if(profile.source===saveKey)return current===profile.raw;
  if(current!==null)return false;
  const legacy=storage.getItem(legacySaveKey);
  return profile.source===legacySaveKey?legacy===profile.raw:legacy===null;
}
export function persistLocalProfile(storage,profile,state,restore){
  if(!profile||!["ready","new"].includes(profile.status))
    return {ok:false,reason:"recovery"};
  try{
    const raw=JSON.stringify(state);
    if(typeof raw!=="string")return {ok:false,reason:"invalid"};
    // Full validation at release boundaries; normal gameplay can save without
    // repeatedly validating an entire large trophy collection.
    if(restore){
      try{restore(raw);}catch{return {ok:false,reason:"invalid"};}
    }
    if(!unchanged(storage,profile))return {ok:false,reason:"changed"};
    if(profile.source!==saveKey||raw!==profile.raw)storage.setItem(saveKey,raw);
    if(storage.getItem(saveKey)!==raw)return {ok:false,reason:"unverified"};
    return {ok:true,profile:{state,raw,source:saveKey,status:"ready"}};
  }catch(error){
    return {ok:false,reason:error?.name==="QuotaExceededError"?"quota":"storage"};
  }
}

// The update UI must call this synchronously before telling a waiting worker
// to activate. Recovery may accept a compatible update, but only when the
// original unreadable data is still verifiably present and untouched.
export function prepareProfileRelease(storage,profile,state,restore){
  if(typeof restore!=="function")return {ok:false,reason:"invalid"};
  if(profile?.status==="recovery"){
    try{
      if(typeof profile.raw!=="string"||!unchanged(storage,profile))
        return {ok:false,reason:"recovery"};
      return {ok:true,profile,recovery:true};
    }catch{return {ok:false,reason:"storage"};}
  }
  return persistLocalProfile(storage,profile,state,restore);
}
