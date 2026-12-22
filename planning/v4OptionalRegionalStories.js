// Staged optional narrative adapter. Reuses the original shared story journal
// and canonical trophy session; never writes required campaign receipts, old
// story archives, balances, or permit state. Runtime callers must atomically
// persist the returned optional journal and separate harvest report.
import {newNarrativeJournal,validNarrativeJournal,advanceNarrative,narrativeAccess,canAffectNarrativeActor} from "./v4NarrativeJournal.js";
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const text=s=>typeof s==="string"&&s.trim().length>0&&s.length<=256;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const keys=(o,list)=>plain(o)&&Object.keys(o).every(k=>list.includes(k));
const copy=x=>JSON.parse(JSON.stringify(x));
function same(a,b){
 if(a===b)return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>same(v,b[i]));
 if(!plain(a)||!plain(b))return false;
 return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
const empty=()=>({version:1,stories:{}});
const validState=s=>plain(s)&&s.version===2&&plain(s.freeHunt);
const archiveKey=r=>({legendId:r.optionalLegendTrophy,animalId:r.genes?.seed,region:r.c,site:r.site,date:r.date});
const completeStart=(spec,j,kind,sessionId,extra={})=>advanceNarrative(spec,j,{kind,sessionId,storyId:spec.id,regionId:spec.regionId,...extra});
function exactIntro(spec,proof,sessionId){
 return plain(proof)&&proof.kind==="protected-intro"&&proof.sceneCompleted===true&&proof.storyId===spec.id&&
   proof.regionId===spec.regionId&&proof.region===spec.region&&proof.site===spec.introSite&&
   proof.species===spec.species&&proof.actorId===spec.actorId&&proof.evidenceId===spec.introClueId&&
   proof.sessionId===sessionId&&seed(proof.actorSeed)&&text(proof.revision);
}
// No standalone proof can create a journal. Every receipt is validated
// again on replay. Offline local files cannot be cryptographically protected
// against a fully forged internally consistent profile; all trusted runtime
// witness callbacks are mandatory and absent callbacks fail closed.
export function createOptionalRegionalStoryController({stories,readState,regionAccess,reviewedRuntime,
 consumeIntroWitness,validateIntroReceipt,consumeClueWitness,evaluateObjective,validateContractEvent,
 bindTrophy,createTrophySession,validateOptionalArchive}={}){
 if(!Array.isArray(stories)||stories.length!==12||![readState,regionAccess,reviewedRuntime,consumeIntroWitness,
   validateIntroReceipt,consumeClueWitness,evaluateObjective,validateContractEvent,bindTrophy,createTrophySession,
   validateOptionalArchive].every(fn=>typeof fn==="function"))return null;
 let definitions;try{definitions=copy(stories)}catch{return null}
 const byId=new Map(definitions.map(s=>[s.id,s]));
 if(byId.size!==12||definitions.some(s=>!s.id.includes(".optional.")||s.progression!=="optional-only"||
    !s.huntId.startsWith(s.id+".")||!newNarrativeJournal(s)||s.jobs.length!==3))return null;
 const active=new Map(),usedSessions=new Set();
 function clueProof(state,story,job,proof,sessionId){
  if(!plain(proof)||proof.id!==sessionId||proof.region!==story.region||!Array.isArray(proof.events)||
     !proof.events.length||proof.events.length>128||proof.events.some(e=>!plain(e)||e.sessionId!==sessionId||e.region!==story.region||
       e.site!==job.site||!["track","sighting","evidence","shed"].includes(e.kind)||
       validateContractEvent(state,job,e)!==true))return false;
  const assessed=evaluateObjective(job.objective,proof);
  return assessed?.complete===true&&assessed.failed===false;
 }
 function replayStory(state,spec,receipts,seenSessions,seenTrophies){
  let journal=newNarrativeJournal(spec),introSeed;
  if(!Array.isArray(receipts)||receipts.length>5)return null;
  for(const r of receipts){
   if(!plain(r)||!text(r.sessionId)||seenSessions.has(r.sessionId))return null;
   seenSessions.add(r.sessionId);
   if(r.kind==="intro"){
    if(!keys(r,["kind","sessionId","proof"])||!exactIntro(spec,r.proof,r.sessionId)||
       validateIntroReceipt(state,spec,r.proof)!==true)return null;
    introSeed=r.proof.actorSeed;
    journal=completeStart(spec,journal,"start-intro",r.sessionId,{contractId:spec.introContractId,routeAllowed:true});
    if(journal)journal=completeStart(spec,journal,"finish-intro",r.sessionId,{
      contractId:spec.introContractId,actorId:spec.actorId,evidenceId:spec.introClueId,sceneCompleted:true});
   }else if(r.kind==="clue"){
    if(!keys(r,["kind","sessionId","jobId","proof"]))return null;
    const job=spec.jobs[journal.clues.length];
    if(!job||r.jobId!==job.id||!clueProof(state,spec,job,r.proof,r.sessionId))return null;
    journal=completeStart(spec,journal,"clue",r.sessionId,{evidenceId:job.id});
   }else if(r.kind==="trophy"){
    if(!keys(r,["kind","sessionId","archive"])||!plain(r.archive)||r.archive.legendId!==spec.huntId||
       r.archive.region!==spec.region||r.archive.site!==spec.huntSite||!seed(r.archive.animalId)||
       !nat(r.archive.date)||r.archive.animalId!==introSeed||seenTrophies.has(r.archive.animalId))return null;
    const records=state.freeHunt.harvests?.filter(a=>a?.optionalLegendTrophy===spec.huntId);
    if(!Array.isArray(records)||records.length!==1||!same(archiveKey(records[0]),r.archive)||
      Object.hasOwn(records[0],"expansionTrophy")||Object.hasOwn(records[0],"requiredLegacyTrophy")||
      Object.hasOwn(records[0],"legend")||validateOptionalArchive(state,spec,records[0])!==true)return null;
    seenTrophies.add(r.archive.animalId);
    journal=completeStart(spec,journal,"start-hunt",r.sessionId,{huntId:spec.huntId,routeAllowed:true});
    if(journal)journal=completeStart(spec,journal,"recover",r.sessionId,{huntId:spec.huntId,actorId:spec.actorId,confirmedRecovery:true});
   }else return null;
   if(!journal||!validNarrativeJournal(spec,journal))return null;
  }
  return journal;
 }
 function inspect(state){
  if(!validState(state)||!Array.isArray(state.freeHunt.harvests))return null;
  const raw=Object.hasOwn(state,"v4OptionalRegional")?state.v4OptionalRegional:empty();
  if(!keys(raw,["version","stories"])||raw.version!==1||!plain(raw.stories))return null;
  const journals={},seenSessions=new Set(),seenTrophies=new Set();let ledger;
  try{
   ledger=copy(raw);
   for(const [id,rs] of Object.entries(ledger.stories)){
    const spec=byId.get(id);
    if(!spec)return null;
    const journal=replayStory(state,spec,rs,seenSessions,seenTrophies);
    if(!journal)return null;journals[id]=journal;
   }
  }catch{return null}
  // The optional ledger is distinct, including its archive discriminator.
  // Never classify an ordinary or existing named trophy as a new legend.
  const archive=state.freeHunt.harvests.filter(r=>r?.optionalLegendTrophy!==undefined);
  if(archive.length!==seenTrophies.size||archive.some(r=>!seenTrophies.has(r.genes?.seed)))return null;
  return {ledger,journals,seenSessions};
 }
 function gate(state,spec){
  const access=regionAccess(state,spec.region);
  if(!access||access.available!==true||!nat(access.completedChapters)||
      access.completedChapters<spec.unlock.requiredChapter)return null;
  const runtime=reviewedRuntime(spec);
  if(!runtime||runtime.region!==spec.region||runtime.storyId!==spec.id||
     runtime.protectedIntro!==true||runtime.reviewed!==true||runtime.optionalOnly!==true||
     runtime.verifiedIntro!==spec.introContractId||runtime.verifiedTrophy!==spec.huntId||
     !Array.isArray(runtime.verifiedClues)||runtime.verifiedClues.length!==spec.jobs.length||
     new Set(runtime.verifiedClues).size!==spec.jobs.length||!spec.jobs.every(j=>runtime.verifiedClues.includes(j.id))||
     !Array.isArray(runtime.sites)||![spec.introSite,spec.huntSite,...spec.jobs.map(j=>j.site)].every(site=>runtime.sites.includes(site)))return null;
  return runtime;
 }
 function status(id){
  const state=readState(),spec=byId.get(id),checked=inspect(state);
  if(!spec||!checked)return null;
  const journal=checked.journals[id]??newNarrativeJournal(spec);
  const regionReady=!!gate(state,spec),access=narrativeAccess(spec,journal);
  return {journal:copy(journal),access:regionReady?access:{...access,introAvailable:false,cluesAvailable:false,dedicatedAvailable:false,actorProtected:true},regionReady};
 }
 function start(id,sessionId,kind,jobId){
  const state=readState(),spec=byId.get(id),checked=inspect(state),runtime=spec&&gate(state,spec);
  if(!spec||!runtime||!checked||!text(sessionId)||checked.seenSessions.has(sessionId)||usedSessions.has(sessionId)||active.size>0)return null;
  const journal=checked.journals[id]??newNarrativeJournal(spec),access=narrativeAccess(spec,journal);
  if(kind==="intro"&&!access.introAvailable||kind==="hunt"&&!access.dedicatedAvailable||
     kind==="clue"&&(!access.cluesAvailable||spec.jobs[journal.clues.length]?.id!==jobId))return null;
  usedSessions.add(sessionId);
  const entry={spec,sessionId,kind,jobId,journal,runtime,expected:checked.ledger};
  active.set(id,entry);return entry;
 }
 function candidate(entry,receipt,archiveReport){
  const state=readState(),current=inspect(state),{spec}=entry;
  if(active.get(spec.id)!==entry||!current||!same(current.ledger,entry.expected)||!gate(state,spec))return null;
  const next=copy(current.ledger);
  (next.stories[spec.id]??=[]).push(copy(receipt));
  // Validate the proposed result against a temporary immutable view. Actual
  // publication must atomically append the separate report and journal.
  const test={...state,v4OptionalRegional:next,freeHunt:{...state.freeHunt,
   harvests:archiveReport?[...state.freeHunt.harvests,archiveReport]:state.freeHunt.harvests}};
  if(!inspect(test))return null;
  active.delete(spec.id);
  return {expectedOptional:copy(entry.expected),nextOptional:next,...(archiveReport?{optionalArchive:copy(archiveReport)}:{})};
 }
 function cancel(entry){if(active.get(entry.spec.id)!==entry)return false;active.delete(entry.spec.id);return true}
 return Object.freeze({
  status,
  inspect(state){const checked=inspect(state);return checked?{ledger:copy(checked.ledger),journals:copy(checked.journals)}:null;},
  beginIntro(id,sessionId){
   const entry=start(id,sessionId,"intro");if(!entry)return null;const spec=entry.spec;
   return Object.freeze({protected:true,actorId:spec.actorId,site:spec.introSite,
    finish(proof){
     const state=readState();
     if(active.get(id)!==entry||!exactIntro(spec,proof,sessionId)||validateIntroReceipt(state,spec,proof)!==true||
        consumeIntroWitness(spec,proof)!==true)return null;
     return candidate(entry,{kind:"intro",sessionId,proof});
    },
    cancel:()=>cancel(entry)
   });
  },
  beginClue(id,jobId,sessionId){
   const entry=start(id,sessionId,"clue",jobId);if(!entry)return null;const spec=entry.spec,job=spec.jobs.find(j=>j.id===jobId);
   return Object.freeze({job:{...copy(job),readiness:"reviewed"},protected:true,
    finish(proof){
     const state=readState();
     if(active.get(id)!==entry||!clueProof(state,spec,job,proof,sessionId)||
        consumeClueWitness(spec,job,proof)!==true)return null;
     return candidate(entry,{kind:"clue",sessionId,jobId,proof});
    },
    cancel:()=>cancel(entry)
   });
  },
  beginHunt(id,sessionId,weapon,speciesId){
   const entry=start(id,sessionId,"hunt");
   if(!entry)return null;
   const {spec,runtime}=entry,state=readState();
   const profile=bindTrophy(spec.trophy,runtime);
   if(!profile||profile.id!==spec.huntId||profile.region!==spec.region||profile.site!==spec.huntSite||
      profile.species!==spec.species||profile.requiredClass!==spec.trophy.requiredClass||
      !nat(weapon)||!nat(speciesId)||!state.freeHunt.gear?.[weapon]||!profile.models?.includes(weapon)||
      !seed(profile.genes?.seed)){cancel(entry);return null}
   // The dedicated specimen is the exact individual introduced earlier.
   // Never substitute a random ordinary animal or a different trophy seed.
   const intro=entry.expected.stories[spec.id]?.[0]?.proof;
   if(profile.genes.seed!==intro?.actorSeed){cancel(entry);return null}
   const session=createTrophySession(profile,weapon,speciesId);
   if(!session||typeof session.recover!=="function"||typeof session.finish!=="function"||
      typeof session.completedResult!=="function"||typeof session.abandon!=="function"){cancel(entry);return null}
   const live=completeStart(spec,entry.journal,"start-hunt",sessionId,{huntId:spec.huntId,routeAllowed:true});
   if(!live){session.abandon();cancel(entry);return null}
   return Object.freeze({profile:copy(profile),
    canAffectActor(actorId){return active.get(id)===entry&&canAffectNarrativeActor(spec,live,actorId,sessionId);},
    recover(actor,facts){
     if(active.get(id)!==entry||!canAffectNarrativeActor(spec,live,actor?.optionalActorId,sessionId))return false;
     return session.recover(actor,facts);
    },
    finish(){
     if(active.get(id)!==entry||session.finish()?.complete!==true)return null;
     const verified=session.completedResult(),raw=verified?.report;
     if(verified?.failed!==false||verified.complete!==true||raw?.expansionTrophy!==spec.huntId||
        raw.c!==spec.region||raw.site!==spec.huntSite||raw.genes?.seed!==profile.genes.seed)return null;
     // Canonical trophy session is reused, but its temporary expansion marker
     // never enters the required archive. New optional discriminator, separate
     // journal, and ordinary historical legends remain untouched.
     const {expansionTrophy,encounterVersion,requiredClass,...rest}=raw;
     const report={...rest,optionalLegendTrophy:spec.huntId,optionalEncounterVersion:encounterVersion,optionalRequiredClass:requiredClass};
     if(Object.hasOwn(report,"legend")||Object.hasOwn(report,"requiredLegacyTrophy"))return null;
     return candidate(entry,{kind:"trophy",sessionId,archive:archiveKey(report)},report);
    },
    cancel(){session.abandon();return cancel(entry)}
   });
  },
  // Default protections apply in ordinary free hunt and protected intro.
  canAffectNamedActor(){return false;}
 });
}
