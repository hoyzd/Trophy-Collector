// Crocodile rig articulation, in donor-local axes (Y up, forward -Z).
// Optional source-bound aquatic/closed-jaw settings preserve the default crocodile clip.
export function crocodileMotion(profile={}){
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(v)=>v*v*(3-2*v);
 let phase=0,move=0,alert=0,rest=0,feed=0,bask=0,swim=0;
 const approach=(a,b,rate,dt)=>b+(a-b)*Math.exp(-rate*dt);
 return (dt,speed,mode,aquaticBlend)=>{
   if(!Number.isFinite(dt)||dt<0||dt>.25||!Number.isFinite(speed)||speed<0)throw Error("Invalid motion input");
   const stationary=["watch","rest","bask","drink","feed","graze","down"].includes(mode);
   const s=stationary?0:Math.min(speed,3),run=smooth(clamp((s-.35)/1.6));
   move=approach(move,clamp(s/.24),8,dt);alert=approach(alert,["alert","charge","flee"].includes(mode)?1:0,5,dt);
   rest=approach(rest,["rest","bask"].includes(mode)?1:0,3,dt);feed=approach(feed,["drink","feed"].includes(mode)?1:0,4,dt);
   bask=approach(bask,mode==="bask"?1:0,2.5,dt);
   swim=approach(swim,profile.aquatic===true?(Number.isFinite(aquaticBlend)?clamp(aquaticBlend):mode==="swim"?1:0):0,5,dt);
   phase=(phase+s*dt/(.42+.35*run))%1;
   const wave=phase*Math.PI*2,amp=move*(1-.4*rest),pose={};
   const set=(n,x=0,y=0,z=0)=>pose[n]=[x,y,z];
   set("Spine",.012*Math.sin(wave*2)*amp,.035*Math.sin(wave)*amp,0);
   set("Neck",.05*feed-.025*alert,.065*Math.sin(wave)*amp,0);
   set("Head",-.035*feed+.045*alert,-.055*Math.sin(wave)*amp,0);
   // Donor starts with an open mouth. Close at rest/travel; allow a gap while basking or alert.
   const jaw=.30-.22*bask-.10*feed-.48*alert;
   set("Jaw",profile.closedDonor===true?clamp(jaw-.30,-.10,0):jaw,0,0);
   set("Tail",0,(.22+.10*swim)*Math.sin(wave-.3)*amp,0);
   set("TailMid",0,(.25+.14*swim)*Math.sin(wave-.9)*amp,0);
   set("Brush",0,(.20+.16*swim)*Math.sin(wave-1.5)*amp,0);
   for(const [name,delay] of [["ForeL",0],["HindR",.15],["ForeR",.5],["HindL",.65]]){
     const side=name.endsWith("L")?1:-1,w=wave-delay*Math.PI*2,lift=Math.max(0,Math.sin(w));
     set(name,.13*lift*amp*(1-swim),side*(.27*Math.cos(w)*amp*(1-swim)-.16*swim),side*(.06*rest+.15*swim));
     set(name+"Knee",-.10*lift*amp*(1-swim),-side*(.19*Math.cos(w)*amp*(1-swim)-.12*swim),0);
     set(name+"Foot",.08*lift*amp*(1-swim),side*.05*Math.cos(w)*amp*(1-swim),0);
   }
   return pose;
 };
}
export function applyCrocodilePose(root,pose){for(const [name,angles] of Object.entries(pose)){const bone=root.getObjectByName(name);if(!bone?.isBone)throw Error('Missing candidate bone '+name);bone.rotation.set(...angles);}root.updateMatrixWorld(true);}
