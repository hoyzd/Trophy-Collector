let ctx, noise;
export function enable() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    let data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  ctx.resume();
}
export function sound(kind,volume=1,size=1,type,pan=0) {
  if (!ctx || localStorage.mute === "1") return;
  function note(freq, end, vol, dur, delay = 0, hiss = false) {
    let src = hiss ? ctx.createBufferSource() : ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + delay;
    if (hiss) src.buffer = noise;
    else {
      src.frequency.value = freq;
      src.frequency.exponentialRampToValueAtTime(end, t + dur);
    }
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(gain);
    if(ctx.createStereoPanner&&Number.isFinite(pan)&&pan!==0){const stereo=ctx.createStereoPanner();stereo.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(stereo).connect(ctx.destination)}else gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + dur);
  }
  if(kind==="bell"){
    for(const [pitch,gain,decay] of [[558,.081,.81],[852,.041,.55],[1617,.023,.31],[2250,.014,.23]]){
      note(pitch,pitch*.997,gain*volume,decay);
      note(pitch,pitch*.996,gain*volume*.39,decay*.54,.17);
    }
    return;
  }
  if (kind === "win")
    [440, 554, 659, 880].forEach((f, i) => note(f, f, 0.11, 0.68, i * 0.102));
  if(kind==="archery"){
    // Original arcade audio cue, intentionally distinct from firearm reports.
    note(440,180,.075*volume,.105);
    note(0,0,.028*volume,.06,0,true);
    if(type==="crossbow")note(270,95,.045*volume,.07,.025);
    return;
  }
  if (kind === "fire" || kind === "quiet") {
    let q = kind === "quiet";
    const level=q?.23:1;
    if(type==="rimfire"){
      note(340,88,.25*level,.115);
      note(0,0,.31*level,.18,0,true);
      return;
    }
    if(type==="sporting"){
      note(133,33,.32,.55);
      note(0,0,.4,.43,0,true);
      note(630,191,.058,.1,.13);
      note(0,0,.075,.09,.18,true);
      return;
    }
    if(type==="heavy"){
      note(114,24,.35*level,.89);
      note(0,0,.41*level,.66,0,true);
      note(72,29,.14*level,.58,.095);
      return;
    }
    note(160, 31, q ? 0.12 : 0.6, q ? 0.22 : 0.64);
    note(0, 0, q ? 0.09 : 0.68, q ? 0.12 : 0.71, 0, true);
  }
  if (kind === "bird")
    for (let i = 0; i < 3; i++) note(1800, 3100, 0.018, 0.21, i * 0.27);
  if(kind==="step"||kind==="splash"){
    note(0,0,volume*(kind==="step"?.038:.08),kind==="step"?.09:.27,0,true);
    note(120/size,54,volume*.041,.11);
  }
  // Brief, synthesized blind cues. A continuous pitch curve gives a
  // trill one oscillator per voice instead of a node for each pulse.
  if(kind==="call" && ["hen","gobbler","distress","coyote","fox","bucket"].includes(type)){
    const drift=.96+Math.random()*.08;
    function voice(start,duration,pitches,level){
      const src=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime+start;
      src.type="triangle";
      src.frequency.setValueCurveAtTime(Float32Array.from(pitches,n=>n*drift),at,duration);
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(volume*level,at+.02);
      gain.gain.linearRampToValueAtTime(volume*level*.72,at+duration*.62);
      gain.gain.linearRampToValueAtTime(0,at+duration);
      src.connect(gain).connect(ctx.destination);
      src.start(at);
      src.stop(at+duration);
    }
    if(type==="gobbler"){
      const trill=[290,450,186,395,160,335,159,315,140,275,135,259,126,232,121];
      for(const start of [0,.66]){
        voice(start,.54,trill,.089);
        voice(start+.015,.55,trill.map(n=>n*2.04),.038);
        note(0,0,.023*volume,.31,start,true);
      }
    }else if(type==="hen"){
      for(const start of [0,.29,.57])voice(start,.2,[710,1040,890,486,414],.055);
    }else if(type==="bucket"){
      for(const start of [0,.15,.46,.59]){
        note(0,0,.072*volume,.12,start,true);
        for(const hz of [370,886,1920])note(hz,hz*.991,.033*volume,.34,start);
      }
    }else if(type==="distress"){
      for(const start of [0,.36])voice(start,.31,[560,1170,1040,1100,900,530],.048);
    }else if(type==="coyote"){
      voice(0,.18,[370,700,442],.07);
      voice(.24,.96,[360,610,695,713,680,655,614,433],.059);
    }else{
      voice(0,.26,[438,920,674,254],.069);
      note(0,0,.047*volume,.24,0,true);
    }
    return;
  }
  if(kind==="call" && type==="elk"){
    const base=419*size;
    note(base*.48,base,.07*volume,.34);
    note(base,base*1.37,.082*volume,.47,.19);
    note(base*1.34,base*.54,.055*volume,.54,.53);
    return;
  }
  if(kind==="call"){
    const pitch=({mane:90,cat:270,deer:147,elephant:820,bird:540,croc:72,pig:128,bull:115})[type]||205;
    const base=pitch*(.9+Math.random()*.25)/size;
    if(["cat","mane","pig","bull"].includes(type))note(0,0,.032*volume,.34,0,true);
    note(base,base*.71,.062*volume,.62);
    note(base*2,base*1.49,.028*volume,.46,.07);
  }
  if (kind === "reload")
    for (let t of [0, 0.53, 1.09]) note(0, 0, 0.18, 0.114, t, true);
}

// Short overlapping filtered gusts. Each source stops on its own when
// simulation ticks stop (pause, map, inspection or leaving the hunt).
export function outdoors(creek,time) {
  if(!ctx || localStorage.mute==="1")return;
  const layer=(frequency,level)=>{
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    const now=ctx.currentTime;
    src.buffer=noise;
    src.loop=true;
    filter.type="bandpass";
    filter.frequency.value=frequency;
    filter.Q.value=.55;
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(level,now+.52);
    gain.gain.linearRampToValueAtTime(0,now+1.36);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now,Math.random());
    src.stop(now+1.37);
  };
  layer(320+130*Math.sin(time),.044);
  if(creek)layer(1400+220*Math.cos(time*2),.032);
}
