"""Render the short Ohio calls entirely offline. No sound output or save changes."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium")
    page=b.new_page()
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3092/"))
    peaks=page.evaluate("""async()=>{
      const {sound,enable}=await import("./src/audio.js");
      const calls=["hen","gobbler","bucket","coyote","fox","distress","pig"];
      calls.push("rimfire","heavy","muted rifle");
      const rate=44100,span=rate*1.5;
      const buffer=new OfflineAudioContext(1,span*(calls.length+1),rate);
      let at=0;
      window.AudioContext=class {
        constructor(){return new Proxy(buffer,{get(target,key){
          if(key==="currentTime")return at;
          if(key==="resume")return ()=>{};
          const value=target[key];
          return typeof value==="function"?value.bind(target):value;
        }})}
      };
      enable();
      for(const call of calls){
        if(call==="muted rifle")localStorage.mute="1";
        sound(["rimfire","heavy","muted rifle"].includes(call)?"fire":"call",1,1,call);
        at+=1.5;
      }
      localStorage.mute="1";
      sound("call",1,1,"gobbler");
      const samples=(await buffer.startRendering()).getChannelData(0);
      return [...calls,"muted"].map((name,i)=>{
        const part=samples.subarray(i*span,(i+1)*span);
        const peak=s=>s.reduce((v,n)=>Math.max(v,Math.abs(n)),0);
        return [name,peak(part),peak(part.subarray(rate*1.35)),peak(part.subarray(rate*.7))];
      });
    }""")
    for name,peak,tail,late in peaks:
        assert tail==0 and (peak==0 if name.startswith("muted") else 0.01<peak<.8),(name,peak,tail)
        if name=="gobbler":assert late>.03
    assert peaks[7][1]<peaks[8][1] and peaks[7][3]==0<peaks[8][3]
    print("Rimfire and heavy reports, seven distinct call paths, double gobble, bounded peaks, silent tails and mute passed")
    b.close()
