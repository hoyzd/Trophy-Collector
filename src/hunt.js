import {archeryWeapon,archeryState,archeryStyles,archerySightState,drawStyle} from "./v4Archery.js";
import {archeryModel} from "./v4ArcheryModel.js";
import {previewBounds,fitPreview} from "./v4WeaponPreview.js";
import {attachmentGameplay,attachmentLook} from "./v4AttachmentInventory.js";
import {gameFlight,gameFlightRange} from "./v4ArcheryFlight.js";
import {mayFire,ownedSites} from "./v4PropertyManagement.js";
import {attachCameraPhoto} from "./v4CameraHistory.js";
import {appearance,fieldPan,fieldAudioCue} from "./v4ImmersionKit.js";
import {annualHunt,preflightTags,inspectionTicket} from "./ohioTags.js";
import {study,stewardship} from "./v4HerdManagement.js";
import {ammoProfile,ammoStats,ammoProfiles} from "./v4AmmoProfiles.js";
import {scopePowers,matches} from "./supplies.js";
import {breathMeter} from "./v4BreathMeter.js";
import {guides,objective,evidence,finalReport} from "./story.js";
import {landing,shedSign,reserveEvidence,strapSign,bellSign,collarSign,feedingSign,channelWatch,ridgeFilm,creekWatch,stakeout,crossingFilm} from "./episodes.js";
import {fieldReader} from "./fieldProfile.js";
import {whiteBuck} from "./whiteGhost.js";
import {groupContacts,shellEffect,shells} from "./shells.js";
import {specialists,marsh} from "./specialists.js";
import {boltActionScopeExit,scopeBlocked} from "./v4FieldHandling.js";
import {survey,series,notePursuit,ghostSeed,repeater} from "./series.js";
import {rangeAt} from "./landscape.js";
import {farmPose,reservePose,fall,skinHit} from "./buck/field.js";
import {ohioWorld} from "./ohioWorld.js";
import {locations,conditions,updateFarm,fleeing,flush,provision,crossing,position,disturb,remember,perception,alertDeer} from "./farm.js";
import {property,weatherLabel} from "./property.js";
import {traceTorso,recordInjury,condition,recoverySeconds} from "./impact.js";
import {restoreSettledPose} from "./v4SettledPose.js";
import {captureShotPose,sharedShotRig} from "./v4ShotPose.js";
import {tracks} from "./tracks.js";
import {expansionPhysicalClueField} from "./v4ExpansionPhysicalClue.js";
import {expansionSceneField} from "./v4ExpansionSceneEvents.js";
import {createLegacyAuthoredField} from "./v4LegacySiteField.js";
import {legacySurveyField,legacyHarvestField} from "./v4LegacySurveyField.js";
import {legacyTrophyField} from "./v4LegacyTrophyField.js";
import {dedicatedTrophyMarker,storeDedicatedTrophyAttempt,validDedicatedTrophyAttempt} from "./v4DedicatedTrophyAttempt.js";
import {expansionSurveyField} from "./v4ExpansionSurveyField.js";
import {expansionHuntField,expansionFreeField} from "./v4ExpansionHuntField.js";
import {createFieldRecovery} from "./v4FieldRecovery.js";
import {expansionEvidenceField} from "./v4ExpansionEvidenceField.js";
import {selectOutstandingRule,qualifiesResident,entryRangeAllowed} from "./v4ExpansionEncounters.js";
import {expansionEncounterOrder} from "./v4ExpansionEcology.js";
import {acceptsRegionalShed} from "./v4ExpansionShedLocation.js";
import {legacyReserveShedDry} from "./v4LegacyShedLocation.js";
import {fieldView} from "./v4FieldScale.js";
import {lateralLimit,lateralStep} from "./v4FieldReposition.js";
import {expansionGearMatches} from "./v4ExpansionGear.js";
import {storeRegionalWound} from "./v4RegionalWound.js";
import {stalking,openLane,pursuitRole} from "./predators.js";
import {pose,turn,collapse,woundStyle,woundPace} from "./motion.js";
import {decode} from "./dna.js";
import {habitat,visitor,advance,calendar,observe,express,monthSeconds,biology,ohioRate} from "./population.js";
import {shedField} from "./sheds.js";
import {species} from "./game.js";
import { tuning, encounter, effectiveness, deploy, deployVerified, deployLegacyFieldVerified, fieldValue, harvest, harvestExpansionVerified, harvestLegacyVerified, waitTime } from "./free.js";
import { genetics, inspect, trophyRarity } from "./genetics.js";
import { reloadTime } from "./inventory.js";
import * as T from "../vendor/three.module.min.js";
import { animal, rifle } from "./models.js";
import { world, shadow, light } from "./world.js";
import { fauna, hunts, bystanders, stats, sway, ratings, rate, alarm } from "./game.js";
import {firearm,poseGun,rimLight} from "./firearm.js";
import { sound, outdoors } from "./audio.js";
import {fieldRacks} from "./buck/fieldRacks.js";
let renderer, frame, racks, activeArchery, activeProjectile, abandonField;
export function stop() {
  const cleanup=abandonField;abandonField=null;try{cleanup?.();}catch(error){console.warn("Field recovery cleanup unavailable",error);}
  activeProjectile?.dispose();activeProjectile=null;
  activeArchery?.dispose();activeArchery=null;
  racks?.dispose();
  racks=null;
  cancelAnimationFrame(frame);
  if (renderer) {
    renderer.domElement.remove();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer = null;
  }
}
function setup(el,field=false) {
  stop();
  renderer = new T.WebGLRenderer({
    // Limit multisample buffer cost in the touch hunt. Menus and
    // inspections keep their existing antialiasing policy.
    antialias: devicePixelRatio < 2 && !(field && matchMedia("(pointer:coarse)").matches),
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.autoClear = false;
  el.prepend(renderer.domElement);
  let camera = new T.PerspectiveCamera(43, 1, 0.025, 180),
    scene = new T.Scene();
  function resize() {
    let w = el.clientWidth,
      h = el.clientHeight;
    if (!h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  return { scene, camera, resize };
}
export function preview(el, g, q, frost=false, finish=null,look={}) {
  let { scene, camera, resize } = setup(el);
  light(scene);
  const motion=!matchMedia("(prefers-reduced-motion: reduce)").matches;
  const display=new T.OrthographicCamera(-2,2,1,-1,.01,12);
  display.position.z=5;
  const bow=archeryWeapon(g);
  if(bow){activeArchery=archeryModel(scene,bow.style);activeArchery.setPartLook(look);}
  let model = bow?activeArchery.root:rifle(scene, g, q),
    angle = 0,
    tilt=-.14, magnify=false, startX, startY, prev, prevY;
  let bounds=previewBounds(model),artRig=null;
  const active=renderer;
  el.setPartPreview=next=>{
    if(renderer!==active||!el.isConnected)return;
    look=next??{};
    if(bow){activeArchery.setPartLook(look);bounds=previewBounds(model);}
    else if(artRig?.setWorkshopLook){
      const applied=artRig.setWorkshopLook(look);bounds=previewBounds(model);
      el.dataset.artOptic=applied.optic;el.dataset.artPalette=String(applied.palette);
    }
  };
  if(bow){el.dataset.asset="archery";el.dataset.rifle=g;}
  else firearm(g,q,true,frost,finish).then(rig=>{
    const {root}=rig;
    if(renderer!==active || !el.isConnected)return;
    rimLight(scene);
    scene.remove(model);
    model=root;artRig=rig;
    scene.add(model);
    el.setPartPreview(look);
    bounds=previewBounds(model);
    el.dataset.asset="rifle";
    el.dataset.rifle=g;
  }).catch(error=>console.warn("Using original rifle preview",error));
  el.onpointerdown = e => {
    el.setPointerCapture(e.pointerId);
    startX=prev=e.clientX;
    startY=prevY=e.clientY;
  };
  el.onpointermove = e => {
    if(!el.hasPointerCapture(e.pointerId))return;
    angle+=(e.clientX-prev)*.012;
    tilt=T.MathUtils.clamp(tilt+(e.clientY-prevY)*.012,-1.4,1.4);
    prev=e.clientX;
    prevY=e.clientY;
  };
  el.onpointerup=e=>{
    if(Math.hypot(e.clientX-startX,e.clientY-startY)<6) magnify=!magnify;
  };
  function loop(t) {
    frame = requestAnimationFrame(loop);
    if (camera.aspect !== el.clientWidth / el.clientHeight) resize();
    const showroomRoll=bow&&drawStyle(bow.style)?(camera.aspect>1.6?1.30:.40):.045;
    model.rotation.set(tilt, angle + (motion ? 0.14 * Math.sin(t * 0.0007) : 0), showroomRoll);
    // Fit the actual visible model silhouette in either orientation. Only
    // deliberate user magnification may crop the preview.
    const fit=fitPreview(bounds,model.quaternion,camera.aspect,magnify);
    display.position.set(fit.x,fit.y,5);
    display.right=fit.half; display.left=-fit.half;
    display.top=fit.half/fit.aspect; display.bottom=-display.top;
    display.updateProjectionMatrix();
    renderer.clear();
    renderer.render(scene, display);
  }
  loop(0);
}
export function classify(hit, s) {
  let zone = hit.object.userData.zone;
  if (zone === "Torso") {
    let { x, y } = hit.object.worldToLocal(hit.point.clone());
    if (Math.hypot(x - 0.38, y + 0.23) < 0.092) return "Heart";
    if (((x - 0.29) / 0.49) ** 2 + (y / 0.73) ** 2 <= 1) return "Lungs";
    if (x < 0 && y < 0.48) return "Abdomen";
    return "Body";
  }
  return rate(zone, s);
}
import {visitorDecision,visitorVector,visitorArrival,visitorActivityExpiry,visitorSocialGoal} from "./v4WildlifeFoundation.js";
import {visitorWeather,visitorPathClear,visitorHeading,companionEntry,visitorRigBudget,visitorPoseInterval,visitorOutsideView,concealedVisitorEntry,visitorExit,visitorCanDepart,visitorObstacleIndex,visitorFramePressure,visitorPerception,visitorConcern,visitorCapacityStep,visitorPressure,disturbVisitor,visitorLearned,visitorGrazeStep,visitorPeerObstacles,visitorPace,visitorQualityStep,visitorDetour} from "./v4Habitat.js";
import {visitorCompanions,claimCompanion,expandVisitorCensus,herdGoal,retirePredated,retireUnrecovered,pendingRegionalRecovery,socialLeader} from "./population.js";
const actions = ["graze", "walk", "drink", "watch", "rest"];
export function play(el, h, s, done, save, review, expansionLaunch=null,legacyLaunch=null) {
  const surveyField=h.expansionField?expansionSurveyField(h,expansionLaunch):null,legacySurvey=legacySurveyField(h,legacyLaunch),legacyHarvest=legacyHarvestField(h,legacyLaunch),legacyTrophy=legacyTrophyField(h,legacyLaunch);
  const legacyField=legacySurvey??legacyHarvest??legacyTrophy;
  if((h.legacyRequired||h.requiredLegacyJob||h.requiredLegacyTrophy||legacyLaunch)&&!legacyField)throw Error("Unsupported required legacy field session");
  const huntField=h.expansionField?expansionHuntField(h,expansionLaunch):null;
  const freeField=h.expansionField?expansionFreeField(h,expansionLaunch):null;
  const fieldSession=surveyField??huntField??freeField,recovery=huntField||freeField||legacyHarvest||legacyTrophy?createFieldRecovery():null;
  const trophyField=legacyTrophy??huntField,trophy=trophyField?.trophy;
  // Do not open an appended region without an exact, reviewed field launch.
  if((h.c>=8||h.expansionField||expansionLaunch)&&!fieldSession)
    throw Error("Unsupported expansion field session");
  const expansionSite=fieldSession?h.expansionField.site:undefined;
  const recoverySite=legacyHarvest||legacyTrophy?h.legacyRequired.site:expansionSite;
  let objectiveAttempt=0,trophyEntered=false;
  const account = h.free || h.regional ? s.freeHunt : s;
  const wildlife=h.hide??h.ghost??(h.free?habitat(account,h.c,h.species,undefined,true,true):null);
  let earned=h.free?series(s,species).earned:0;
  const farm=h.ohio?wildlife.farm:null;
  const annual=annualHunt(h);
  const equipment = slot => h.kit?.find(item=>item.slot===slot);
  const cover = equipment("cover")?.base;
  const equipped = h.free || h.trial ? h.gun : account.gun;
  const dedicatedKind=trophy?(legacyTrophy?"legacy":"expansion"):null,dedicatedMarker=dedicatedTrophyMarker(dedicatedKind),dedicatedView=legacyTrophy?.view;
  const pendingDedicated=trophy?account.requiredTrophyAttempt:undefined;
  if(pendingDedicated!==undefined&&!validDedicatedTrophyAttempt(pendingDedicated,trophy,{kind:dedicatedKind,now:wildlife.seconds,gun:equipped,view:dedicatedView}))
    throw Error("Pending named trophy requires its exact original profile, authored view and equipment");

  // Illustrated and single-contact stakeouts always use one slug.
  if(equipped===marsh)h.shell=h.hide?"slug":h.trial?h.entry.shell:account.shell??"slug";
  const bow=archeryWeapon(equipped);
  const archery=bow?archeryState(bow.style,12):null;
  const partsEnabled=!!(h.free&&!h.trial&&!h.regional&&!h.ghost&&!h.hide&&!h.survey);
  const partProfile=attachmentGameplay(partsEnabled?account:null,equipped);
  const partArt=partsEnabled?attachmentLook(account,equipped):{};
  let crossbowAim=false;
  const scopeKit=bow?null:equipment("scope");
  const magnifications=bow?[1]:scopePowers(scopeKit,!!h.shell);
  if(scopeKit?.tier>=3)el.classList.add("fineScope");
  const variableGlass=h.free&&!h.ghost&&!h.regional;
  let binocularPower = h.framing?.glass??(farm && account.stock.optics ? 12 : 8);
  const glassLevels=binocularPower===12?[2,4,8,12]:[2,4,8];
  const ranging = (farm||fieldSession) && equipment("range");
  const support = (farm||fieldSession) && equipment("support");
  let powerIndex=0, nextRange=0, lastRange=-Infinity;
  let pan=0, lastYaw=0, lastPitch=0, nextFarm=0, nextSense=0;
  const cats=h.free&&!farm&&h.species.some(s=>s.type==="cat"||s.type==="mane");
  let nextStalk=0;
  let nextVisit = h.leads?.length||fieldSession||legacyField ? 2 : h.free ? waitTime(h) : Infinity;
  let { scene, camera, resize } = setup(el,!!farm||!!fieldSession||!!legacyField),
    animate = farm?ohioWorld(scene,wildlife,h.scenery):world(scene, h.c, h.i,h.entry?.channel,h.scenery,h.free&&!h.regional&&!h.ghost&&!h.trial&&!h.hide&&!h.survey,h.expansionField??null),
    gun = stats(h.trial?{gear:[]}:account,equipped,h.shell);
  const legacyLandmark=legacyField&&h.c!==7?createLegacyAuthoredField(scene,animate,legacyField.view,cover):null;
  if(legacyField&&h.c!==7&&!legacyLandmark)throw Error("Unreviewed authored site or physical camera pose");
  if(legacyLandmark)animate=legacyLandmark.world;
  const namedActor=actor=>!!dedicatedMarker&&actor?.[dedicatedMarker]===trophy?.id;
  function syncDedicatedAttempt(actor,shot=false){
    if(!namedActor(actor)||!actor.impacts?.length)return false;
    const prior=account.requiredTrophyAttempt,shell=shot?h.shell:prior?.shell??h.shell;
    if(!storeDedicatedTrophyAttempt(account,actor,trophy,{kind:dedicatedKind,gun:equipped,now:wildlife.seconds,view:dedicatedView,shell}))return false;
    let ok=false;try{ok=save()===true;}catch{}
    if(!ok){if(prior===undefined)delete account.requiredTrophyAttempt;else account.requiredTrophyAttempt=prior;}
    return ok;
  }
  function syncNamedBeforeExit(){const actor=herd.find(a=>namedActor(a)&&a.impacts?.length);return !actor||syncDedicatedAttempt(actor);}
  function syncWound(actor,shot=false){
    if(!recovery||!actor.record||actor.record.injury||actor.paid||!actor.impacts?.length)return false;
    const prior=actor.record.regionalWound;
    const sky=farm?conditions(wildlife):visitorSky;
    return storeRegionalWound(actor,{region:h.c,site:recoverySite,now:wildlife.seconds,
      ageMonths:calendar(wildlife).tick-actor.record.born,gun:shot?equipped:prior?.gun??equipped,
      shell:shot?h.shell:prior?.shell,hour:shot?sky?.hour:prior?.hour,weather:shot?sky?.weather:prior?.weather,originJob:legacyHarvest?h.requiredLegacyJob:expansionLaunch?.contract?.id??null,
      ...(legacyHarvest&&!farm?{siteRevision:h.legacyRequired.siteRevision,viewpointId:h.legacyRequired.viewpointId}:{})});
  }
  function discardRecovery(){
    let changed=false;
    // Preserve recoverable downed residents on the exact original site.
    for(const actor of recovery?.outstanding()??[]){
      if(actor.record)changed=(syncWound(actor)||retireUnrecovered(wildlife,h.c,actor.spec,actor.record))||changed;
      recovery.discard(actor);
    }
    return changed;
  }
  function syncFieldWounds(){
    let changed=false;
    if(recovery)for(const actor of herd){
      if(actor.record?.regionalWound&&!actor.paid)changed=syncWound(actor)||changed;
    }
    return changed;
  }
  if(fieldSession){camera.far=fieldView.cameraFar;camera.near=.12;camera.updateProjectionMatrix();
    abandonField=()=>{if(trophy)syncNamedBeforeExit();fieldSession.abandon();const synced=syncFieldWounds();if(discardRecovery()||synced)save();};
  }
  const expansionEvidence=surveyField&&h.expansionArtifacts?.length?expansionEvidenceField(scene,animate,h.expansionArtifacts,h.expansionEvidenceTextures):null;
  const physicalClue=surveyField&&h.expansionPhysicalClues?.length?expansionPhysicalClueField(scene,animate,expansionLaunch.contract,h.expansionPhysicalClues):null;
  if(h.expansionPhysicalClues?.length&&!physicalClue)throw Error("Unreviewed physical clue placement");
  const sceneEvents=surveyField&&h.expansionSceneEvents?.length?expansionSceneField(scene,animate,h.expansionSceneEvents,h.build,h.species):null;
  if(expansionEvidence||sceneEvents||physicalClue){const prior=abandonField;abandonField=()=>{expansionEvidence?.dispose();sceneEvents?.dispose();physicalClue?.dispose();prior?.();};}
  const legacyClue=legacySurvey?.requirements.some(r=>r.kind==="evidence")?legacySurvey.clueField(scene,animate):null;
  if(legacySurvey?.requirements.some(r=>r.kind==="evidence")&&!legacyClue)throw Error("Unreviewed legacy physical clue");
  if(legacyHarvest){abandonField=()=>{legacyLaunch.abandon();legacyLandmark?.dispose();const synced=syncFieldWounds();if(discardRecovery()||synced)save();};}
  if(legacyTrophy){abandonField=()=>{syncNamedBeforeExit();legacyTrophy.abandon();legacyLandmark?.dispose();if(discardRecovery())save();};}
  if(legacySurvey){const prior=abandonField;abandonField=()=>{legacyClue?.dispose();legacyLandmark?.dispose();legacyLaunch.abandon();prior?.();};}
  const terrainIndex=animate.habitat?visitorObstacleIndex(animate.obstacles):null;
  if(animate.habitat&&expandVisitorCensus(wildlife,h.c,h.species))save();
  let visitorSky=animate.habitat?visitorWeather(h.c,wildlife.key,wildlife.seconds,calendar(wildlife).month):null,nextVisitorSky=0;
  if(visitorSky)animate.setWeather(visitorSky);
  const selectedAmmo=h.free&&!h.regional&&!h.ghost&&!h.trial&&!h.hide&&!h.survey&&equipped!==marsh?ammoProfile(account,equipped):"standard";
  if(selectedAmmo!=="standard"){
    gun=ammoStats(gun,selectedAmmo);
    const badge=document.createElement("span");badge.textContent=" · "+ammoProfiles[selectedAmmo].label;el.querySelector(".weapon")?.append(badge);
  }
  const wildlifeAudio=(p,kind)=>fieldAudioCue(p,{x:camera.position.x,z:camera.position.z,yaw:camera.rotation.y},{kind,sky:visitorSky});
  const trails=[];
  let trail;
  function plotTrail(){
    const i=farm?.site??expansionSite??0;
    if(!trails[i]){
      const layer=new T.Group();
      scene.add(layer);
      trails[i]={layer,markers:tracks(layer,animate,h.free&&!h.ghost?wildlifeAudio:null)};
    }
    for(const item of trails)if(item)item.layer.visible=item===trails[i];
    trail=trails[i].markers;
  }
  plotTrail();
  let hands = new T.Scene(),
    eye = new T.PerspectiveCamera(49, camera.aspect, 0.01, 10);
  light(hands);
  if(bow){activeArchery=archeryModel(hands,bow.style);activeArchery.setPartLook(partArt);}
  const bowView=bow?activeArchery:null;
  let weapon = bowView?bowView.root:rifle(hands, equipped, gun.silent);
  weapon.rotation.order = "YXZ";
  let mounted, shoulder=0;
  const activeRenderer=renderer;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const model=specialists[equipped];
  const cycleTime=model?.cycle??(equipped===repeater ? .36 : .51);
  if(bow)el.dataset.weapon=equipped;
  else if(farm || equipped===repeater || model || appearance(account,equipped)) firearm(equipped,gun.silent,false,!h.trial&&account.field?.frost,h.trial?null:appearance(account,equipped)).then(rig=>{
    if(renderer!==activeRenderer || !el.isConnected)return;
    rimLight(hands);
    hands.remove(weapon);
    mounted=rig;
    rig.setWorkshopLook?.({...partArt,optic:scopeKit?.id??""});
    hands.add(rig.root);
    el.dataset.weapon=equipped;
  }).catch(error=>console.warn("Using original field rifle",error));
  if (cover) el.classList.add(cover);
  const viewpointHeight=cover==="stand" ? 3.3 : cover==="blind"&&fieldSession?1.15:1.46;
  camera.position.y = (fieldSession?animate.height(0,0):0)+viewpointHeight;
  if(legacyLandmark){const {x,y,z}=legacyLandmark.pose;camera.position.set(x,y,z);}
  const shiftLimit=fieldSession?lateralLimit({habitat:animate.habitat,cover}):0;
  let shiftInput=0;
  const shiftControls=el.querySelector("#fieldShift");
  if(shiftControls){
    shiftControls.hidden=!shiftLimit;
    for(const button of shiftControls.querySelectorAll("[data-shift]")){
      button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);shiftInput=Number(button.dataset.shift);};
      button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{shiftInput=0;};
    }
  }
  camera.rotation.order = "YXZ";
  const ray = new T.Raycaster(),
    zero = new T.Vector2(),
    herd = [],
    kills = [];
  let left = h.time,
    t = 0,
    pitch = legacyLandmark?.pose.pitch??(cover==="stand" ? -.15 : -0.039),
    yaw = legacyLandmark?.pose.yaw??0,
    zoom = false,
    glass = false, nextScan = 0,
    ammo = gun.mag,
    cool = 0,
    reloadDuration = 1.42,
    reload = 0,
    paused = false,
    last = performance.now(),
    message = 0,
    finish = 0,
    ended = false;
  let slowFrames=0,limited=false,visitorCapacity={ceiling:16,stable:0},visitorQuality={limited:false,stable:0};
  let joy = [0, 0],
    keys = {},
    drag = null;
  const $ = (id) => el.querySelector("#" + id);
  const reader=fieldReader($("inspection"),!h.ghost && !h.regional && !h.trial,!!farm && h.free);
  const breath=breathMeter(), breathButton=$("breathHold");
  let breathView="";
  const breathEligible=()=>zoom&&!glass&&!paused&&!ended&&!finish&&!reload&&!cool&&!h.survey&&!surveyField&&!legacySurvey;
  function breathHud(){
    if(!breathButton)return;
    const eligible=breathEligible();
    if(!eligible)breath.release();
    const v=breath.read(),percent=Math.round(v.charge*100);
    const visible=zoom&&!glass&&!paused&&!ended&&!finish&&!h.survey;
    const key=[visible,eligible,v.active,v.locked,percent].join("/");
    if(key===breathView)return;
    breathView=key;
    breathButton.hidden=!visible;
    breathButton.disabled=!eligible||v.locked;
    breathButton.setAttribute("aria-pressed",String(v.active));
    breathButton.setAttribute("aria-label",v.locked?"Recovering stamina":"Hold for in-game stability");
    $("breathCharge").textContent=percent+"%";
    breathButton.style.setProperty("--breath-charge",percent+"%");
  }
  function releaseBreath(){breath.release();breathHud();}
  if(breathButton){
    breathButton.onpointerdown=e=>{e.preventDefault();if(breath.press(breathEligible())){breathButton.setPointerCapture(e.pointerId);breathHud();}};
    breathButton.onpointerup=breathButton.onpointercancel=breathButton.onlostpointercapture=releaseBreath;
    breathButton.onkeydown=e=>{if(e.code==="Space"||e.code==="Enter"){e.preventDefault();e.stopPropagation();if(!e.repeat)breath.press(breathEligible());breathHud();}};
    breathButton.onkeyup=e=>{if(e.code==="Space"||e.code==="Enter"){e.preventDefault();e.stopPropagation();releaseBreath();}};
    breathButton.onblur=releaseBreath;
  }
  if(h.shell && !h.survey && !surveyField&&!legacySurvey){
    optics();
    const badge=document.createElement("span");
    el.querySelector(".weapon").append(badge);
    const swap=document.createElement("button");
    const refresh=()=>{
      badge.textContent=" · "+shells[h.shell].label;
      swap.textContent="Load "+(h.shell==="slug"?"buckshot":"slug")+" · Reload on resume";
    };
    refresh();
    if(!h.hide){
      $("resume").before(swap);
      swap.onclick=()=>{
        h.shell=h.shell==="slug"?"buck":"slug";
        if(!h.trial)account.shell=h.shell;
        gun=stats(h.trial?{gear:[]}:account,equipped,h.shell);
        ammo=0;
        reload=reloadDuration=reloadSeconds();
        lowerScope();
        refresh();
        if(!h.trial)save();
      };
    }
  }
  const active=new Set();
  const shedSurvey=surveyField?.requirements.some(r=>r.kind==="shed"),legacyShed=(legacySurvey??legacyHarvest)?.requirements.some(r=>r.kind==="shed"),regionalSheds=shedSurvey||!!freeField;
  const sheds=h.free&&!legacyTrophy&&(farm||h.c===6||regionalSheds)?shedField(scene,wildlife,$("collect"),save,notify,animate.height,
    farm?item=>item.c===h.c&&item.site===farm.site:legacyShed&&h.c===6?item=>legacyReserveShedDry(item,h.legacyRequired.site,animate):regionalSheds?item=>acceptsRegionalShed(item,h.c,expansionSite):undefined,
    regionalSheds||legacyShed?{species:h.species,blocked:animate.blocked,verified:true,canCollect:()=>glass&&!paused&&!ended&&!finish,
      onCollected:(item,report)=>{const proof=surveyField??legacySurvey??legacyHarvest;if(proof?.shed(item,report)&&proof.progress()?.complete){notify("Survey objective complete");finish=1.42;}}}:undefined):null;
  const visible=a=>!farm||a.root.visible;
  function optics(){
    breathHud();
    $("glassBadge").textContent=binocularPower+"×";
    $("scopeBadge").textContent=magnifications[powerIndex]+"×";
    $("binoculars").setAttribute("aria-pressed",String(glass));
    $("scope").setAttribute("aria-pressed",String((bow?crossbowAim:zoom)&&!glass));
    const slider=$("scopeSlider"),power=magnifications[powerIndex];
    $("scopeZoom").hidden=glass||!zoom||magnifications.length<2;
    slider.max=String(magnifications.length-1);
    slider.value=String(powerIndex);
    slider.setAttribute("aria-valuetext",power+"×");
    $("scopeMin").textContent=magnifications[0]+"×";
    $("scopeMax").textContent=magnifications.at(-1)+"×";
    $("scopeValue").textContent=power+"×";
    if($("power")){
      $("power").hidden=!glass||!variableGlass;
      $("power").textContent=binocularPower+"×";
    }
    if(fieldSession&&$("rangeRead"))$("rangeRead").hidden=!ranging;
    if(!farm)return;
    $("lessPower").hidden=$("power").hidden||binocularPower===glassLevels[0];
    $("rangeRead").hidden=!ranging;
  }
  let channel,sign,hide,film,radio,until=0,observedAt;
  const creek=h.survey&&h.entry.stalk&&h.plate?.asset?creekWatch(h.plate.asset,scene,animate):null;
  function say(line){
    if(!h.regional)return;
    if(!radio){
      const [name]=guides[h.entry.guide];
      radio=document.createElement("div");
      radio.className="fieldRadio";
      radio.setAttribute("role","status");
      radio.innerHTML=`<img alt="" src="src/story/guide${h.entry.guide}.webp"><div><b>${name}</b><span></span></div>`;
      el.append(radio);
    }
    radio.querySelector("span").textContent=line;
    radio.hidden=false;
    until=t+4.5;
  }
  if(h.hide){
    hide=stakeout(h,scene,camera,animate,el,notify,end);
    $("lure").onclick=()=>{if(!paused&&!ended&&!finish)hide.lure()};
  }
  function viewpoint(){
    racks?.clear();
    const plot=farm.plots[farm.site];
    el.classList.toggle("stand",plot.stand);
    el.classList.toggle("blind",plot.blind);
    animate.switchTo(farm.site);
    camera.far=900;
    camera.near=.12;
    camera.position.y=animate.height(0,0)+(plot.stand?3.3:plot.blind?1.15:1.46);
    yaw=0;
    const distance=creek?18.5:hide?.distance??rangeAt(farm.site,h.ghost ? .48 : farm.site===4?.59:.18);
    const aimHeight=creek?animate.height(0,-18.5)+.3575:hide?.aim??(h.ghost?animate.height(0,-distance)+.94:animate.height(0,-distance)+.76);
    pitch=Math.atan2(aimHeight-camera.position.y,distance);
    lastPitch=pitch;lastYaw=yaw;pan=0;
    nextRange=0;lastRange=-Infinity;nextFarm=0;nextSense=0;
    optics();
    el.querySelector(".hud h3").textContent=h.ghost?"White Ghost":hide?h.title:locations[farm.site];
    plotTrail();
    sheds.sync();
  }
  let mapping=false,travelling=false,projectile=null;
  function cancelArcheryView(){
    if(!archery)return;
    archery.cancel();crossbowAim=false;delete el.dataset.archerySight;
    $("scope").setAttribute("aria-pressed","false");
  }
  function openMap(){
    if(h.ghost||h.regional||legacyHarvest||paused||ended||travelling||projectile)return;
    mapping=paused=true;cancelArcheryView();releaseBreath();keys={};reset();drag=null;
    const map=$("farmMap");
    map.hidden=false;
    property(map,wildlife,save,index=>{
      if(!Number.isInteger(index)||index<0||index>=ownedSites(farm))return;
      const changed=farm.site!==index;
      farm.site=index;map.hidden=true;mapping=false;
      if(glass){glass=false;el.classList.remove("glassing")}
      zoom=false;el.classList.remove("scoped");optics();
      reader.clear();
      $("notice").textContent=$("bearing").textContent="";
      $("receipt").hidden=true;
      camera.fov=43;viewpoint();save();
      if(!changed){paused=false;return}
      travelling=true;
      const curtain=document.createElement("div");
      curtain.className="transfer";curtain.textContent=locations[index];el.append(curtain);
      paused=false;
      setTimeout(()=>{curtain.remove();travelling=false},850);
    });
  }
  if(farm||visitorSky){
    const veil=document.createElement("div");veil.className="weatherVeil";veil.setAttribute("aria-hidden","true");el.append(veil);
  }
  if(visitorSky){
    el.querySelector(".hud small").innerHTML=weatherLabel(visitorSky);
    el.dataset.precipitation=visitorSky.precipitation??"";
  }
  if(farm){
    if(h.free&&!h.ghost&&!h.regional)racks=fieldRacks(wildlife);
    el.classList.add("ohio");
    viewpoint();
    $("farmButton").hidden=!!(h.ghost||h.regional||legacyHarvest);
    $("farmButton").onclick=openMap;
  }
  $("scopeSlider").oninput=()=>{
    if(paused||ended||travelling||glass||!zoom){optics();return}
    const index=Number($("scopeSlider").value);
    if(Number.isInteger(index)&&index>=0&&index<magnifications.length)powerIndex=index;
    optics();
  };
  optics();
  if(farm||variableGlass){
    if(variableGlass)el.classList.add("scouting");
    if(farm)$("lessPower").onclick=()=>{
      if(paused||ended||travelling)return;
      if(glass)binocularPower=glassLevels[Math.max(0,glassLevels.indexOf(binocularPower)-1)];
      optics();
    };
    $("power").onclick=()=>{
      if(paused||ended||travelling)return;
      if(glass&&variableGlass){
        binocularPower=glassLevels[(glassLevels.indexOf(binocularPower)+1)%glassLevels.length];
      }
      optics();
    };
  }
  function spawn(spec, index, target,record,entry,trophyActor=false,resumed=null) {
    if(fieldSession)target=freeField?true:huntField?!!(trophy?trophyActor:huntField.target(spec)):false;
    if(legacySurvey)target=false;
    if(legacyHarvest)target=legacyHarvest.target(spec);
    if(legacyTrophy)target=!!trophyActor;
    const job=record && racks?.take(record);
    let genes = resumed?JSON.parse(JSON.stringify(resumed.wound.genes)):trophyActor?JSON.parse(JSON.stringify(trophy.genes)):job?.genes ?? (h.guestProfile && !target?h.guestProfile:h.profile && target?h.profile:h.ghost && target?whiteBuck():record?express(wildlife,spec,record,(fieldSession||legacyHarvest)?h.c:undefined):genetics(spec,undefined,h.free ? effectiveness(h.kit,h.c,spec,expansionSite) : 0,target && h.boss));
    if(farm && record?.injury?.genes && (record.injury.pendingTag || wildlife.seconds-record.injury.at<recoverySeconds))
      genes=record.injury.genes;
    if (target && index === 0 && h.minimum)
      while (genes.score < h.minimum) genes = genetics(spec);
    const saved=resumed?h.woundBuilders?.get(record.seed):trophyActor&&h.dedicatedTrophyBuilder?.version===trophy.bodyVersion?h.dedicatedTrophyBuilder:null;
    let a = (saved?.build??h.build??animal)(scene, spec, target && (h.boss||!!h.profile&&!h.trial), genes, job?.surfaces);
    if(saved)a.bodyVersion=saved.version;
    if(farm && h.free && !h.ghost && a.crownRoot)a.bodyVersion="buck-1";
    if(resumed&&a.bodyVersion!==resumed.wound.bodyVersion)throw Error("Saved wound model unavailable");
    a.genes = genes;
    a.record=record;
    if(trophyActor){if(legacyTrophy)a.requiredLegacyTrophy=trophy.id;else a.expansionTrophy=trophy.id;}
    if(record)active.add(record.seed);
    let offset = [
      0.82, -2.5, 3.2, -1.9, 0.92, 3.8, 1.82, -3.8, 0.65, 2.22, -1.46,
    ][h.i];
    let x = target ? [offset, -3.7, 4.5][index] : index ? 6 : -6;
    if(h.trial&&!target&&h.entry.ready)x=-1.42;
    if (h.free) x = Math.random()<.5 ? -11 : 11;
    a.root.position.set(
      x,
      0,
      h.free ? -12-Math.random()*8 : -(target ? 12 + h.i * 0.49 + index * 1.3 : 18 + index),
    );
    if(entry){x=entry.x;a.root.position.set(x,animate.height(x,entry.z),entry.z);}
    if(target&&h.framing){
      const factor=h.framing.distance/-a.root.position.z;
      a.root.position.x*=factor;
      a.root.position.z=-h.framing.distance;
    }
    a.root.rotation.y = h.free ? (x>0?Math.PI:0) : (x<0?Math.PI:0);
    Object.assign(a, {
      spec,
      target,
      expires:farm?Infinity:t+55+Math.random()*30,
      hp: trophyActor?trophy.hp:h.free ? 46+spec.size*32 : target ? h.hp : 110,
      mode: h.free ? "walk" : target ? "watch" : "graze",
      timer: h.free ? 10+Math.random()*5 : 2 + Math.random() * 4,
      alert: 0,
      hurt: 0,
      phase: farm?parseInt(record.seed.slice(-4),16)/10923:Math.random()*6,
      shadow: shadow(scene),
      zones: [],impacts:[],temper:decode(genes.dna).temper,bleed:0,limp:0,elapsed:0,
      attack: 0,
      dir: h.free ? -Math.sign(x) : x < 0 ? -1 : 1,
    });
    if(h.trial)a.timer=h.time;
    if(h.echo&&!target){
      a.root.position.set(-5.3,0,-20);
      a.root.rotation.y=0;
      a.dir=-1;
      a.mode="watch";
      a.timer=h.time;
    }
    if(h.band&&!target){
      a.root.position.set(index ? .72 : -6.95,0,index?-21:-23.6);
      a.timer=h.time;
    }
    if(!target&&(h.trial&&h.entry.crossing||h.clearLane)){
      a.root.position.set(h.clearLane?-4.25:-2.3,0,h.clearLane?-11:-14);
      if(h.clearLane)a.timer=h.time;
      a.root.rotation.y=0;
      a.dir=1;
    }
    if(record)a.hp*=.62+.38*record.health;
    a.maxHP=a.hp;
    if(resumed){
      const wound=resumed.wound,state=resumed.condition;
      a.root.position.set(wound.position.x,animate.height(wound.position.x,wound.position.z),wound.position.z);
      a.root.rotation.y=wound.position.yaw;a.maxHP=wound.maxHP;a.hp=Math.max(0,state.hp);a.bleed=state.bleed;a.limp=state.limp;
      a.impacts=JSON.parse(JSON.stringify(wound.impacts));a.zones=a.impacts.map(hit=>hit.zone);a.lastDistance=wound.distance;
      a.mode=state.status==="down"?"down":"flee";a.dir=Math.cos(wound.position.yaw)>0?1:-1;
      a.root.updateMatrixWorld(true);
      for(const hit of a.impacts){const part=hit.path.reduce((node,i)=>node?.children[i],a.root);if(part?.isBone)markContact(part,new T.Vector3(...hit.point));}
      if(state.status==="down"){
        if(wound.settledPose&&!restoreSettledPose(a,wound.settledPose,wound.position))throw Error("Saved settled wound pose unavailable");
        record.regionalWound={...wound,at:wildlife.seconds,hp:0,bleed:0,downAt:state.downAt};
        a.expires=Infinity;recovery.mark(a,{distance:wound.distance,ageMonths:wound.ageMonths,shell:wound.shell,hour:wound.hour,weather:wound.weather});
      }
    }
    if(farm && record?.injury){
      const injury=record.injury;
      if(injury.pendingTag || wildlife.seconds-injury.at<recoverySeconds){
        a.lastDistance=injury.distance;
        a.impacts=injury.impacts.slice();
        a.zones=a.impacts.map(hit=>hit.zone);
        for(const hit of a.impacts){
          const bone=hit.path.reduce((node,i)=>node?.children[i],a.root);
          if(bone?.isBone)markContact(bone,new T.Vector3(...hit.point));
        }
        Object.assign(a,condition(injury,wildlife.seconds,78));
      }else delete record.injury;
    }
    if(channel&&!target){
      a.root.position.z=h.survey?-14:-12;
      if(h.survey)a.root.position.x*=.63;
      a.mode="graze";
      a.timer=h.time;
    }
    if(h.regional&&target&&!farm){
      // Frame the animal's height while leaving the lateral aim to the hunter.
      const center=a.meshes?a.root.localToWorld(a.torso.position.clone()):a.torso.getWorldPosition(new T.Vector3());
      pitch=Math.atan2(center.y-camera.position.y,-center.z);
      if(!h.trial)a.timer=h.band||h.clearLane||h.echo?h.time:7;
    }
    if(animate.habitat){a.routine={step:0,lastMeal:t-24,lastDrink:t-19,lastRest:t-30};a.timer=0;}
    herd.push(a);
    return a;
  }
  if (!h.free) {
    for (let i = 0; i < (h.boss || h.regional ? 1 : 3); i++) spawn(h.animal, i, true);
    if(h.survey&&h.entry.sign==="shed"){
      herd[0].timer=h.time;
      sign=shedSign(scene,herd[0],animate.height);
    }else if(h.survey&&["mud","tines"].includes(h.entry.sign)){
      const actor=herd[0];
      actor.timer=h.time;
      if(h.entry.sign==="mud")actor.mode="drink";
      sign=reserveEvidence(scene,actor,h.entry.sign,animate.height);
    }else if(h.survey&&h.entry.sign==="collar"){
      herd[0].timer=h.time;
      sign=collarSign(scene,herd[0],animate.height);
    }else if(h.survey&&h.entry.sign==="strap"){
      herd[0].timer=h.time;
      sign=strapSign(scene,herd[0],animate.height);
    }else if(h.survey&&h.entry.sign==="clay"){
      herd[0].timer=h.time;
      sign=feedingSign(scene,herd[0],"clay",animate.height);
    }else if(h.survey&&h.entry.sign==="bell"){
      herd[0].timer=h.time;
      sign=bellSign(scene,herd[0],animate.height);
    }else if(h.survey&&["fruit","salt"].includes(h.entry.sign)&&herd[0].bone){
      const actor=herd[0];
      actor.timer=h.time;
      actor.velocity=0;
      actor.feeding=1;
      actor.mode="graze";
      reservePose(actor,0,trail,t,animate.height);
      sign=feedingSign(scene,actor,h.entry.sign,animate.height);
      actor.mode="watch";
      actor.feeding=0;
    }
    if(h.entry?.channel){
      const a=herd[0];
      channel=channelWatch(scene,a,!h.survey);
      pitch=h.survey?Math.atan2(.095-camera.position.y,19.9):
        Math.atan2(a.y*.959*a.root.scale.x-camera.position.y,-landing.z);
      if(!h.survey)say("There, on your left. Wait for him to clear the water.");
    }
    bystanders(h).forEach((spec,i)=>spawn(spec,i,false));
  }
  function removeAnimal(a) {
    racks?.take(a.record);
    active.delete(a.genes.seed);
    a.dispose?.();
    scene.remove(a.root,a.shadow);
    a.shadow.geometry.dispose();
    a.shadow.material.dispose();
    a.root.traverse(o=>{
      if (o.geometry?.type === "CylinderGeometry" || o.userData.mark) o.geometry.dispose();
      if (o.userData.mark) o.material.dispose();
    });
    herd.splice(herd.indexOf(a),1);
  }
  // The monthly clock belongs to the simulation. Only stage expensive rig
  // work, never the trip, injury or genetic state in the save.
  const arrivals=[];
  function syncFarm(){
    if(wildlife.seconds<nextFarm)return;
    nextFarm=wildlife.seconds+.25;
    if(!h.ghost){
      const site=updateFarm(wildlife);
      if(site!==undefined && site!==farm.site && message<=0)
        notify("Camera · "+farm.watch.slice(0,8)+" · "+locations[site]);
    }
    const group=wildlife.regions[h.c].Whitetail;
    for(const a of [...herd]){
      if(a.mode==="down"){
        a.root.visible=a.shadow.visible=a.record.trip.site===farm.site;
        continue;
      }
      if(!group.includes(a.record)||(!crossing(a.record.trip,farm.site,wildlife.seconds)&&!a.bleed&&a.record.trip.fade===undefined))removeAnimal(a);
    }
    // Rebuild the short list on each sync, including immediately after travel.
    arrivals.length=0;
    for(const record of group){
      // A resumed fatal flight can finish on its original plot even if
      // the player re-enters from another camera before recovery.
      if((!annual&&record.injury?.pendingTag)||record.regionalWound||(legacyHarvest&&record.injury))continue;
      if(active.has(record.seed) || (record.trip.fade===undefined &&
          !crossing(record.trip,farm.site,wildlife.seconds+2)))continue;
      racks?.request(record,()=>express(wildlife,h.species[0],record));
      if(record.trip.start>wildlife.seconds)continue;
      if(h.ghost||h.regional)spawn(h.species[0],0,!h.ghost || record.seed===ghostSeed,record);
      else if(record.injury)arrivals.unshift(record);
      else arrivals.push(record);
    }
  }
  function buildFarmVisitor(){
    if(legacyHarvest&&recoverPreviousField())return;
    // One new or replacement rig per frame. Keep the previous rig, genes
    // and contact volumes together until the replacement is ready.
    const i=arrivals.findIndex(record=>!racks||racks.ready(record));
    if(i>=0)return spawn(h.species[0],0,true,arrivals.splice(i,1)[0]);
    for(const a of herd){
      if(!a.needsRig)continue;
      if(a.mode==="down"||a.record.injury){
        racks?.take(a.record);
        a.needsRig=false;
        continue;
      }
      if(racks&&!racks.ready(a.record))continue;
      a.needsRig=false;
      refreshVisitor(a);
      return;
    }
  }
  function refreshVisitor(a){
    // Preserve the pose, transform and behavioral state through season changes.
    // Injured animals finish their encounter with their original contact mesh.
    if(a.mode==="down"||a.record?.injury||a.record?.regionalWound||(!farm&&a.impacts.length)||fieldSession&&!a.record)return;
    if(farm && a.impacts.length){a.impacts=[];a.zones=[];a.limp=0;a.hp=78;}
    const job=racks?.take(a.record);
    const genes=job?.genes??express(wildlife,a.spec,a.record,(fieldSession||legacyHarvest)?h.c:undefined);
    const model=(h.build??animal)(scene,a.spec,false,genes,job?.surfaces);
    // A newly built rig must pose before the distance throttle can skip it.
    model.root.position.copy(a.root.position);
    if(farm)model.root.visible=false;
    model.root.rotation.copy(a.root.rotation);
    if(!farm&&!model.meshes){
      for(const part of ["body","head","neck"])model[part].rotation.copy(a[part].rotation);
      model.body.position.copy(a.body.position);
    }
    a.root.removeFromParent();
    a.dispose();
    Object.assign(a,model,{genes});
  }
  const companionQueue=[];
  const visibilityRay=new T.Raycaster(),visibilityPoint=new T.Vector3();
  function visitorHidden(x,z,radius=1.7){
    const view={x:camera.position.x,z:camera.position.z,yaw:camera.rotation.y,fov:camera.fov,aspect:camera.aspect};
    if(visitorOutsideView({x,z},view,radius))return true;
    // Require multiple sampled body points to be concealed by real geometry.
    // Fog alone never licenses a pop-in or a disappearance.
    for(const [offset,height] of [[0,.55],[-radius*.65,1.35],[radius*.65,2.2]]){
      const px=x+offset;
      visibilityPoint.set(px,animate.height(px,z)+height*Math.max(1,radius/1.7),z).sub(camera.position);
      const distance=visibilityPoint.length();
      if(distance<1)return false;
      visibilityRay.set(camera.position,visibilityPoint.normalize());
      if(!animate.blocked(visibilityRay,distance))return false;
    }
    return true;
  }
  const rigBudget=()=>animate.habitat?visitorRigBudget(slowFrames,limited,visitorCapacity.ceiling):tuning.maxHerd;
  function clearVisitorEntry(x,z){
    return !animate.water(x,z)&&!animate.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+1.2)&&
      !herd.some(b=>Math.hypot(x-b.root.position.x,z-b.root.position.z)<2);
  }
  function recoverPreviousField(){
    if(!recovery||trophy)return false;
    const prior=pendingRegionalRecovery(wildlife,h.c,recoverySite,h.species,active,
      freeField?{}:{originJob:legacyHarvest?h.requiredLegacyJob:expansionLaunch?.contract?.id,gun:equipped});
    if(!prior)return false;
    const wound=prior.wound;
    const actor=spawn(prior.spec,0,true,prior.resident,{x:wound.position.x,z:wound.position.z},false,prior);
    if(prior.condition.status==="down")notify("Previous recovery · Locate the downed animal");
    else notify("Previous wounded resident · Follow sign");
    return true;
  }
  function restoreDedicatedActor(a,attempt){
    a.root.position.set(attempt.position.x,animate.height(attempt.position.x,attempt.position.z),attempt.position.z);
    a.root.rotation.y=attempt.position.yaw;a.hp=attempt.hp;a.maxHP=attempt.maxHP;a.bleed=attempt.bleed;a.limp=attempt.limp;
    a.impacts=JSON.parse(JSON.stringify(attempt.impacts));a.zones=attempt.zones.slice();a.lastDistance=attempt.distance;
    a.mode=attempt.hp===0?"down":"flee";a.dir=Math.cos(attempt.position.yaw)>0?1:-1;
    a.root.updateMatrixWorld(true);
    for(const hit of a.impacts){const part=hit.path.reduce((node,i)=>node?.children[i],a.root);if(part?.isBone)markContact(part,new T.Vector3(...hit.point));}
    if(attempt.hp===0){if(attempt.settledPose&&!restoreSettledPose(a,attempt.settledPose,attempt.position))return false;a.expires=Infinity;return recovery.mark(a,{distance:attempt.distance,shell:attempt.shell});}
    return true;
  }
  function visit() {
    if(companionQueue.length){
      const job=companionQueue.shift(),leader=job.leader;
      if(herd.length<rigBudget()&&herd.filter(b=>b.spec===leader.spec&&b.mode!=="down").length<herdGoal(leader.spec)&&herd.includes(leader)&&!["down","flee","charge"].includes(leader.mode)){
        const entry=companionEntry(animate.habitat,leader.root.position,(x,z)=>clearVisitorEntry(x,z)&&visitorHidden(x,z),leader.root.scale.x);
        if(entry&&claimCompanion(wildlife,h.c,leader.spec,job.record,active,expansionSite)){
          const follower=spawn(leader.spec,0,true,job.record,entry);
          follower.dir=leader.dir;follower.root.rotation.y=leader.root.rotation.y;
          follower.expires=leader.expires;save();
        }
      }
      return;
    }
    if (t < nextVisit || herd.length >= rigBudget()) return;
    if(recoverPreviousField()){nextVisit=t+5;return;}
    if(trophy&&!trophyEntered&&pendingDedicated){
      const spec=h.species.find(s=>s.name===trophy.species);
      if(!spec)return end("Saved named trophy model unavailable");
      const actor=spawn(spec,0,true,null,pendingDedicated.position,true);
      if(actor.bodyVersion!==trophy.bodyVersion||!restoreDedicatedActor(actor,pendingDedicated))return end("Saved named trophy model unavailable");
      trophyEntered=true;nextVisit=t+10;notify(pendingDedicated.hp===0?"Previous recovery · Locate the downed named animal":"Previous wounded named animal · Follow sign");return;
    }
    // Resolve physical availability before marking a resident seen.
    const activeObjective=fieldSession??legacyField;
    const legacyProgress=legacySurvey||legacyHarvest?{progress:((legacySurvey??legacyHarvest).progress()?.requirements??[]).map(r=>({count:r.completed,required:r.target}))}:null;
    const rule=activeObjective&&!trophy&&objectiveAttempt++%3!==2?selectOutstandingRule(activeObjective.requirements,legacyProgress??activeObjective.progress(),objectiveAttempt):null;
    const rangeClear=(x,z)=>clearVisitorEntry(x,z)&&(!rule||entryRangeAllowed(x,z,camera.position,rule.where));
    const entry=animate.habitat?concealedVisitorEntry(animate.habitat,Math.random,rangeClear,visitorHidden):null;
    if(animate.habitat&&!entry){nextVisit=t+2;return;}
    // One lead per outstanding species, still subject to visitor availability.
    const lead=rule?.where.species??h.leads?.shift();
    if(trophy&&!trophyEntered){
      const spec=h.species.find(s=>s.name===trophy.species);
      if(!spec)return end("Reviewed trophy model unavailable");
      const actor=spawn(spec,0,true,null,entry,true);
      if(actor.bodyVersion!==trophy.bodyVersion)return end("Reviewed trophy model unavailable");
      trophyEntered=true;nextVisit=t+10;return;
    }
    const candidates=fieldSession?expansionEncounterOrder(h.c,expansionSite,h.species):h.species;
    const first=(lead && candidates.find(spec=>spec.name===lead)) || (fieldSession?candidates[0]:encounter(h));
    for(const spec of new Set([first,...candidates])){
      if(!spec)continue;
      if(animate.habitat&&herd.filter(b=>b.spec===spec&&b.mode!=="down").length>=herdGoal(spec))continue;
      const record=visitor(wildlife,h.c,spec,effectiveness(h.kit,h.c,spec,expansionSite),active,Math.random,rule&&spec.name===rule.where.species?(a,tick)=>qualifiesResident(a,tick,rule.where):undefined,expansionSite);
      if(record){
        const leader=spawn(spec,0,true,record,entry);
        if(animate.habitat&&!lead)for(const companion of visitorCompanions(wildlife,h.c,spec,record,active,Math.min(rigBudget()-herd.length,herdGoal(spec)-herd.filter(b=>b.spec===spec&&b.mode!=="down").length),Math.random,expansionSite))
          companionQueue.push({leader,record:companion});
        save();break;
      }
    }
    nextVisit = t + (h.leads?.length||fieldSession||legacyField ? 10 : waitTime(h)*(animate.habitat?1+visitorPressure(wildlife,h.c)/75:1));
  }
  function notify(msg) {
    $("notice").textContent = msg;
    message = 1.7;
  }
  function end(reason) {
    if (ended) return;
    if(trophy&&!syncNamedBeforeExit())reason||="Named trophy save unavailable";
    if(legacyHarvest){if(!reason&&legacyHarvest.progress()?.complete!==true)reason="Regional objective incomplete";if(reason)legacyLaunch.abandon();syncFieldWounds();discardRecovery();legacyLandmark?.dispose();abandonField=null;}
    if(legacyTrophy){if(!reason&&legacyTrophy.finish()?.complete!==true)reason="Regional trophy incomplete";else if(reason)legacyTrophy.abandon();discardRecovery();legacyLandmark?.dispose();abandonField=null;}
    if(legacySurvey){if(!reason&&legacySurvey.progress()?.complete!==true)reason="Regional objective incomplete";legacyClue?.dispose();legacyLandmark?.dispose();if(reason)legacyLaunch.abandon();abandonField=null;}
    if(fieldSession){
      if(!reason&&fieldSession.finish()?.complete!==true)reason="Regional objective incomplete";
      else if(reason)fieldSession.abandon();
      expansionEvidence?.dispose();sceneEvents?.dispose();physicalClue?.dispose();
      syncFieldWounds();discardRecovery();abandonField=null;
    }
    clearProjectile();
    ended = true;
    if(h.free)save();
    channel?.dispose();
    sign?.dispose();
    creek?.dispose();
    hide?.dispose();
    film?.dispose();
    if(h.build)for(const a of [...herd])removeAnimal(a);
    window.onkeydown = window.onkeyup = document.onvisibilitychange = null;
    stop();
    done(h.hide&&kills.length?"":reason, kills);
  }
  function aim() {
    let [x, y] = sway(t, h.boss&&!h.regional, gun.accuracy);
    const stability = (glass && farm ? .28 : zoom && support ? .35 : 1)*(breathEligible()&&breath.read().active?.55:1)*(glass?1:partProfile.drift);
    camera.rotation.set(pitch + y*stability, yaw + x*stability, 0);
    camera.updateMatrixWorld();
  }
  const center=new T.Vector3();
  function nearSightLine(a){
    if(!farm)return true;
    // Loose bound includes pedicles, rack and tail. Only the deformed
    // triangles decide contact or a range reading.
    center.copy(a.root.position);
    center.y+=a.genes.unit;
    return ray.ray.distanceSqToPoint(center)<(3.5*Math.max(1,a.genes.unit))**2;
  }
  function markContact(part,point){
    const mark=new T.Mesh(new T.SphereGeometry(.022,7,6),new T.MeshBasicMaterial({color:0x611c17}));
    mark.position.copy(point);
    mark.scale.set(1,1,1).divide(part.getWorldScale(new T.Vector3()));
    mark.userData.mark=true;
    part.add(mark);
  }
  function alarmVisitor(record,distance,limp){
    if(record.trip.fade!==undefined || gun.silent && distance>=65)return;
    const trip=record.trip;
    remember(record,wildlife.seconds);
    if(gun.silent && !fleeing(trip) && !(trip.alertUntil>wildlife.seconds))
      alertDeer(trip,wildlife.seconds,4);
    else flush(record,wildlife.seconds,(4.7+decode(record.dna).temper)*(1-limp));
  }
  function traceActors(activeActors,pattern){
    return groupContacts(pattern,(x,y)=>{
      if(x||y)ray.ray.direction.set(x,y,-1).transformDirection(camera.matrixWorld);
      let nearest,actor;
      for(const a of activeActors){
        if(!nearSightLine(a))continue;
        const hit=ray.intersectObject(a.root,true).find(hit=>hit.object.visible&&hit.object.userData.zone);
        if(hit&&(!nearest||hit.distance<nearest.distance)){nearest=hit;actor=a}
      }
      if(!actor||animate.blocked(ray,nearest.distance))return;
      return {actor,nearest,direction:ray.ray.direction.clone()};
    });
  }
  const fireBlocked=()=>glass||paused||travelling||finish||cool>0||reload>0||ended||innerWidth<innerHeight;
  function clearProjectile(){
    if(!projectile)return;
    projectile.flight.cancel();projectile.dispose();projectile=null;activeProjectile=null;
    delete el.dataset.projectile;
  }
  function launchProjectile(){
    ray.setFromCamera(zero,camera);
    const origin=ray.ray.origin.clone(),direction=ray.ray.direction.clone();
    const mesh=new T.Mesh(new T.CylinderGeometry(.025,.025,.62,5),new T.MeshBasicMaterial({color:0xb5ab86}));
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction);
    mesh.position.copy(origin).addScaledVector(direction,.6);scene.add(mesh);
    projectile={origin,direction,mesh,flight:gameFlight(bow.style),dispose(){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();}};
    activeProjectile=projectile;el.dataset.projectile="flying";
  }
  function stepProjectile(dt){
    if(!projectile)return;
    const p=projectile,segment=p.flight.step(dt);if(!segment)return clearProjectile();
    const actors=herd.filter(a=>a.mode!=="down"&&visible(a));
    for(const a of actors)a.root.updateMatrixWorld(true);
    const oldNear=ray.near,oldFar=ray.far;
    let groups,blocked;
    try{
      ray.set(p.origin,p.direction);ray.near=Math.max(.01,segment.from);ray.far=segment.to;
      groups=traceActors(actors,[[0,0]]);
      const first=groups.values().next().value?.[0]?.nearest.distance??segment.to;
      // Check actual farm elevation along the traversed section, not just the endpoint.
      const terrainSamples=Math.max(1,Math.ceil((first-segment.from)/.8));
      for(let i=1;i<=terrainSamples;i++){
        const d=segment.from+(first-segment.from)*i/terrainSamples;
        const pos=p.origin.clone().addScaledVector(p.direction,d);
        if(pos.y<=animate.height(pos.x,pos.z)){blocked=true;break;}
      }
      blocked ||= !groups.size&&animate.blocked(ray,segment.to);
    }finally{ray.near=oldNear;ray.far=oldFar;}
    if(blocked){clearProjectile();notify("Projectile blocked");return;}
    if(groups.size){
      clearProjectile();
      const result=annual?preflightTags(account,groups.keys()):null;
      if(result?.error){notify(result.error);return;}
      for(const [a,hits] of groups){
        if(!a.target){notify("Protected wildlife");continue;}
        const contacts=hits.filter(({nearest})=>!nearest.object.userData.part&&!a.hornAt?.(nearest.face)).map(({nearest,direction})=>contact(a,nearest,direction));
        if(!contacts.length){notify("Trophy contact");continue;}
        if(result)a.ticket=result.tickets.get(a);
        applyShot(a,contacts,1);delete a.ticket;
        if(ended)return;
      }
      return;
    }
    p.mesh.position.copy(p.origin).addScaledVector(p.direction,segment.to);
    if(segment.finished){clearProjectile();notify("Miss");}
  }
  function fire(input="press") {
    if(surveyField||legacySurvey)return notify("Survey · Use binoculars");
    if(fireBlocked()||projectile){if(input==="release")archery?.cancel();return;}
    if(archery){
      const phase=archery.snapshot().phase;
      if(drawStyle(bow.style)){
        if(input==="press"&&phase==="ready"){archery.press();return;}
        if(input==="release"&&phase!=="held"){archery.cancel();return;}
        if(input!=="release"&&phase!=="spent"&&phase!=="empty")return;
      }else if(input==="release")return;
      if(phase==="spent"){load();return;}
      if(phase==="empty")return notify("No projectiles remaining");
      if(bow.style==="crossbow"&&phase!=="ready")return;
    }
    if(h.survey)return notify("Survey · Use binoculars");
    if(farm&&(annual||legacyHarvest)&&!mayFire(farm,farm.site)){cancelArcheryView();return notify("Wildlife refuge · Observation and recovery only");}
    if(channel&&!channel.ashore)return notify("Wait for dry ground");
    if(h.crossing)return notify(h.clearLane?"Hold · Doe crossing":"Hold · Oryx crossing");
    if(h.regional&&!h.confirmed)return notify(h.trial&&!h.scouted?h.entry.cue:"Confirm with binoculars first");
    if(hide&&!h.clear)return notify("Wait for the broadside signal");
    if(h.ghost && !h.identified)return notify("Identify the white buck with binoculars");
    if(h.ghost && h.collected)return;
    if (!ammo) {
      load();
      return;
    }
    const pattern=shells[h.shell??"slug"].pattern;
    let checked,tickets;
    if(annual){
      const actors=herd.filter(a=>a.mode!=="down"&&visible(a));
      for(const a of actors)a.root.updateMatrixWorld(true);
      ray.setFromCamera(zero,camera);
      const previousFar=ray.far;
      try{if(archery)ray.far=gameFlightRange;checked=traceActors(actors,pattern);}
      finally{ray.far=previousFar;}
      const result=preflightTags(account,checked.keys());
      if(result.error){archery?.cancel();return notify(result.error);}
      tickets=result.tickets;
    }
    if(archery&&!((drawStyle(bow.style)?archery.release():archery.press())))return;
    if(archery){crossbowAim=false;delete el.dataset.archerySight;optics();}
    ammo--;
    if(farm)disturb(wildlife,model?.pressure[gun.silent]??(gun.silent?12:58));
    else if(animate.habitat){
      disturbVisitor(wildlife,h.c,gun.silent?9:29,herd.filter(a=>a.record&&a.mode!=="down").map(a=>a.record));
      save();
    }
    cool = cycleTime;
    sound(archery?"archery":gun.silent ? "quiet" : "fire",1,1,bow?.style??model?.report);
    if(mounted && zoom && !reduced){
      const target=el.querySelector(".lens");
      target?.animate?.([{filter:gun.silent?"brightness(1.06)":"brightness(1.42)",transform:"translateY(1.2%)"},
        {filter:"brightness(1)",transform:"none"}],{duration:165});
    }
    ray.setFromCamera(zero, camera);
    if(boltActionScopeExit(equipped))lowerScope();
    if(hide){
      const hit=hide.contact(ray);
      if(!hit)return end("Missed · The animal bolted");
      if(h.plate.asset&&!hit.record)return end("Glancing hit · The trail went quiet");
      kills.push({distance:hit.distance,zones:[hit.record?.zone??"Body"],...hit.record});
      if(hit.record&&!reduced){
        hide.down();
        finish=1.12;
        return;
      }
      return end("");
    }
    // Deer waiting for a rig can hear the shot but cannot be hit unseen.
    for(const record of arrivals){
      const q=position(record.trip,wildlife.seconds);
      if(q.here && record.trip.site===farm.site)alarmVisitor(record,Math.hypot(q.x,q.z),record.injury?condition(record.injury,wildlife.seconds,78).limp:0);
    }
    const activeActors=[];
    for (let a of herd) {
      if (a.mode === "down"||!visible(a)) continue;
      a.root.updateMatrixWorld(true);
      if(a.stalk){delete a.stalk;a.quietUntil=t+13}
      if(!farm)alarm(a,gun.silent || (model?.report==="rimfire" && a.root.position.length()>16));
      else alarmVisitor(a.record,a.root.position.length(),a.limp);
      activeActors.push(a);
    }
    if(archery){launchProjectile();return;}
    const groups=checked??traceActors(activeActors,pattern);
    if(!groups.size)return notify("Miss");
    for(const a of groups.keys()){
      if(!a.target)return end(h.ghost?"The doe was protected":"Protected wildlife hit");
    }
    for(const [a,hits] of groups){
      const contacts=hits.filter(({nearest})=>!nearest.object.userData.part&&!a.hornAt?.(nearest.face))
        .map(({nearest,direction})=>contact(a,nearest,direction));
      if(!contacts.length){notify("Trophy contact");continue}
      if(tickets)a.ticket=tickets.get(a);
      applyShot(a,contacts,pattern.length);
      delete a.ticket;
      if(ended)return;
    }
  }
  function contact(a,nearest,direction){
    let part=nearest.object;
    let point,path;
    if(nearest.object.isSkinnedMesh)({part,point,path}=skinHit(a,nearest,direction));
    else{
      point=part.worldToLocal(nearest.point.clone());
      path=part.userData.zone==="Torso"?
      traceTorso(point,part.worldToLocal(nearest.point.clone().add(direction)).sub(point)):
      {zone:classify(nearest,a.spec)};
    }
    const z=path.zone;
    const dir=direction.clone().transformDirection(a.root.matrixWorld.clone().invert());
    const impact={...path,path:[],point:point.toArray(),direction:dir.toArray(),
      contact:a.root.worldToLocal(nearest.point.clone()).toArray()};
    // Child path and local position follow animated joints in both views.
    for(let o=part;o!==a.root;o=o.parent)impact.path.unshift(o.parent.children.indexOf(o));
    if(sharedShotRig(a.bodyVersion)&&a.shotFrame&&!h.ghost){
      const inside=path.inside?a.root.worldToLocal(part.localToWorld(new T.Vector3(...path.inside))):null;
      const pose=captureShotPose(a,nearest.distance,inside);
      if(pose)impact.shotPose=pose;
    }
    if(h.shell)impact.shell=h.shell;
    return {zone:z,impact,part,point,distance:nearest.distance};
  }
  function applyShot(a,contacts,pellets){
    const {severity,bleed}=shellEffect(contacts,pellets);
    const {zone:z,impact,distance}=contacts.at(-1);
    for(const hit of contacts){
      a.impacts.push(hit.impact);
      a.zones.push(hit.zone);
      markContact(hit.part,hit.point);
    }
    a.hurt=.42;
    if(a.bone){
      a.hitSide=Math.sign(impact.direction[2])||1;
      a.reaction=z==="Body"?.52:z==="Abdomen"?.8:1;
    }
    const damage=gun.power*severity;
    // One aggregate damage amount per actual trigger event, never per pellet.
    if(impact.shotPose)impact.shotPose.damage=Math.round(damage*100)/100;
    a.hp-=damage;
    a.lastDistance=distance;
    a.bleed=Math.min(16,a.bleed+bleed);
    a.limp=Math.min(.58,a.limp+severity*.23);
    if(animate.habitat&&!farm&&a.hp>0)a.woundMotion={at:t,style:woundStyle(a.genes.seed,z)};
    if(farm && a.hp>0){
      a.struckAt=t;
      a.reflex=z==="Abdomen"?2:(parseInt(a.genes.seed.slice(-2),16)+a.impacts.length)%3;
      const pace=[2.55,5.7,4.25][a.reflex];
      flush(a.record,wildlife.seconds,Math.max(1.25,pace*(1-a.limp*.75)));
    }
    if(a.record){
      a.record.health=Math.max(.22,a.record.health-severity*.29);
      if(a.hp>0){
        if(recovery)syncWound(a,true);
        else if(farm)recordInjury(a,wildlife.seconds,account.gun);
        save();
      }else if(recovery)syncWound(a,true);
    }else if(namedActor(a)&&!syncDedicatedAttempt(a,true))return end("Named trophy save unavailable");
    notify((pellets>1?contacts.length+"/"+pellets+" · ":"")+(z==="Horns"?"Head":z)+" · "+ratings[z]+"% / "+
      (a.hp<=0?"Down":a.bleed>4?"Severe hit":"Wounded"));
    if(a.hp<=0)down(a,distance);
  }
  function down(a,distance){
    a.mode="down";
    if(recovery){
      if(a.record){syncWound(a);save();}
      else if(namedActor(a)&&!syncDedicatedAttempt(a))return end("Named trophy save unavailable");
      if(!recovery.mark(a,{distance,hour:a.record?.regionalWound?.hour??visitorSky?.hour,weather:a.record?.regionalWound?.weather??visitorSky?.weather,
        ageMonths:a.record?.regionalWound?.ageMonths??(a.record&&Number.isSafeInteger(a.record.born)?calendar(wildlife).tick-a.record.born:undefined),shell:a.record?.regionalWound?.shell??(namedActor(a)?account.requiredTrophyAttempt?.shell:undefined)??h.shell}))
        return end("Recovery unavailable");
      a.expires=Infinity;notify("Animal down · Locate with binoculars");return;
    }
    settleDown(a,distance);
  }
  function settleDown(a,distance,recoveryFacts=null){
    if(trophy){
      const recovered=trophyField.recoverTrophy(a,{distance,shell:recoveryFacts?.shell??h.shell});
      recovery.resolve(a,recovered===true);
      if(!recovered){notify("Trophy recovery proof unavailable");return;}
      finish=3;notify("Trophy recovered");return;
    }
    if(h.free){
      a.expires=t+14;
      const report=legacyHarvest?harvestLegacyVerified(account,h,a,distance,save):recovery?harvestExpansionVerified(account,h,a,distance,save):harvest(account,h,a,distance);
      if(!report){
        if(recovery){recovery.resolve(a,false);a.expires=Infinity;notify("Harvest could not be saved · Retry recovery");}
        return;
      }
      if(recovery){
        recovery.resolve(a,true);
        if(legacyHarvest){
          if(!legacyHarvest.harvest(a,report,{distanceM:distance}))return end("Harvest proof unavailable");
          const status=legacyHarvest.progress();
          if(status?.failed)return end("Contract requirements not met");
          if(status?.complete)finish=3;
        }
        if(huntField){
          const facts={speciesId:species.indexOf(a.spec),distanceM:distance,ageMonths:recoveryFacts?.ageMonths,
            weather:recoveryFacts?.weather,hour:recoveryFacts?.hour};
          if(!huntField.harvest(a,report,facts))return end("Harvest proof unavailable");
          const status=huntField.progress();
          if(status?.failed)return end("Contract requirements not met");
          if(status?.complete)finish=3;
        }
      }else save(report);
      sound("win");
      const record=!h.ghost && account.harvests.every(r=>r.legend||r.expansionTrophy||r===report||r.id!==report.id||r.genes.score<report.genes.score)
        &&s.reports.every(r=>hunts[r.n].animal!==a.spec || !(r.genes?.score>=report.genes.score));
      const receipt=$("receipt");
      receipt.innerHTML=`<small>${h.ghost?"★ White Ghost":(record?"★ Personal best · ":"")+trophyRarity({g:a.genes,spec:a.spec,mode:"Free Hunt"})} · ${a.spec.name}</small>
        ${report.stewardship?"Herd +"+report.stewardship+" included · ":""}${a.genes.score}${a.genes.farmRack?" in":" pts"} · +${report.reward} CR · +${report.xp} XP <b>Review ›</b>`;
      receipt.hidden=false;
      receipt.classList.remove("fresh-receipt");void receipt.offsetWidth;receipt.classList.add("fresh-receipt");
      $("review").hidden=false;
      receipt.onclick=$("review").onclick=()=>{
        const wasPaused=paused;
        pause(true);
        const view=review(report,record);
        const resume=()=>{
          if(h.ghost)return end("");
          if(!wasPaused&&!document.hidden)pause(false);
        };
        if(view)view.dialog.addEventListener("close",resume,{once:true});
        else resume();
      };
      const total=series(s,species).earned;
      if(h.ghost){
        h.collected=true;
        left=Infinity;
        notify("White Ghost · Frost Birch unlocked");
      }else if(total>earned)notify("Contract complete · +"+(total-earned)+" TC");
      else notify(record?"★ New "+a.spec.name+" best":"Harvest saved");
      earned=total;
      message=4;
      return;
    }
    if(a.genes.score<h.minimum)return end("Below minimum trophy score");
    kills.push({bodyVersion:a.bodyVersion,zones:a.zones,genes:a.genes,distance:Math.round(distance),impacts:a.impacts,date:Date.now()});
    if(kills.length===h.count)finish=1.42;
  }
  function reloadSeconds(){
    const base=h.regional||h.ghost?(account.stock.belt?1.136:1.42):reloadTime(account,save);
    return base*(model?.reload??(equipped===repeater?1.42:1))*partProfile.recovery;
  }
  function lowerScope(){
    zoom=false;
    el.classList.remove("scoped");
    optics();
  }
  function load() {
    if(surveyField||legacySurvey)return;
    if(archery){
      if(fireBlocked()||!archery.reload())return;
      crossbowAim=false;delete el.dataset.archerySight;optics();
      if(archery.snapshot().phase==="reloading")reload=reloadDuration=archeryStyles[bow.style].reload*partProfile.recovery;
      return;
    }
    if (!paused && !reload && ammo < gun.mag && !finish && !ended && !travelling) {
      reload = reloadDuration = reloadSeconds();
      lowerScope();
      sound("reload");
    }
  }
  function recoveryTarget(){
    if(!recovery||!glass||paused||ended||finish)return null;
    ray.setFromCamera(zero,camera);
    let nearest=Infinity,target=null;
    for(const a of herd){
      if(!visible(a)||!nearSightLine(a))continue;
      a.root.updateMatrixWorld(true);
      const hit=ray.intersectObject(a.root,true).find(hit=>hit.object.visible&&hit.object.userData.zone);
      if(hit&&hit.distance<nearest){nearest=hit.distance;target=a;}
    }
    return target&&recovery.ready(target)&&!animate.blocked(ray,nearest)?target:null;
  }
  const recoverButton=$("recoverAnimal");
  if(recoverButton)recoverButton.onpointerdown=e=>{
    e.preventDefault();const target=recoveryTarget(),facts=target&&recovery.claim(target,true);
    if(!facts)return;recoverButton.hidden=true;settleDown(target,facts.distance,facts);
  };
  function binoculars() {
    if (paused || finish) return;
    glass = !glass;
    legacySurvey?.reset();legacyClue?.reset();physicalClue?.reset();
    cancelArcheryView();
    channel?.identify(null);
    if(farm)message=0;
    if(!glass){$("collect").hidden=true;if(recoverButton)recoverButton.hidden=true;}
    nextScan = 0;
    el.classList.toggle("glassing",glass);
    el.classList.toggle("scoped",!glass && zoom);
    optics();
    reader.clear();
  }
  function inSight() {
    ray.setFromCamera(zero,camera);
    let nearest = Infinity, target;
    for (const a of herd) {
      if (a.mode === "down"||!visible(a)||!nearSightLine(a)) continue;
      a.root.updateMatrixWorld(true);
      const hit = ray.intersectObject(a.root,true).find(h=>h.object.visible&&h.object.userData.zone);
      if (hit && (!channel||channel.accepts(a,hit)) && hit.distance < nearest) {
        target = a;
        nearest = hit.distance;
      }
    }
    if(target&&animate.blocked(ray,nearest))target=null;
    return {target,nearest};
  }
  function scan() {
    if(hide||h.found)return;
    if(glass)sheds?.scan(camera,glass);
    if(recoverButton)recoverButton.hidden=!recoveryTarget();
    const {target,nearest}=inSight();
    if(ranging){
      const pro=ranging.tier===2;
      if(target){
        $("rangeRead").textContent=(nearest/.9144).toFixed(pro?1:0)+" yd";
        lastRange=t;
      }else if(!pro || t-lastRange>1.2)$("rangeRead").textContent="— yd";
      $("rangeRead").classList.toggle("held",!target);
    }
    if(!glass)return;
    const residentAge=target?.record&&wildlife&&Number.isSafeInteger(target.record.born)?calendar(wildlife).tick-target.record.born:undefined;
    const description=target&&inspect(target.spec,target.genes,h.free ? fieldValue(target.spec,target.genes) : h.pay,account.stock.optics,residentAge);
    if(legacySurvey&&!finish){
      const facts={weather:visitorSky?.weather,hour:visitorSky?.hour,now:t,clear:true};
      if(target)legacySurvey.sighting(target,{...facts,distanceM:nearest});else legacySurvey.reset();
      const mark=legacySurvey.requirements.some(r=>r.kind==="track")?trail.readEvidence(camera,t):null;
      if(mark)legacySurvey.track(mark,facts);
      const proof=legacyClue?.scan(camera,t,{glass});if(proof)legacySurvey.evidence(proof);
      if(legacySurvey.progress()?.complete){notify("Survey objective complete");finish=1.42;return;}
    }
    if(surveyField&&!finish){
      const facts={weather:visitorSky?.weather,hour:visitorSky?.hour};
      const physical=physicalClue?.scan(camera,t,{glass});if(physical)surveyField.physicalEvidence(physical);
      const clue=expansionEvidence?.scan(camera);
      if(clue&&surveyField.evidence(clue))expansionEvidence.acknowledge(clue.id);
      const mark=surveyField.requirements.some(r=>r.kind==="track")?trail.readEvidence(camera,t):null;
      if(mark)surveyField.track(mark,facts);
      if(target)surveyField.sighting(target,{...facts,distanceM:nearest,ageMonths:residentAge});
      if(surveyField.progress()?.complete){notify("Survey objective complete");finish=1.42;return;}
      if(mark&&!target){$("inspection").textContent=mark.species+" · Fresh tracks";return;}
    }
    if(channel&&!channel.identify(target)){
      $("inspection").textContent=h.survey?(target?.target?"Hold steady":"Follow the wake"):
        channel.ashore?"Find him on the bank":"Wait for dry ground";
      return;
    }
    if(creek&&!finish){
      const count=creek.watch(ray,nearest);
      $("inspection").textContent=count?"Silver coat · Hold steady":"Check the far bank";
      if(count<4)return;
    }
    if(sign?.locate&&!sign.acquired){
      if(sign.locate(ray,animate.blocked)){
        say(sign.found??"It’s open. No blood. Look up and left, by the waterhole.");
        notify(sign.notice??(sign.label?"Shed found":"Collar found"));
        $("inspection").textContent=sign.label??"Streak · Find the pale cheetah";
      }else $("inspection").textContent=sign.clue??"Find the amber light · Low near the center";
      return;
    }
    if(sign){
      if(!target?.target && sign.acquired){
        observedAt=undefined;
        $("inspection").textContent=sign.label??"Collar found · Glass the pale cheetah";
        return;
      }
      if(!target?.target)observedAt=undefined;
      else{
        observedAt??=t;
        if(t-observedAt<.55){
          $("inspection").textContent="Hold steady · "+h.entry.animal;
          return;
        }
      }
    }
    if(h.echo&&!h.echoLocated){
      if(target && !target.target){
        h.echoLocated=true;
        sound("call",.55,1.12,"elk");
        say("That’s the higher answer. Now glass the dark bull on the other side.");
      }
      $("inspection").textContent=h.echoLocated?"Answering bull noted · Find Last Echo":
        "Glass the answering bull on the left";
      return;
    }
    if(h.trial&&!finish){
      const e=h.entry;
      if(h.crossing){$("inspection").textContent="Protected crossing · Hold";return}
      if(!target){$("inspection").textContent=h.scouted?"Find the gazelle to the right.":e.cue;return}
      if(!target.target){
        $("inspection").textContent=target.spec.name+" · Protected";
        if(e.ready&&!h.scouted){
          h.scouted=true;
          target.dir=-1;
          target.mode="flee";
          say(e.ready);
        }
        return;
      }
      if(e.ready&&!h.scouted){$("inspection").textContent=e.cue;return}
      if(e.crossing&&!h.confirmed){
        h.crossing=true;
        herd.find(a=>!a.target).mode="walk";
        say(e.crossing);
        return;
      }
      if(!h.confirmed){
        h.confirmed=true;
        say(e.clear);
        if(e.ready)target.timer=9;
        else{
          for(const guest of herd)if(!guest.target)guest.mode="flee";
          target.mode="alert";
          target.chargeAt=t+2.6;
        }
      }
    }
    if(h.regional && (creek||target?.target) && !finish){
      if(h.survey){
        if(farm){
          if(!creek)observe(wildlife,target.record,description);
          survey(account,farm.site);
        }
        // Lock in the lead before showing it. A reload reopens the clue
        // instead of replaying the interruption or charging another trip.
        if(!evidence(account,h.c,h.slot,h.entry.site))return;
        h.found=true;
        $("inspection").textContent="";
        save();
        finish=h.sighting?3.6:channel||creek?2.8:1.6;
        if(channel){
          say("He’s gone under. Nobody gets on that ferry.");
          for(const other of herd)if(!other.target)other.mode="flee";
        }else if(creek)say("There she goes! See the white tip?");
        else if(farm)say(["There! Across the ditch.","Look east. Something’s on their trail.","I see the tracks too.","There’s a notch in that ear.","Watch the wire. He’s headed for the corn."][h.slot]);
        else if(h.sighting){
          if(!reduced&&h.entry.sign!=="clay")target.scentAt=t;
          if(!reduced&&(h.c===6&&(h.entry.sign||h.entry.clearLane))){
            target.listenAt=t;
            target.boltAt=t+1.1;
          }
          if(h.echo&&!reduced){
            const answering=herd.find(a=>!a.target);
            answering.boltAt=t+.65;
          }
          if(h.band&&!reduced){
            // The sentinel catches a sound. The grazers lift their heads in
            // sequence and break away before the survey fades out.
            for(const member of herd){
              member.listenAt=t+(member.target ? 0 : member.dir<0 ? .52 : .86);
              member.boltAt=member.listenAt+(member.target ? 1.34 : 1.02);
            }
          }
          say(h.sighting);
        }else if(h.entry.bound&&!reduced){
          target.boundAt=t;
          say("There! Watch him clear the low ground.");
        }else say("Got a good look. Come on back.");
        const ridge=h.entry.film==="ridge"&&h.plate?.asset;
        if(!reduced&&(ridge||h.entry.film==="crossing"&&!finalReport(account))){
          for(const a of herd)a.root.visible=a.shadow.visible=false;
          const args=[scene,camera,animate.height,el,()=>end("")];
          film=ridge?ridgeFilm(h,target,...args):crossingFilm(h,...args);
        }
        notify("Sighting recorded");
        if(h.entry.sign!=="bell"&&(!ridge||reduced))sound("call",.65,1,farm?["gobbler","coyote","fox","pig","deer"][h.slot]:target.spec.name==="Elk"?"elk":target.spec.type);
        return;
      }
      if(h.clearLane&&!h.confirmed){
        if(!h.crossing){
          h.crossing=true;
          herd.find(a=>!a.target).mode="walk";
          say("Hold up. She’s taking the lower cut.");
        }
        $("inspection").textContent="Protected doe crossing · Hold";
        return;
      }
      if(!h.confirmed)notify("Identity confirmed");
      h.confirmed=true;
      if(h.framing){
        const g=target.genes;
        $("inspection").textContent=(h.trial?h.entry.animal:h.entry.name)+" · "+g.sex+" · "+g.age+" yr · Confirmed";
        return;
      }
    }
    if(target && h.ghost){
      if(target.target && !h.identified){
        h.identified=true;
        notify("White Ghost confirmed");
      }
      $("inspection").textContent=target.target?`White Ghost · Albino · ${target.genes.metrics.points} points · Confirmed`:"Doe · Protected";
      return;
    }
    let behavior="";
    if(target?.record){
      const role=cats&&pursuitRole(herd,target,t,animate.obstacles);
      if(role==="hunter")behavior=target.stalk.rush?"Chasing":"Stalking";
      if(role==="quarry")behavior=target.mode==="trot"?"Escaping":"Being stalked";
      const noted=role&&notePursuit(account,role,species.indexOf(target.spec),target.record.seed);
      const logged=observe(wildlife,target.record,behavior?behavior+" · "+description:description);
      const marked=farm && survey(account,farm.site);
      if(marked||noted){
        const total=series(s,species).earned;
        const message=marked?locations[farm.site]+" surveyed":
          "Both sides · "+(total>earned?"Complete":role==="hunter"?"Cat logged":"Quarry logged");
        notify(message+(total>earned?" · +"+(total-earned)+" TC":""));
        earned=total;
      }
      if(marked||noted||logged)save();
    }
    if(target?.genes.version===2&&!h.ghost&&!h.regional&&!h.trial){
      const deer=farm && h.free && target.record;
      const tick=deer && calendar(wildlife).tick;
      const order=deer && stewardship(deer,tick);
      const dir=ray.ray.direction,yaw=target.root.rotation.y;
      reader.read(target,t,{special:!!(h.boss||h.ghost||h.trial||h.regional),power:binocularPower,advanced:!!account.stock.optics,ageMonths:residentAge,
        sky:farm?conditions(wildlife):fieldSession?visitorSky:undefined,distanceM:nearest,rangefinder:!!ranging,
        broadside:Math.abs(dir.z*Math.cos(yaw)+dir.x*Math.sin(yaw)),
        behavior,watched:!!farm?.watch&&farm.watch===target.record?.seed,
        ticket:annual?()=>inspectionTicket(account,deer):undefined,
        onStudy:deer?estimate=>{if(study(deer,tick,estimate))save()}:undefined,
        status:order?.accepted?"Order +"+order.bonus+" CR":!target.target?"Protected":target.record?.regionalWound?"Wounded · Recovery":h.survey?"Survey only":h.free?"":target.genes.score<h.minimum?"Below minimum":"Eligible"});
      return;
    }
    if(!target && reader.lost(t))return;
    if($("inspection").classList.contains("fieldProfile"))reader.clear();
    $("inspection").textContent = target ?
      (behavior?behavior+" · ":"")+(farm?.watch && farm.watch===target.record?.seed?"★ Watched · ":"")+
      (target.record?.injury||target.record?.regionalWound?"Wounded · ":farm && target.mode==="bedded"?"Bedded · ":"")+(target.record?target.genes.seed.slice(0,8)+" · ":"")+description+
      (!target.target ? " · Protected" : h.survey ? " · Survey only" : target.genes.score < h.minimum ? " · Below minimum" : " · Eligible")
      : ((farm||fieldSession) && trail.read(camera,t,!!fieldSession)) || "Center an animal to inspect";
  }
  function scope() {
    if(surveyField||legacySurvey)return;
    if(bow){
      if(bow.style!=="crossbow"||glass||paused||ended||finish||travelling||projectile||archery.snapshot().phase!=="ready")return;
      crossbowAim=!crossbowAim;optics();return;
    }
    if (glass || paused || ended || finish || travelling || scopeBlocked(equipped,{reload,cool})) return;
    zoom = !zoom;
    el.classList.toggle("scoped", zoom);
    optics();
  }
  function pause(value) {
    legacySurvey?.reset();legacyClue?.reset();physicalClue?.reset();
    if(mapping)return;
    paused = value;
    cancelArcheryView();
    releaseBreath();
    keys = {};shiftInput=0;
    reset();
    drag = null;
    $("pausePanel").hidden = !paused;
  }
  function reset() {
    joy = [0, 0];
    $("stick").firstElementChild.style.transform = "";
  }
  for (let [id, fn] of Object.entries({
    fire,
    binoculars,
    scope,
    reload: load,
    pause: () => pause(true),
    resume: () => pause(false),
  })) {
    $(id).onpointerdown = (e) => {
      e.preventDefault();
      if(id==="fire"&&archery){$(id).setPointerCapture(e.pointerId);fire("press");}
      else fn();
    };
  }
  if(archery){
    const trigger=$("fire");
    trigger.setAttribute("aria-label",drawStyle(bow.style)?"Hold to draw; release to shoot":"Shoot crossbow");
    trigger.onpointerup=e=>{e.preventDefault();fire("release");};
    trigger.onpointercancel=trigger.onlostpointercapture=()=>archery.cancel();
    $("scope").hidden=bow.style!=="crossbow";
    if(bow.style==="crossbow")$("scope").setAttribute("aria-label","Toggle crossbow sight");
  }
  // Wait for touch release before restoring the map beneath the dialog.
  $("quit").onclick=()=>end("Hunt abandoned");
  let stick = $("stick");
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    stick.onpointermove(e);
  };
  stick.onpointermove = (e) => {
    if (!stick.hasPointerCapture(e.pointerId)) return;
    let b = stick.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2,
      d = Math.max(1, Math.hypot(x, y) / (b.width * 0.39));
    x /= d;
    y /= d;
    stick.firstElementChild.style.transform =
      "translate(" + x + "px," + y + "px)";
    let f = Math.hypot(x, y) / (b.width * 0.39) ** 2;
    joy = [x * f, y * f];
  };
  stick.onlostpointercapture = reset;
  let canvas = renderer.domElement;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (!drag || paused) return;
    let f = (s.sensitivity * camera.fov * 0.01745) / el.clientHeight * (glass?1:partProfile.pan);
    yaw -= (e.clientX - drag[0]) * f;
    pitch -= (e.clientY - drag[1]) * f;
    drag = [e.clientX, e.clientY];
  };
  canvas.onlostpointercapture = () => (drag = null);
  window.onkeydown = (e) => {
    if(film){
      if(e.code==="Escape"||e.code==="Enter")end("");
      return;
    }
    if(document.querySelector("dialog[open]"))return;
    if(e.code==="KeyH"){e.preventDefault();if(!e.repeat)breath.press(breathEligible());breathHud();return;}
    if(e.target===$("scopeSlider")&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space"].includes(e.code))return;
    keys[e.code] = 1;
    if(mapping){
      if(e.code==="Escape"||e.code==="KeyM")$("farmMap").querySelector(".backFarm").click();
      return;
    }
    if(farm&&e.code==="KeyM"&&!e.repeat)return openMap();
    if (!e.repeat)
      ({ Space: fire, KeyB: binoculars, KeyR: load, KeyZ: scope, Escape: () => pause(!paused) })[
        e.code
      ]?.();
  };
  window.onkeyup = (e) => {if(e.code==="KeyH")releaseBreath();if(e.code==="Space"&&archery)fire("release");delete keys[e.code];};
  document.onvisibilitychange = () => {
    if (document.hidden && !film) pause(true);
  };
  function chooseActivity(a){
    const p=a.root.position,record=a.record;
    const rut=a.genes.stage==="Hard"&&a.genes.month>=8;
    const near=herd.find(b=>b!==a&&b.mode!=="down"&&b.spec===a.spec&&b.root.position.distanceTo(p)<4);
    const parent=herd.find(b=>record?.parents[0]===b.genes.seed&&b.mode!=="down");
    const home=parent?.root.position.x??record?.home??0;
    a.dir=Math.abs(p.x-home)>3?Math.sign(home-p.x):Math.random()<.5?1:-1;
    a.timer=(2+Math.random()*4)*(.83+a.temper*.37);
    a.mode=actions[Math.floor(Math.random()*actions.length)];
    if(animate.water(p.x,p.z))a.mode="drink";
    else if(a.mode==="drink")a.mode="graze";
    if(h.i%3===2&&a.mode==="rest")a.mode="walk";
    const predator=b=>["cat","mane","croc"].includes(b.spec.type);
    if(predator(a)&&a.mode==="graze")a.mode="watch";
    if(h.free){
      const rival=herd.find(b=>b!==a&&b.mode!=="down"&&predator(b)&&!b.stalk&&b.root.position.distanceTo(p)<6&&openLane(a,b,animate.obstacles));
      if(!predator(a)&&rival&&a.spec.size<1.4){
        a.dir=p.x>rival.root.position.x?1:-1;
        a.mode="trot";a.timer=2.8;
      }else if(parent&&a.genes.maturity<.5&&Math.abs(home-p.x)>2)a.mode="walk";
      else if(rut&&a.genes.length&&a.genes.maturity>.73){
        const tree=animate.obstacles.find(o=>o.tree&&Math.hypot(p.x-o.x,p.z-o.z)<2.4*a.root.scale.x);
        if(near?.genes.stage==="Hard"&&near.genes.length&&near.genes.maturity>.73&&
          !["charge","flee","alert"].includes(near.mode)){
          for(const [actor,other] of [[a,near],[near,a]]){
            actor.mode="spar";
            actor.timer=3.6;
            actor.partner=other;
          }
        }else if(tree){
          a.mode="rub";a.timer=3.8;a.tree=tree;
        }
      }else if(near&&near.record?.herd===record?.herd&&near.mode==="walk"&&a.temper>.6){
        a.dir=near.dir;a.mode="walk";
      }
    }
    // Preserve scripted, defensive, predator and rut behavior. Ordinary
    // visitors choose destinations using needs and visible terrain.
    if(animate.habitat&&!a.stalk&&!["spar","rub","trot","charge","flee","alert"].includes(a.mode)){
      const state=a.routine??={step:0,lastMeal:t-24,lastDrink:t-19,lastRest:t-30};
      const date=calendar(wildlife),friend=socialLeader(a,herd,date.tick,date.month);
      const choice=visitorDecision({seed:a.genes.seed,step:state.step++,at:t,temper:a.temper,type:a.spec.type,
        lastMeal:state.lastMeal,lastDrink:state.lastDrink,lastRest:state.lastRest,position:p,water:animate.water,obstacles:animate.obstacles,group:friend,habitat:animate.habitat,sky:visitorSky,walkSpeed:a.spec.speed*.113*(a.hurt>0?.32:1)*(1-(a.limp??0))});
      a.mode=choice.mode;a.timer=choice.duration;a.roamGoal=choice.goal;a.roamPurpose=choice.purpose;
      delete a.grazeCycle;delete a.grazeScan;delete a.detour;
      a.initialExpiry??=a.expires;
      a.expires=visitorActivityExpiry(a.expires,a.initialExpiry,t,choice);
      if(choice.mode==="walk"&&choice.goal)a.dir=choice.goal.x>=p.x?1:-1;
    }else{delete a.roamGoal;delete a.roamPurpose;}
    if(Math.random()<.1){
      if(h.free&&!h.ghost){
        const cue=wildlifeAudio(p,"call");
        if(cue.volume>.001)sound("call",cue.volume,a.spec.size,a.spec.name==="Elk"?"elk":a.spec.type,cue.pan);
      }else sound("call",Math.min(.6,6/p.length()),a.spec.size,a.spec.type,fieldPan(p.x,p.z,yaw));
    }
  }
  function move(a, dt) {
    if(channel&&a.target&&!channel.ashore){
      channel.move(dt);
      if(channel.ashore)say("That scar behind the eye. Check it through the glass.");
      return;
    }
    const p=a.root.position;
    a.hurt=Math.max(0,a.hurt-dt);
    if(a.mode!=="spar")a.partner=null;
    if(a.mode==="down"){
      if(a.settled)return;
      if(a.collapse)a.collapse(a,dt,animate.height);
      else if(a.bone){
        a.ragdollEnabled=!!(farm&&h.free&&a.spec.name==="Whitetail");
        if(a.ragdollEnabled&&!a.ragdollObstacles)a.ragdollObstacles=animate.ragdollObstacles?.(a.record.trip.site)??[];
        return fall(a,dt,animate.height);
      }
      else collapse(a,dt,animate.height);
    }else{
      if(farm && a.record.injury){
        const injury=a.record.injury;
        Object.assign(a,condition(injury,wildlife.seconds,78));
        if(a.hp<=0 || (injury.pendingTag && wildlife.seconds-injury.at>=a.record.trip.fade)){
          // Travel may have completed between the final pose and recovery.
          // Use the original plot's coordinates even after a camera switch.
          if(a.record.trip.fade!==undefined)farmPose(a,wildlife,dt,trail,t,animate.height);
          return down(a,a.lastDistance);
        }
        if(wildlife.seconds-injury.at>=recoverySeconds){
          delete a.record.injury;
          a.impacts=[];a.zones=[];
          a.needsRig=true;
        }
      }else if(a.bleed>0){
        a.hp-=a.bleed*dt;
        a.bleed=Math.max(0,a.bleed-dt*1.2);
        if(a.hp<=0)return down(a,a.lastDistance);
      }
      if(farm){
        if(creek&&!h.found&&a.record.trip.water&&!fleeing(a.record.trip)&&Math.abs(p.x)<3){
          if(a.heardFox===undefined){
            a.heardFox=t;
            alertDeer(a.record.trip,wildlife.seconds,2);
          }else if(t-a.heardFox>1.3){
            flush(a.record,wildlife.seconds,1.8);
            say("Glass the gap behind that deer. White-tipped tail.");
          }
        }
        a.elapsed+=dt;
        // Keep the wildlife clock and bleed live. Skip intermediate pose
        // solves only for distant healthy deer outside magnified views.
        const peripheral=Math.abs(Math.atan2(-p.x,-p.z)-yaw)>camera.fov*camera.aspect*.011;
        if((peripheral || !zoom && !glass) && !a.record.injury && a.root.visible &&
          a.record.trip.site===farm.site && a.record.trip.until===undefined &&
          (peripheral || p.z< -65) && a.elapsed<(peripheral?.14:p.z< -180?.1:.066))return;
        farmPose(a,wildlife,a.elapsed,trail,t,animate.height);
        a.elapsed=0;
        return;
      }
      if(a.chargeAt!==undefined&&t>=a.chargeAt){
        delete a.chargeAt;
        a.mode="charge";
        say("He’s coming straight at us!");
      }
      if(a.listenAt!==undefined&&t>=a.listenAt){
        a.mode="alert";
        delete a.listenAt;
      }
      if(a.boltAt!==undefined&&t>=a.boltAt){
        a.mode="flee";
        delete a.boltAt;
      }
      if(a.boundAt!==undefined&&t-a.boundAt>.24)a.mode="flee";
      if(animate.habitat&&(a.departing||a.mode==="flee")&&a.mode!=="charge"){
        a.departing=true;
        if(!a.exitGoal)a.exitGoal=visitorExit(animate.habitat,p,visitorHidden);
        if(a.mode!=="flee")a.mode="walk";
      }
      const fast=["charge","flee"].includes(a.mode);
      if((a.timer-=dt)<0&&!fast&&!a.departing){
        if(a.routine){
          if(a.mode==="graze")a.routine.lastMeal=t;
          if(a.mode==="drink"&&animate.water(p.x,p.z))a.routine.lastDrink=t;
          if(a.mode==="rest")a.routine.lastRest=t;
        }
        chooseActivity(a);
      }
      // A family or bachelor group is moving, not a static waypoint.
      // Refresh only a purposeful social journey at a bounded cadence.
      if(animate.habitat&&!a.departing&&!fast&&a.mode==="walk"&&!a.stalk&&
        ["family","group"].includes(a.roamPurpose)&&t>=(a.nextSocialCheck??0)){
        a.nextSocialCheck=t+1;
        const date=calendar(wildlife),friend=socialLeader(a,herd,date.tick,date.month);
        if(!friend){a.timer=0;delete a.roamGoal;delete a.roamPurpose;}
        else{
          const clear=(x,z)=>!animate.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.8);
          const goal=visitorSocialGoal(p,friend,animate.habitat,clear,animate.water);
          if(goal){
            if(!a.roamGoal||Math.hypot(a.roamGoal.x-goal.x,a.roamGoal.z-goal.z)>1)a.roamGoal=goal;
          }else if(Math.hypot(p.x-friend.x,p.z-friend.z)<=2.5){
            a.timer=0;delete a.roamGoal;delete a.roamPurpose;a.mode="watch";
          }
        }
      }
      if(!a.departing&&!fast&&a.mode==="walk"&&!a.stalk&&a.roamGoal&&visitorArrival(p,a.roamGoal,a.roamPurpose,animate.water,animate.obstacles)){
        a.timer=0;delete a.roamGoal;delete a.roamPurpose;a.mode="watch";
      }
      if(a.mode==="feed"&&a.feedPrey){
        const q=a.feedPrey.root.position;
        turn(a.root,Math.atan2(p.z-q.z,q.x-p.x),dt);
      }
      const grazing=animate.habitat&&a.routine&&a.mode==="graze"&&!a.departing&&!a.stalk&&!a.hurt&&!a.bleed;
      if(grazing){
        const pad=Math.min(.7,.22*a.root.scale.x);
        a.grazeCycle=visitorGrazeStep(a.grazeCycle,{seed:a.genes.seed,step:a.routine.step,at:t,position:p,heading:a.root.rotation.y,habitat:animate.habitat,water:animate.water,obstacles:[...(terrainIndex?terrainIndex.near(p.x,p.z,4):animate.obstacles),...visitorPeerObstacles(a,herd,4)],padding:pad});
        a.grazeScan=a.grazeCycle?.phase==="scan";
      }else{delete a.grazeCycle;delete a.grazeScan;}
      const walking=fast||a.mode==="walk"||a.mode==="trot";
      let speed=walking?a.spec.speed*(fast?.75:a.mode==="trot"?.32:.113)*(a.hurt>0?.32:1)*(1-a.limp):0;
      if(a.woundMotion){
        const elapsed=t-a.woundMotion.at;
        speed*=woundPace(a.woundMotion.style,elapsed);
        if(elapsed>=a.woundMotion.style.duration)delete a.woundMotion;
      }
      const dist=Math.hypot(p.x,p.z);
      if(a.mode==="charge"){
        speed*=turn(a.root,Math.atan2(p.z,-p.x),dt);
        if(dist>2.6*a.root.scale.x+.74){
          p.x-=speed*dt*p.x/dist;p.z-=speed*dt*p.z/dist;
        }else{
          speed=0;
          if((a.attack+=dt)>1.65&&!finish)return "Overrun by wildlife";
        }
      }else if(grazing){
        const goal=a.grazeCycle?.goal,gap=goal?Math.hypot(goal.x-p.x,goal.z-p.z):0;
        if(goal&&gap>.09&&dt>0){
          const pad=Math.min(.7,.22*a.root.scale.x);
          const local=terrainIndex?terrainIndex.near(p.x,p.z,4):animate.obstacles;
          const alignment=turn(a.root,Math.atan2(p.z-goal.z,goal.x-p.x),dt);
          // Feed at a fraction of normal species pace; never snap to a patch.
          speed=Math.min(a.spec.speed*.113*.38,gap/dt)*alignment;
          const next={x:p.x+Math.cos(a.root.rotation.y)*speed*dt,z:p.z-Math.sin(a.root.rotation.y)*speed*dt};
          const peers=visitorPeerObstacles(a,herd,4);
          if(speed>0&&Math.abs(next.x)<=animate.habitat.half&&next.z>=-animate.habitat.far&&next.z<=-10&&!animate.water(next.x,next.z)&&visitorPathClear(p,next,local,pad)&&visitorPathClear(p,next,peers,pad)){
            p.x=next.x;p.z=next.z;
          }else speed=0;
        }
      }else if(walking){
        const pursuit=!fast&&a.stalk;
        if(pursuit)speed=pursuit.pace;
        const evading=animate.habitat&&a.mode==="trot"&&a.evasion?.until>t;
        const routeGoal=a.departing?a.exitGoal:evading?a.evasion.goal:a.roamGoal;
        const route=!pursuit&&(a.departing||evading||!fast&&a.mode==="walk")?visitorVector(p,routeGoal):null;
        if(route)a.dir=route.x>=0?1:-1;
        let lateral=route?.z??(a.mode==="flee"?-.37:0);
        const steer=(x,z,r)=>{
          const dx=(x-p.x)*a.dir,dz=p.z-z;
          if(dx<-.24||dx>r+1.5||Math.abs(dz)>r+.58)return;
          lateral+=(dz>=0?1:-1)*(r+1-Math.abs(dz))*1.3;
        };
        const localObstacles=terrainIndex?terrainIndex.near(p.x,p.z,Math.max(4,speed*dt+1)):animate.obstacles;
        for(const o of localObstacles)steer(o.x,o.z,o.r);
        for(const b of herd)if(a!==b)steer(b.root.position.x,b.root.position.z,b.root.scale.x*.56);
        if(pursuit){
          const goal=pursuit.prey.root.position;
          lateral+=T.MathUtils.clamp((p.z-goal.z)/Math.max(.4,Math.abs(goal.x-p.x)),-1.5,1.5);
        }else if(!fast&&!route){
          const thirsty=a.record&&a.temper>.54&&a.genes.nutrition<.91;
          lateral+=T.MathUtils.clamp(((thirsty?-20:-14)-p.z)*.18,-.72,.72);
        }
        lateral=T.MathUtils.clamp(lateral,-1.65,1.65);
        let heading=Math.atan2(-lateral,route?.x??a.dir);
        const pad=Math.min(.7,.22*a.root.scale.x);
        const peers=animate.habitat?visitorPeerObstacles(a,herd,Math.max(4,speed*dt+2.4),pursuit?.prey):[];
        if(animate.habitat){
          const goal=pursuit?pursuit.prey.root.position:route?routeGoal:{x:p.x+Math.cos(heading)*3,z:p.z-Math.sin(heading)*3};
          const nearby=[...localObstacles,...peers];
          let clearHeading=visitorHeading(p,goal,nearby,pad);
          if(route&&!a.departing&&!pursuit&&!fast){
            const assist=visitorDetour(a.detour,{from:p,goal,at:t,habitat:animate.habitat,padding:pad,blocked:clearHeading===null,
              obstacles:()=>[...(terrainIndex?terrainIndex.near(p.x,p.z,18):animate.obstacles),...visitorPeerObstacles(a,herd,18)]});
            a.detour=assist.state;
            if(assist.goal!==goal)clearHeading=visitorHeading(p,assist.goal,nearby,pad);
          }else delete a.detour;
          if(clearHeading===null){speed=0;if(!fast&&!pursuit&&!route)a.timer=0;}
          else heading=clearHeading;
        }
        if(a.departing&&a.exitGoal&&Math.abs(a.exitGoal.x)>=84&&Math.hypot(p.x-a.exitGoal.x,p.z-a.exitGoal.z)<.85)speed=0;
        const alignment=turn(a.root,heading,dt);
        if(animate.habitat&&speed>0){
          speed=visitorPace(a.velocity,speed,dt,fast||evading);
          if(routeGoal&&!a.departing&&!pursuit&&!fast&&dt>0)speed=Math.min(speed,Math.hypot(routeGoal.x-p.x,routeGoal.z-p.z)/dt);
        }
        speed*=alignment;
        const next={x:p.x+Math.cos(a.root.rotation.y)*speed*dt,z:p.z-Math.sin(a.root.rotation.y)*speed*dt};
        if(!animate.habitat||visitorPathClear(p,next,localObstacles,pad)&&visitorPathClear(p,next,peers,pad)){p.x=next.x;p.z=next.z;}
        else speed=0;
        // Unlock only once the protected animal has physically left the sightline.
        if(h.crossing&&!a.target&&p.x>2.65){
          h.crossing=false;
          h.confirmed=true;
          a.mode="graze";
          say(h.clearLane?"She’s clear. You’ve got the buck.":h.entry.clear);
        }
        if(animate.habitat&&a.departing&&t>=(a.nextExitCheck??0)){
          a.nextExitCheck=t+.3;
          if(visitorCanDepart(animate.habitat,p,(x,z)=>visitorHidden(x,z,Math.max(1.7,a.root.scale.x))))return "Target escaped";
          // If the player follows a departing animal, keep it physically
          // present and walking outward instead of deleting it in view.
          if(a.exitGoal&&Math.hypot(p.x-a.exitGoal.x,p.z-a.exitGoal.z)<1.4&&Math.abs(a.exitGoal.x)<84)
            a.exitGoal={x:Math.sign(a.exitGoal.x)*Math.min(85,Math.abs(a.exitGoal.x)+12),z:a.exitGoal.z};
        }else if(!animate.habitat&&Math.abs(p.x)>22&&a.target)return "Target escaped";
      }else if(a.mode==="spar"||a.mode==="rub"){
        const rival=a.mode==="spar"?a.partner:null;
        if(rival&&rival.mode!=="spar"){
          a.mode="watch";a.timer=.7;
        }else{
          const goal=rival?rival.root.position:a.tree;
          const gap=Math.hypot(p.x-goal.x,p.z-goal.z);
          const reach=1.12*(a.root.scale.x+(rival?.root.scale.x||0))+(rival?0:goal.r);
          const alignment=turn(a.root,Math.atan2(p.z-goal.z,goal.x-p.x),dt);
          speed=alignment*T.MathUtils.clamp((gap-reach)*2,-.42,.72);
          p.x+=Math.cos(a.root.rotation.y)*speed*dt;
          p.z-=Math.sin(a.root.rotation.y)*speed*dt;
          speed=Math.abs(speed);
          if(rival&&a.timer<.8&&a.genes.kg<rival.genes.kg){
            a.mode="walk";a.dir=p.x>goal.x?1:-1;a.timer=3;
          }
        }
      }

      a.velocity=speed;
      a.limp=Math.max(0,a.limp-dt*.018);
      if(!a.bone)p.y=animate.height(p.x,p.z);
      const focusAngle=Math.abs(Math.atan2(-p.x,-p.z)-yaw);
      const focused=(glass||zoom)&&focusAngle<.20;
      const urgent=a.hurt>0||a.bleed>0||a.mode==="charge"||a.mode==="flee";
      const peripheral=animate.habitat&&visitorOutsideView(p,{x:camera.position.x,z:camera.position.z,yaw:camera.rotation.y,fov:camera.fov,aspect:camera.aspect},Math.max(1.7,a.root.scale.x));
      const interval=animate.habitat?visitorPoseInterval({distance:dist,scale:a.root.scale.x,focused,urgent,slow:slowFrames>=10,peripheral}):(glass||zoom||dist<13*a.root.scale.x?0:.06);
      a.detailLevel?.(interval===0);
      a.elapsed+=dt;
      if(a.elapsed>=interval){
        if(a.fieldPose)a.fieldPose(a,a.elapsed,trail,t,animate.height);
        else if(a.bone)reservePose(a,a.elapsed,trail,t,animate.height);
        else pose(a,a.elapsed,speed,animate.height,point=>trail.step(a,point,t));
        a.elapsed=0;
      }
      if(a.bone)return;
    }
    a.shadow.position.set(p.x+.16,(a.ground??p.y)+.021,p.z);
    if(a.boundAt!==undefined){
      const u=T.MathUtils.clamp((t-a.boundAt-.31)/.68,0,1);
      p.y+=4*.57*u*(1-u);
      a.root.rotation.z=.18*Math.sin(u*Math.PI*2);
    }
    a.shadow.scale.set(a.root.scale.x*.97,a.root.scale.x*.42,1);
    a.shadow.rotation.z=a.root.rotation.y;
  }
  let lastCameraPhoto=-Infinity;
  function photographCamera(){
    if(!annual||!farm?.plots[farm.site]?.camera||wildlife.seconds-lastCameraPhoto<3)return;
    const now=wildlife.seconds,site=farm.site,origin=new T.Vector3(-4,animate.height(-4,-8)+1.45,-8.14),cam=new T.PerspectiveCamera(72,320/180,.07,100);
    cam.position.copy(origin);cam.lookAt(origin.x,origin.y-.35,origin.z-25);cam.updateMatrixWorld(true);
    const projected=new T.Vector3();
    const candidate=herd.find(a=>{
      if(!a.record||a.mode==="down"||!visible(a)||a.record.trip.site!==site)return false;
      const entered=a.record.trip.entered??a.record.trip.start,visit=farm.cameraHistory?.[a.record.seed]?.visits?.find(v=>v.site===site&&v.entered===entered);
      if(!visit||visit.photo||now<visit.at||now-visit.at>2.5||origin.distanceTo(a.root.position)>58)return false;
      projected.copy(a.root.position).add(new T.Vector3(0,.8,0)).project(cam);
      return Math.abs(projected.x)<.92&&Math.abs(projected.y)<.92&&projected.z>=-1&&projected.z<=1;
    });
    if(!candidate)return;lastCameraPhoto=now;
    let target;const previous=renderer.getRenderTarget();
    try{
      target=new T.WebGLRenderTarget(320,180);target.texture.colorSpace=T.SRGBColorSpace;
      renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,cam);
      const rgba=new Uint8Array(320*180*4);renderer.readRenderTargetPixels(target,0,0,320,180,rgba);
      const c=document.createElement("canvas");c.width=320;c.height=180;const ctx=c.getContext("2d"),im=ctx.createImageData(320,180);
      for(let y=0;y<180;y++)im.data.set(rgba.subarray((179-y)*320*4,(180-y)*320*4),y*320*4);
      ctx.putImageData(im,0,0);let photo=c.toDataURL("image/jpeg",.55);if(photo.length>16000)photo=c.toDataURL("image/jpeg",.3);
      if(attachCameraPhoto(farm,candidate.record.seed,site,candidate.record.trip.entered??candidate.record.trip.start,now,photo))save();
    }catch(error){console.warn("Trail camera photo unavailable",error)}finally{renderer.setRenderTarget(previous);target?.dispose()}
  }
  function loop(now) {
    if (ended) return;
    frame = requestAnimationFrame(loop);
    // RAF timestamps can predate play() on the first frame. A negative
    // delta at deployment could replay the same monthly wildlife events.
    let dt = T.MathUtils.clamp((now - last) / 1000,0,.08);
    last = Math.max(now,last);
    if (paused || innerWidth < innerHeight){cancelArcheryView();releaseBreath();return;}
    if (camera.aspect !== el.clientWidth / el.clientHeight) resize();
    if(farm){
      // Leave optics at native CSS resolution, including after a travel.
      // On struggling devices lower only the unscoped raster resolution.
      slowFrames=Math.max(0,Math.min(18,slowFrames+(dt>.05?1:-1)));
      if(slowFrames===18)limited=true;
      if(limited){
        const ratio=Math.min(devicePixelRatio,glass||zoom?1:.76);
        if(renderer.getPixelRatio()!==ratio){renderer.setPixelRatio(ratio);resize()}
      }
    }else if(animate.habitat&&!finish){
      slowFrames=visitorFramePressure(slowFrames,dt);
      const priorLimited=limited;
      visitorQuality=visitorQualityStep(visitorQuality,{dt,pressure:slowFrames,focused:glass||zoom});
      limited=visitorQuality.limited;
      visitorCapacity=visitorCapacityStep(visitorCapacity,{dt,count:herd.length,pressure:slowFrames,limited,focused:glass||zoom});
      if(limited||priorLimited){
        const ratio=Math.min(devicePixelRatio,limited?(glass||zoom?1:.85):1.5);
        if(renderer.getPixelRatio()!==ratio){renderer.setPixelRatio(ratio);resize()}
      }
    }else if(renderer.getPixelRatio()>1 && !finish){
      slowFrames=visitorFramePressure(slowFrames,dt);
      if(slowFrames>=18){limited=true;renderer.setPixelRatio(1);resize()}
    }
    t += dt;
    if(radio&&t>until)radio.hidden=true;
    creek?.move(dt,h.found);
    if(creek&&!glass)creek.reset();
    if(!glass)observedAt=undefined;
    sign?.pulse?.(t,reduced);
    if(sign&&h.found)sign.update(dt,reduced);
    if(visitorSky&&t>=nextVisitorSky){
      nextVisitorSky=t+.75;
      visitorSky=visitorWeather(h.c,wildlife.key,wildlife.seconds,calendar(wildlife).month);
      animate.setWeather(visitorSky);
      el.querySelector(".hud small").innerHTML=weatherLabel(visitorSky);
      el.dataset.precipitation=visitorSky.precipitation??"";
    }
    animate(t,herd,!!farm && (zoom || glass));
    if(film){
      if(film.draw(dt))return end("");
      renderer.clear();
      renderer.render(scene,camera);
      return;
    }
    if(farm && Math.floor(t/.72)!==Math.floor((t-dt)/.72))outdoors(farm.site===1||farm.site===5,t);
    if (finish) {
      finish -= dt;
      if (finish <= 0) return end("");
    } else if ((left -= dt) <= 0) return end(h.ghost?"The buck slipped into cover":"Time expired");
    if (Math.floor(t / 5) !== Math.floor((t - dt) / 5)) sound("bird");
    if(hide)wildlife.seconds+=dt;
    else if (h.free) {
      const rate=farm && !h.ghost ? ohioRate:1;
      const nextBio=biology(wildlife)+dt*rate;
      if(!h.ghost && nextBio>=(calendar(wildlife).tick+1)*monthSeconds){
        advance(wildlife,dt,species,active,(c,spec)=>c===h.c?effectiveness(h.kit,c,spec,expansionSite):0,rate);
        nextFarm=0;
        racks?.clear();
        for(const a of herd){
          if(!farm)refreshVisitor(a);
          else if(a.mode!=="down"){
            a.needsRig=true;
            racks?.request(a.record,()=>express(wildlife,a.spec,a.record));
          }
        }
        sheds?.sync();
        save();
      }else{
        if(!h.ghost && (rate!==1 || wildlife.bioSeconds!==undefined))wildlife.bioSeconds=nextBio;
        wildlife.seconds+=dt;
      }
      if(farm){
        syncFarm();
        buildFarmVisitor();
        if(h.ghost){
          const buck=wildlife.regions[h.c].Whitetail.find(r=>r.seed===ghostSeed);
          if(buck && wildlife.seconds>=(buck.trip.start+2*buck.trip.span/buck.trip.speed+buck.trip.wait))
            return end("The buck slipped into cover");
        }else if(Math.floor(t/5)!==Math.floor((t-dt)/5))save();
      }else{
        visit();
        if(cats&&t>=nextStalk){
          stalking(herd,t,animate.obstacles,animate.habitat,animate.habitat?(cat,prey)=>{
            if(!prey.record||prey.mode==="down"||prey.impacts?.length||!retirePredated(wildlife,h.c,prey.spec,prey.record))return false;
            prey.hp=0;prey.mode="down";prey.expires=t+18;prey.naturalLoss=true;
            delete prey.evasion;delete prey.predatorWarning;
            save();notify(cat.spec.name+" caught prey");
            return true;
          }:undefined,visitorSky);
          nextStalk=t+.35;
        }
      }
    }
    for (let i=herd.length-1;i>=0;i--) {
      const a=herd[i];
      if (h.free && t>a.expires) {
        if (a.mode==="down") { removeAnimal(a); continue; }
        if(animate.habitat&&!a.bleed&&!a.hurt&&a.mode!=="charge"){
          a.departing=true;
          if(a.mode!=="flee")a.mode="walk";
        }else a.mode="flee";
      }
      const wasSettled=a.settled;
      let reason = move(a, dt);
      // Persist the actual final skeletal pose once the fall settles, not a replay pose.
      if(recovery&&!wasSettled&&a.settled&&a.record?.regionalWound&&!a.paid){if(syncWound(a))save();}
      if(namedActor(a)&&!wasSettled&&a.settled)a.namedSyncAt=0;
      if(ended)return;
      if(namedActor(a)&&a.impacts.length&&(reason||t>=(a.namedSyncAt??0))){
        a.namedSyncAt=t+2;if(!syncDedicatedAttempt(a))return end("Named trophy save unavailable");
      }
      if(recovery&&a.record?.regionalWound&&!a.paid&&a.mode!=="down"&&(reason||t>=(a.woundSyncAt??0))){
        a.woundSyncAt=t+1;if(syncWound(a)&&reason)save();
      }
      if (h.free && reason) {
        if(a.expansionTrophy||a.requiredLegacyTrophy)return end(reason);
        removeAnimal(a);
        if (reason==="Overrun by wildlife") notify("Forced back into cover");
        continue;
      }
      if (reason === "Target escaped") {
        a.target = false;
        a.root.visible = false;
        a.mode = "down";
        if (!finish && herd.filter(x=>x.target && x.mode!=="down" && x.genes.score>=h.minimum).length < h.count-kills.length)
          return end(reason);
      } else if (reason) return end(reason);
    }
    trail.update(t,dt,farm?herd.filter(visible):herd);
    if(shiftLimit&&!finish){
      const previous=camera.position.x,input=shiftInput||((keys.KeyD||0)-(keys.KeyA||0));
      camera.position.x=lateralStep(previous,input,dt,{limit:shiftLimit,obstacles:animate.obstacles,water:animate.water,z:camera.position.z});
      camera.position.y=animate.height(camera.position.x,camera.position.z)+viewpointHeight;
      // Moving outside concealment adds a genuine perception cue, not merely
      // a camera animation. Blinds hide most of the small permitted shift.
      pan+=Math.abs(camera.position.x-previous)*(cover==="blind"?.16:.65);
    }
    let f = dt * s.sensitivity * (glass ? 1.04/binocularPower : zoom ? 1/magnifications[powerIndex] : 1.15) * (glass?1:partProfile.pan);
    yaw = T.MathUtils.clamp(
      yaw -
        f * (joy[0] + ((keys.ArrowRight || 0) - (keys.ArrowLeft || 0)) * 0.42),
      -1.54,
      1.54,
    );
    pitch = T.MathUtils.clamp(
      pitch -
        f * (joy[1] + ((keys.ArrowDown || 0) - (keys.ArrowUp || 0)) * 0.42),
      -1.34,
      1.18,
    );
    // Widen the survey view as the runner accelerates out of the sightline.
    const reveal=h.found&&!reduced&&(h.entry.sign==="collar"?38:h.entry.bound?28:0);
    const fov=reveal||(glass?44/binocularPower:zoom?44/magnifications[powerIndex]:43);
    if(farm && !reveal)camera.fov=T.MathUtils.damp(camera.fov,fov,18,dt);
    else camera.fov+=(fov-camera.fov)*Math.min(1,dt*(reveal===38?4:13));
    if(farm){
      pan=Math.max(0,pan-dt*.68)+Math.hypot(yaw-lastYaw,pitch-lastPitch);
      lastYaw=yaw;lastPitch=pitch;
      const sweep=pan>.58, sample=t>=nextSense;
      if(sample||sweep){
        const now=wildlife.seconds,plot=farm.plots[farm.site],sky=conditions(wildlife);
        if(sample){
          nextSense=t+.5;
          el.querySelector(".hud small").innerHTML=weatherLabel(sky);
          el.dataset.precipitation=sky.precipitation??"";
        }
        if(sweep)pan=0;
        for(const a of herd){
          if(!visible(a)||a.mode==="down"||fleeing(a.record.trip))continue;
          const p=a.root.position;
          if(p.lengthSq()>60*60)continue;
          let seen=false;
          if(sweep && !plot.blind){
            const delta=p.clone().sub(camera.position);
            delta.y+=.8;
            const distance=delta.length();
            ray.set(camera.position,delta.normalize());
            seen=!animate.blocked(ray,distance);
          }
          const cue=perception(a.record,plot,sky,p.x,p.z,now,seen);
          const trip=a.record.trip;
          if(sample){
            const neighbor=herd.some(b=>b!==a && visible(b) && b.mode==="flee" &&
              p.distanceToSquared(b.root.position)<14*14);
            const suspicion=(cue.scent||-.5)+(neighbor?3.6:0);
            a.concern=Math.max(0,(a.concern??0)+suspicion*.5);
            if(a.concern>=2 && a.concern<7){
              if(!(trip.alertUntil>now))notify(neighbor?"Herd alert":"Downwind · alert");
              alertDeer(trip,now,1.6);
            }
          }
          if(cue.spotted || a.concern>=7){
            flush(a.record,now,(4.7+a.temper)*(1-a.limp));
            disturb(wildlife,12);
            remember(a.record,now);
            notify(cue.spotted?"Movement spotted":"Deer spooked");
          }
        }
      }
    }
    if(animate.habitat&&visitorSky){
      pan=Math.max(0,pan-dt*.68)+Math.hypot(yaw-lastYaw,pitch-lastPitch);
      lastYaw=yaw;lastPitch=pitch;
      const sweep=pan>.58;
      if(t>=nextSense){
        nextSense=t+.5;
        if(sweep)pan=0;
        for(const a of herd){
          if(a.departing||a.stalk||a.hurt||a.bleed||!["walk","watch","graze","drink","rest","alert"].includes(a.mode))continue;
          const p=a.root.position,x=p.x-camera.position.x,z=p.z-camera.position.z;
          if(Math.hypot(x,z)>48){a.concern=0;continue;}
          let seen=false;
          if(sweep&&Math.hypot(x,z)<34){
            const delta=p.clone().sub(camera.position);delta.y+=a.root.scale.x*.8;
            const distance=delta.length();
            ray.set(camera.position,delta.normalize());
            seen=!animate.blocked(ray,distance);
          }
          const tier=slot=>{const item=equipment(slot);return item&&(fieldSession?expansionGearMatches(item,h.c,expansionSite,a.spec):matches(item,h.c,a.spec))?item.tier:0;};
          const cue=visitorPerception({x,z,sky:visitorSky,type:a.spec.type,temper:Math.min(1,a.temper+.35*visitorLearned(wildlife,a.record)),cover,camo:tier("camo"),control:tier("control"),moving:sweep,lineOfSight:seen});
          const neighbor=herd.some(b=>b!==a&&b.spec===a.spec&&b.mode==="flee"&&p.distanceToSquared(b.root.position)<64);
          const state=visitorConcern(a.concern,cue,neighbor);
          a.concern=state.value;
          if(state.flee){
            a.mode="flee";delete a.stalk;delete a.roamGoal;
            disturbVisitor(wildlife,h.c,5,a.record?[a.record]:[]);
            save();
            notify("Wildlife spooked");
          }else if(state.alert){
            if(a.mode!=="alert")notify(cue.scent>0?"Downwind · alert":"Movement · alert");
            a.mode="alert";a.timer=1.6;delete a.roamGoal;
          }
        }
      }
    }
    stepProjectile(dt);
    if(ended)return;
    camera.updateProjectionMatrix();
    breath.step(dt,breathEligible());
    breathHud();
    aim();
    if(sceneEvents&&!finish){
      for(const proof of sceneEvents.step(dt,camera,glass))surveyField.sceneEvidence(proof);
      if(surveyField.progress()?.complete){notify("Survey objective complete");finish=1.42;}
    }
    if ((glass && t>=nextScan) || (ranging && t>=nextRange)) {
      scan();
      if(film)return;
      nextScan=t+.16;
      nextRange=t+(ranging?.tier===2 ? .16 : .32);
    }
    cool = Math.max(0, cool - dt);
    if(archery){
      const reloading=archery.snapshot().phase==="reloading";
      const state=archery.tick(reloading?dt/partProfile.recovery:dt,!!(glass||travelling||finish||ended));
      reload=state.phase==="reloading"?Math.max(0,reloadDuration-state.elapsed*partProfile.recovery):0;
      ammo=state.phase==="ready"||state.phase==="drawing"||state.phase==="held"?1:0;
    }else if (reload) {
      reload = Math.max(0, reload - dt);
      if (!reload) ammo = gun.mag;
    }
    message -= dt;
    if (message<0 && h.free && !h.collected) $("receipt").hidden=true;
    if (message < 0)
      $("notice").textContent = herd.some((a) => a.mode === "charge")
        ? "CHARGING"
        : !creek && herd.some((a) => visible(a)&&a.target && a.mode === "flee")
          ? "FLEEING"
          : "";
    $("clock").textContent =
      h.ghost ? (h.collected?"★":h.identified?"Confirmed":"Scan buck") : h.free ? account.credits+" CR · M"+(calendar(wildlife).month+1) : kills.length + "/" + h.count + "   •   " + Math.ceil(left) + "s";
    if(hide){
      ray.setFromCamera(zero,camera);
      const already=h.confirmed;
      $("clock").textContent=hide.update(dt,ray,glass);
      if(!already&&h.confirmed)say(["That’s Ruth’s bird. Both beards.","I’d know that scar anywhere.","Look at that brush.","That’s him. Let him turn."][h.slot]);
      if(ended)return;
    }else if(h.trial)$("clock").textContent=(h.confirmed?"Confirmed":h.crossing?"Hold":h.entry.ready&&!h.scouted?h.entry.guest:h.entry.animal)+" · "+Math.ceil(left)+"s";
    else if(legacySurvey||legacyHarvest){const p=(legacySurvey??legacyHarvest).progress()?.requirements??[];$("clock").textContent=p.reduce((n,r)=>n+r.completed,0)+"/"+p.reduce((n,r)=>n+r.target,0)+" evidence • "+Math.ceil(left)+"s";}
    else if(legacyTrophy||fieldSession&&!freeField){const p=(legacyTrophy??fieldSession).progress()?.progress??[];$("clock").textContent=p.reduce((n,r)=>n+r.count,0)+"/"+p.reduce((n,r)=>n+r.required,0)+" evidence • "+Math.ceil(left)+"s";}
    else if(h.regional)$("clock").textContent=h.survey?"Survey":h.crossing?"Hold · Crossing":channel&&!channel.ashore?"Approach":h.confirmed?"Confirmed":"Scan first";
    if(archery){const a=archery.snapshot();$("ammo").textContent=(a.phase==="drawing"?"Draw "+Math.round(a.progress*100)+"%":a.phase==="held"?"Release":a.phase==="reloading"?"Reloading":a.phase==="spent"?"Reload":a.phase==="empty"?"Empty":"Ready")+" · "+a.rounds;}
    else $("ammo").textContent = reload ? "Reloading" : ammo + " / " + gun.mag;
    let focus = creek||channel&&!channel.ashore ? null : herd.find((a) => visible(a)&&a.mode !== "down" && a.target);
    if (h.free && !farm && equipment("range")) {
      // The HUD tracks the animal closest to the sight line.
      let best = Infinity;
      for (const a of herd) {
        if (a.mode==="down"||!visible(a)) continue;
        const angle=Math.abs(Math.atan2(-a.root.position.x,-a.root.position.z)-yaw);
        if (angle<best) {best=angle; focus=a;}
      }
    }
    if (!focus) { $("bearing").textContent=""; $("distance").textContent=""; }
    if (focus) {
      $("distance").textContent =
        h.free && (farm || !equipment("range")) ? "" :
        Math.round(focus.root.position.distanceTo(camera.position)*(equipment("range")?.tier===2?10:1))/
        (equipment("range")?.tier===2?10:1)+" m";
      let v = focus.root.position.clone();
      v.y = (farm||animate.habitat?focus.root.position.y:0)+focus.root.scale.x * 0.88;
      v.project(camera);
      $("bearing").textContent =
        Math.abs(v.x) > 0.94 || v.z > 1
          ? v.x < 0
            ? "◀"
            : "▶"
          : Math.abs(v.y) > 1
            ? v.y < 0
              ? "▼"
              : "▲"
            : "";
    }
    photographCamera();
    renderer.clear();
    renderer.render(scene, camera);
    const target=zoom && !reload ? 1 : 0;
    shoulder=reduced ? target : T.MathUtils.clamp(shoulder+Math.sign(target-shoulder)*dt*5.8*(model?.raise??1),0,1);
    if (!glass && !h.survey && !surveyField&&!legacySurvey && (mounted ? shoulder<1 : (!zoom || reload))) {
      eye.aspect = camera.aspect;
      eye.updateProjectionMatrix();
      if(bowView){
        const snapshot=archery.snapshot(),view=archerySightState(snapshot,crossbowAim,!!(glass||travelling||finish||ended));
        bowView.fieldPose(snapshot,view);
        if(view.aligned)el.dataset.archerySight=bow.style;
        else delete el.dataset.archerySight;
      }else if(mounted) {
        poseGun(mounted,equipped,t,1-cool/cycleTime,reload/reloadDuration,
          T.MathUtils.smoothstep(shoulder,0,1),eye.aspect,reduced);
      } else {
        const k = Math.sin((reload / reloadDuration) * Math.PI),
          kick = Math.min(.51,cool) ** 5 * 24;
        weapon.rotation.set(
          -0.08 - k * 0.6,
          1.23 - k * 0.59,
          0.074 + kick * 0.12,
        );
        weapon.position.set(0.62, -0.72 - k * 0.18, -2.27 + kick * 0.21);
      }
      renderer.clearDepth();
      renderer.render(hands, eye);
    }
  }
  if(h.framing)optics();
  if(h.regional)el.classList.add("regional");
  if(h.survey||surveyField||legacySurvey){
    $("fire").hidden=$("reload").hidden=true;
    if(surveyField||legacySurvey)$("scope").hidden=true;
    el.classList.add("surveyRun");
  }
  if(h.trial)notify(h.entry.cue);
  else if(h.regional&&!h.free)notify(h.survey?"Identify wildlife · Use binoculars":"Confirm your target with binoculars");
  if(h.survey)say(h.entry.stalk&&!creek?"Watch the deer at the creek instead.":objective(h.entry));
  if(recovery)recoverPreviousField();
  loop(last);
  if (h.free) {
    if (!(legacyField?deployLegacyFieldVerified(account,h,save):fieldSession?deployVerified(account,h,save):deploy(account,h)))return end("Invalid setup");
    if(farm&&!h.regional&&!h.ghost)provision(wildlife,h.kit);
    if(!fieldSession)save();
    notify(surveyField||legacySurvey||h.survey?"Survey · Binoculars":legacyTrophy?"Regional trophy · Locate and recover target":huntField||legacyHarvest?"Regional contract · Locate and recover targets":hide?(h.slot===2?"Glass the creek bank":"Call once · Then glass the clearing"):h.ghost?"Scan the white buck · Protect the doe":annual?"Glass deer first · Map to travel":farm?"Big Buck Farm · Map to change location":h.leads?.length?model.contract+" · "+h.leads[0]:"Watch the tree line");
  }
}
