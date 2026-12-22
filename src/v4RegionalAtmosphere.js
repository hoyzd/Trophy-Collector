// Staged original regional atmosphere profiles. Stable string IDs are used,
// never mutable save indices. This module does not create a clock, weather,
// AudioContext, save record, wildlife identity or launch grant.
import {randomStream} from "./dna.js";
import {fieldAudioCue,fieldPan} from "./v4ImmersionKit.js";

// Values are original artistic game synthesis parameters, not recordings
// or claims of exact species calls. Wind, water, foliage/insects and broad
// anonymous birdlike textures are separated from actual animal witnesses.
const profile=(label,light,fog,wind,water,texture,voice)=>Object.freeze({
 label,light:Object.freeze(light),fog,wind:Object.freeze(wind),water:Object.freeze(water),
 texture:Object.freeze(texture),voice:Object.freeze(voice)
});
// Color: hemisphere sky, ground bounce, directional sun. Sound arrays:
// center Hz, filter Q, max gain. Voice: frequency, time, gain, event type.
const profiles=Object.freeze({
 serengeti:profile("Open savanna",[0xffedd3,0xbca17a,0xffdfa3],0xebd2a4,[330,.7,.033],[1250,.75,.027],[2700,3,.008],[1740,.19,.011,"chirp"]),
 "rift-valley":profile("Rocky highland",[0xe7e6d1,0xafa485,0xffe2bb],0xdccdb3,[455,.75,.036],[1530,.65,.022],[2190,2.4,.006],[2350,.17,.009,"whistle"]),
 okavango:profile("Floodplain",[0xdde9c9,0x999b76,0xffe5be],0xcadbb5,[260,.65,.024],[910,.9,.038],[3100,3.5,.013],[215,.32,.014,"marsh"]),
 kalahari:profile("Dry scrub",[0xffe5b3,0xbf925d,0xffd294],0xeac49a,[580,.9,.037],[1260,.65,.016],[1880,2,.004],[1290,.16,.006,"trill"]),
 "west-congo":profile("Humid forest fringe",[0xd5e6c0,0x829477,0xe3d5a7],0xb4ccb0,[215,.7,.021],[870,1,.025],[3440,3.8,.016],[1570,.27,.009,"trill"]),
 "east-congo":profile("Interior rainforest",[0xcbdcbd,0x71835f,0xd3d9b2],0xa8c4ae,[180,.8,.018],[760,.95,.031],[3970,4.2,.018],[248,.24,.011,"marsh"]),
 reserve:profile("Cervid woods",[0xdde6e0,0x9b927b,0xffe4cb],0xc9d6cc,[350,.6,.028],[1200,.7,.031],[2440,2.2,.008],[1890,.18,.010,"chirp"]),
 ohio:profile("Farm woodland",[0xe6ecdf,0x9f9a7d,0xffe8bf],0xd2dcc5,[320,.55,.030],[1400,.7,.030],[2880,2.6,.010],[2050,.19,.011,"chirp"]),
 colorado:profile("Alpine valley",[0xd0e7f5,0x9b9a88,0xffefd4],0xc0d8e6,[510,.8,.043],[1320,.7,.033],[2240,2.7,.004],[2490,.16,.007,"whistle"]),
 florida:profile("Subtropical swamp",[0xdfebcf,0x819675,0xf8e5b1],0xc6dac0,[255,.68,.023],[830,.9,.037],[3900,3.8,.017],[195,.30,.015,"marsh"]),
 brazil:profile("Rainforest river",[0xd6e8c3,0x788f65,0xe3e3b5],0xaecbb1,[190,.77,.021],[770,.9,.040],[4320,4.1,.019],[2110,.30,.010,"trill"]),
 canada:profile("Boreal wetland",[0xd1e5ec,0x9c9d8c,0xffecd1],0xc3d4dc,[385,.6,.038],[1190,.8,.035],[2730,2.7,.006],[1680,.26,.010,"whistle"]),
 texas:profile("Brush prairie",[0xf1dfb9,0xc09a62,0xffcf89],0xe0d0ac,[420,.72,.038],[1470,.7,.021],[3200,3.3,.010],[1440,.16,.008,"trill"]),
 alaska:profile("Subarctic coast",[0xc8e0ef,0x9ca4a4,0xf9ede0],0xc0d4df,[570,.85,.046],[980,.8,.042],[2030,2.1,.002],[1110,.26,.006,"whistle"]),
 "australian-outback":profile("Arid outback",[0xffe4b8,0xc28f61,0xffcf90],0xe9c59b,[640,.95,.043],[1560,.6,.015],[2050,2.2,.004],[980,.32,.008,"trill"]),
 montana:profile("Mountain woodland",[0xd8e6ec,0x9d947c,0xffe8c4],0xcbd8d8,[470,.75,.041],[1310,.7,.034],[2520,2.5,.005],[2310,.20,.008,"whistle"]),
 siberia:profile("Taiga",[0xd0e0ec,0x909d95,0xf9e9d1],0xc1d1d9,[415,.7,.042],[1090,.65,.028],[2180,2.4,.003],[1510,.22,.007,"whistle"]),
 louisiana:profile("Bayou",[0xdde5c7,0x83956c,0xf6e3ad],0xc3d6b5,[235,.68,.026],[820,.92,.041],[3660,3.9,.017],[170,.34,.015,"marsh"]),
 "new-zealand":profile("Highland grassland",[0xd5e7ed,0x9ba18a,0xffeed5],0xc4d7d8,[530,.83,.044],[1590,.75,.035],[2370,2.1,.005],[2660,.18,.008,"whistle"]),
 himalayas:profile("High alpine mountains",[0xcae3f4,0xa5a59d,0xfff1e1],0xc3d7e4,[680,.87,.050],[1500,.72,.030],[2020,2.0,.002],[2730,.15,.005,"whistle"])
});
export const regionalAtmosphereProfile=id=>typeof id==="string"&&Object.hasOwn(profiles,id)?profiles[id]:null;
const finite=n=>Number.isFinite(n),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const observer=l=>[l?.x,l?.z,l?.yaw].every(finite);
const validSky=s=>s&&typeof s.weather==="string"&&Number.isInteger(s.wind)&&s.wind>=0&&s.wind<=7&&
 ["Dawn","Day","Dusk","Night"].includes(s.phase)&&[null,undefined,"Rain","Snow"].includes(s.precipitation);
const winter=s=>s.season===0||s.season==="Winter";
function mix(c,d,t){
 const f=k=>Math.round(((c>>k)&255)*(1-t)+((d>>k)&255)*t);
 return (f(16)<<16)|(f(8)<<8)|f(0);
}
// Authoritative sky supplies all actual weather/season/light/fog data.
// Colors are visual only. No override of intensity, fog density, scent,
// collision/visibility, player stats, or wildlife behavior.
export function regionalLighting(id,sky){
 const p=regionalAtmosphereProfile(id);if(!p||!validSky(sky))return null;
 const night=sky.phase==="Night",twilight=sky.phase==="Dawn"||sky.phase==="Dusk";
 const wet=sky.precipitation==="Rain",snow=sky.precipitation==="Snow";
 const tint=night?0x788bb4:sky.phase==="Dusk"?0xe8b38c:sky.phase==="Dawn"?0xe2c5ac:wet?0xbdc7c6:snow?0xe7eef5:0xffffff;
 const amount=night?.66:twilight?.30:wet?.21:snow?.23:0;
 return {id,hemisphere:mix(p.light[0],tint,amount),ground:mix(p.light[1],night?0x687387:tint,amount*.55),
  sunlight:mix(p.light[2],tint,amount),fogColor:mix(p.fog,tint,amount*.75),phase:sky.phase,weather:sky.weather};
}
// Apply only color values to the existing light/fog instances, never create
// duplicate renderer lights or change current weather-derived intensity.
export function applyRegionalLighting(scene,frame){
 if(!scene?.isScene||!frame||!regionalAtmosphereProfile(frame.id))return false;
 const hemi=scene.children.find(x=>x.isHemisphereLight),sun=scene.children.find(x=>x.isDirectionalLight);
 if(!hemi?.color||!hemi?.groundColor||!sun?.color||!scene.fog?.color)return false;
 if(![frame.hemisphere,frame.ground,frame.sunlight,frame.fogColor].every(n=>Number.isInteger(n)&&n>=0&&n<=0xffffff))return false;
 hemi.color.setHex(frame.hemisphere);hemi.groundColor.setHex(frame.ground);
 sun.color.setHex(frame.sunlight);scene.fog.color.setHex(frame.fogColor);return true;
}
// Actual nearest wet surface and physical cover from the supplied real world
// (same height/water/obstacle queries already used by navigation). Absence of
// water data never invents a creek. Bounded 177 queries, no per-frame timer.
export function regionalSoundEnvironment(world,listener){
 if(!world||typeof world.water!=="function"||!Array.isArray(world.obstacles)||!observer(listener))return null;
 let water=null,range=Infinity;
 for(const d of [0,2,4,6,8,10,12,16,20,24,28,32])for(let i=0;i<(d?16:1);i++){
  const a=i*Math.PI/8,p={x:listener.x+Math.sin(a)*d,z:listener.z-Math.cos(a)*d};
  if(d<range&&world.water(p.x,p.z)){water=p;range=d;}
 }
 const cover=clamp(world.obstacles.filter(o=>finite(o?.x)&&finite(o?.z)&&finite(o?.r)&&Math.hypot(o.x-listener.x,o.z-listener.z)<9+o.r).length/14,0,1);
 return {water,waterDistance:water?range:null,cover};
}
// Produce an ephemeral plan once per existing simulation tick. No
// Date.now, Math.random or independent weather roll; same field and seed
// produce the same plan, while sound variants do not affect animal RNG.
export function regionalAmbientFrame(id,sky,listener,environment,seconds,key){
 const p=regionalAtmosphereProfile(id);
 if(!p||!validSky(sky)||!observer(listener)||!environment||!finite(environment.cover)||!finite(seconds)||seconds<0||typeof key!=="string")return null;
 const tick=Math.floor(seconds/1.2),rng=randomStream(key+"/regional-ambience/"+id+"/"+tick);
 const night=sky.phase==="Night",twilight=sky.phase==="Dawn"||sky.phase==="Dusk",rain=sky.precipitation==="Rain",snow=sky.precipitation==="Snow";
 const cover=clamp(environment.cover,0,1),layers=[],angle=sky.wind*Math.PI/4;
 const windPan=fieldPan(Math.sin(angle),-Math.cos(angle),listener.yaw);
 const pulse=.88+rng()*.24;
 const add=(kind,preset,level,pan,duration=1.35)=>{
  const [hz,q,gain]=preset,volume=clamp(gain*level,0,.08);
  if(volume>.0007)layers.push({kind,hz:hz*pulse,q,gain:volume,pan:clamp(pan,-1,1),duration,evidence:false});
 };
 add("wind",p.wind,(1-cover*.48)*(rain?1.19:snow?.92:1),windPan);
 const water=environment.water;
 if(finite(water?.x)&&finite(water?.z)&&finite(environment.waterDistance)&&environment.waterDistance>=0&&environment.waterDistance<=32){
  const d=Math.hypot(water.x-listener.x,water.z-listener.z);
  if(d<=32.1&&Math.abs(d-environment.waterDistance)<.3){
   const cue=fieldAudioCue(water,listener,{kind:"step",sky});
   add("water",p.water,(.24+.76*(1-d/35))*(rain?1.12:1),cue.pan);
  }
 }
 add("texture",p.texture,(winter(sky)?.23:1)*(snow?.10:rain?.35:night?1.28:twilight?1.10:.72),0);
 if(rain)add("rain",[1400,1.2,.030],(.75+cover*.15),windPan*.55);
 if(snow)add("snow",[620,.72,.005],1,windPan*.4);
 const [hz,duration,gain,type]=p.voice;
 const wetVoice=type==="marsh";
 const eligible=wetVoice?!!water&&(night||twilight):type==="trill"?!snow&&(!night||!winter(sky)):!night&&!snow;
 if(eligible&&rng()<(rain?.07:twilight?.25:.17)){
  const a=rng()*Math.PI*2,source={x:listener.x+Math.sin(a)*24,z:listener.z-Math.cos(a)*24};
  const cue=fieldAudioCue(source,listener,{kind:"call",sky});
  layers.push({kind:type,hz:hz*(.88+rng()*.23),q:1.1,gain:Math.min(.035,gain*(cue.volume/.25)),
   pan:cue.pan,duration,evidence:false});
 }
 return {id,tick,period:1.2,layers,lighting:regionalLighting(id,sky)};
}
// Reuse the existing game's enabled WebAudio context and noise buffer.
// No ambient AudioContext, asset fetch, independent timer or hidden loop.
// Each scheduled source ends by period+0.15s, including when hunt ticks stop.
export function scheduleRegionalAmbientFrame(context,noiseBuffer,frame,{at=context?.currentTime??0,onEnded}={}){
 if(!context||!noiseBuffer||!Array.isArray(frame?.layers)||!regionalAtmosphereProfile(frame.id)||
  !finite(at)||at<0||!Number.isSafeInteger(frame.tick)||frame.tick<0||!finite(noiseBuffer.duration)||noiseBuffer.duration<=0||frame.layers.length>6)return [];
 const handles=[];
 for(const layer of frame.layers){
  const {kind,hz,q,gain:level,pan,duration}=layer;
  if(!["wind","water","texture","rain","snow","chirp","marsh","whistle","trill"].includes(kind)||
   ![hz,q,level,pan,duration].every(finite)||hz<50||hz>9000||q<.1||q>10||level<0||level>.08||
   Math.abs(pan)>1||duration<=0||duration>1.5||layer.evidence!==false)continue;
  const voice=["chirp","marsh","whistle","trill"].includes(kind),source=voice?context.createOscillator():context.createBufferSource();
  const gain=context.createGain(),filter=context.createBiquadFilter();
  if(voice){
   source.type=kind==="marsh"||kind==="trill"?"triangle":"sine";
   const curve=kind==="chirp"?[hz*.70,hz,hz*1.14,hz*.79]:
    kind==="whistle"?[hz*.93,hz,hz*.997,hz*1.04,hz*.91]:
    kind==="trill"?[hz,hz*1.06,hz*.98,hz*1.07,hz*.96,hz*1.04]:
    [hz*.84,hz*1.02,hz*.92,hz*.76];
   source.frequency.setValueCurveAtTime(Float32Array.from(curve),at,duration);
   filter.type="lowpass";filter.frequency.value=hz*2.1;
  }else{
   source.buffer=noiseBuffer;source.loop=true;
   filter.type="bandpass";filter.frequency.value=hz;filter.Q.value=q;
  }
  gain.gain.setValueAtTime(0,at);
  if(kind==="trill"){
   for(let i=0;i<4;i++){
    gain.gain.linearRampToValueAtTime(level*(1-i*.15),at+duration*(i+.24)/4);
    gain.gain.linearRampToValueAtTime(level*.12,at+duration*(i+.90)/4);
   }
  }else gain.gain.linearRampToValueAtTime(level,at+duration*(voice?.20:.38));
  gain.gain.linearRampToValueAtTime(0,at+duration);
  source.connect(filter).connect(gain);
  const stereo=typeof context.createStereoPanner==="function"?context.createStereoPanner():null;
  if(stereo){stereo.pan.value=pan;gain.connect(stereo).connect(context.destination);}
  else gain.connect(context.destination);
  let ended=false;
  const cleanup=()=>{if(ended)return;ended=true;source.disconnect();filter.disconnect();gain.disconnect();stereo?.disconnect();onEnded?.(handle);};
  const handle={stop(){if(ended)return;try{source.stop();}catch{}cleanup();}};
  source.onended=cleanup;
  if(voice)source.start(at);else source.start(at,(frame.tick*.173)%noiseBuffer.duration);
  source.stop(at+duration+.002);handles.push(handle);
 }
 return handles;
}
// Optional lifecycle adapter for the existing simulation; caller invokes
// update only while the actual hunt ticks. On mute/pause/exit stop immediately.
// Nothing here modifies game audio preference, pauses the shared context, or
// interferes with weapon, UI or tracked-animal sounds using that context.
export function regionalAmbientPlayer(context,noiseBuffer,{isMuted=()=>false}={}){
 let active=new Set(),last=null;
 const stop=()=>{for(const h of active)h.stop();active.clear();last=null;};
 return {update(frame){
  if(isMuted()||context?.state!=="running"||!frame){stop();return 0;}
  const key=frame.id+"/"+frame.tick;
  if(last===key)return active.size;
  if(last&&last.split("/")[0]!==frame.id)stop();
  last=key;const created=scheduleRegionalAmbientFrame(context,noiseBuffer,frame,{onEnded:h=>active.delete(h)});
  for(const h of created)active.add(h);
  while(active.size>12){const oldest=active.values().next().value;oldest.stop();active.delete(oldest);}
  return active.size;
 },stop};
}
