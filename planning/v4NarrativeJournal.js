// Staged narrative state machine for a protected first sighting.
// The game supplies authenticated events from its scene controller; this
// module never creates wildlife, fires a weapon or awards a campaign receipt.
// Persist the returned journal atomically with the actual scene outcome.
const text=x=>typeof x==="string"&&x.length>0;
const phases=["unseen","intro","revealed","investigating","hunt-ready","resolved"];
export const narrativeVersion=1;
export function validNarrativeSpec(s){
  return !!s&&[s.id,s.regionId,s.introContractId,s.introClueId,s.actorId,s.huntId].every(text)&&
    Array.isArray(s.clues)&&s.clues.length>0&&Array.from(s.clues).every(text)&&
    new Set(s.clues).size===s.clues.length&&!s.clues.includes(s.introClueId);
}
export function newNarrativeJournal(spec){
  if(!validNarrativeSpec(spec))return null;
  return {version:narrativeVersion,id:spec.id,phase:"unseen",clues:[],introSession:null,huntSession:null};
}
export function validNarrativeJournal(spec,j){
  if(!validNarrativeSpec(spec)||!j||j.version!==narrativeVersion||j.id!==spec.id||
      !phases.includes(j.phase)||!Array.isArray(j.clues)||new Set(j.clues).size!==j.clues.length||
      !Array.from(j.clues).every(c=>spec.clues.includes(c)))return false;
  const phase=phases.indexOf(j.phase);
  if((phase===1?!text(j.introSession):j.introSession!==null)||(phase===4&&j.huntSession!==null&&!text(j.huntSession))||
     (phase!==4&&j.huntSession!==null))return false;
  if(phase<3&&j.clues.length)return false;
  if(phase>=4&&j.clues.length!==spec.clues.length)return false;
  if(phase===3&&j.clues.length===spec.clues.length)return false;
  return true;
}
export function narrativeAccess(spec,j){
  if(!validNarrativeJournal(spec,j))return null;
  return {introAvailable:j.phase==="unseen",cluesAvailable:["revealed","investigating"].includes(j.phase),
    dedicatedAvailable:j.phase==="hunt-ready"&&!j.huntSession,resolved:j.phase==="resolved",
    // Scene controller uses this to hide all fire routes for the named actor
    // outside the dedicated mission, including damage/harvest callbacks.
    actorProtected:!(j.phase==="hunt-ready"&&text(j.huntSession)),
    introRecorded:phases.indexOf(j.phase)>=2};
}
export function advanceNarrative(spec,j,event){
  if(!validNarrativeJournal(spec,j)||!event||event.storyId!==spec.id||event.regionId!==spec.regionId)return null;
  const copy=()=>({...j,clues:[...j.clues]});
  const next=copy();
  switch(event.kind){
    case "start-intro":
      if(j.phase!=="unseen"||event.contractId!==spec.introContractId||event.routeAllowed!==true||!text(event.sessionId))return null;
      next.phase="intro";next.introSession=event.sessionId;break;
    case "cancel-intro":
      if(j.phase!=="intro"||event.sessionId!==j.introSession)return null;
      next.phase="unseen";next.introSession=null;break;
    case "finish-intro":
      // Only the completed authored animation/scene can emit this. No
      // kill receipt, UI click, timer or unrelated sighting can substitute.
      if(j.phase!=="intro"||event.sessionId!==j.introSession||
          event.contractId!==spec.introContractId||event.actorId!==spec.actorId||
          event.evidenceId!==spec.introClueId||event.sceneCompleted!==true)return null;
      next.phase="revealed";next.introSession=null;break;
    case "clue":
      if(!["revealed","investigating"].includes(j.phase)||
          !text(event.sessionId)||!spec.clues.includes(event.evidenceId)||j.clues.includes(event.evidenceId))return null;
      next.clues.push(event.evidenceId);next.phase=next.clues.length===spec.clues.length?"hunt-ready":"investigating";break;
    case "start-hunt":
      if(j.phase!=="hunt-ready"||j.huntSession!==null||event.huntId!==spec.huntId||event.routeAllowed!==true||!text(event.sessionId))return null;
      // Canonical gate must already have been checked by the route handler.
      next.huntSession=event.sessionId;break;
    case "cancel-hunt":
      if(j.phase!=="hunt-ready"||!text(j.huntSession)||event.sessionId!==j.huntSession)return null;
      next.huntSession=null;break;
    case "recover":
      if(j.phase!=="hunt-ready"||!text(j.huntSession)||event.sessionId!==j.huntSession||
        event.huntId!==spec.huntId||event.actorId!==spec.actorId||event.confirmedRecovery!==true)return null;
      next.phase="resolved";next.huntSession=null;break;
    default:return null;
  }
  return validNarrativeJournal(spec,next)?next:null;
}
// Never replay a committed introduction after reload. Interrupted unfinished
// scene attempts may restart. Interrupted hunt attempts return to hunt-ready.
export function resumeNarrative(spec,j){
  if(!validNarrativeJournal(spec,j))return null;
  if(j.phase==="intro")return {...j,phase:"unseen",introSession:null};
  if(j.phase==="hunt-ready"&&j.huntSession!==null)return {...j,huntSession:null};
  return j;
}
// Scene effects are limited to the named story actor and exact session.
// Resolving a story does not create a campaign trophy: the normal verified
// recovery settlement is responsible for the canonical required receipt.
export function canAffectNarrativeActor(spec,j,actorId,sessionId){
  return validNarrativeJournal(spec,j)&&actorId===spec.actorId&&j.phase==="hunt-ready"&&
    text(j.huntSession)&&sessionId===j.huntSession;
}

// The story receipt and campaign settlement must be persisted together.
// Caller supplies the authentic scene proof and an immutable settlement
// callback bound to the canonical active contract. If settlement fails,
// do not save a revealed journal or burn the one-time introduction.
export function settleNarrativeIntro(spec,j,event,proof,settle){
  if(event?.kind!=="finish-intro"||proof?.kind!=="evidence"||
     proof.sessionId!==event.sessionId||proof.evidenceId!==spec?.introClueId||
     typeof settle!=="function")return null;
  const journal=advanceNarrative(spec,j,event);
  if(!journal||journal.phase!=="revealed")return null;
  const outcome=settle(proof);
  if(!outcome||outcome.complete!==true)return null;
  return {journal,outcome};
}
