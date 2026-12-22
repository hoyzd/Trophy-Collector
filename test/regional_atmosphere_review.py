"""Actual Chromium WebAudio offline render and Three lighting QA.
Eight actual existing fields plus clearly labelled 20-color probes;
optional expansion field mode requires the real expansion terrain branch.
Software browser evidence, not physical-device or live-hunt verification.
"""
import base64
import hashlib
import io
import json
import math
import os
from pathlib import Path
import wave
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

IDS=["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve","ohio","colorado","florida","brazil","canada","texas","alaska","australian-outback","montana","siberia","louisiana","new-zealand","himalayas"]
out=Path(os.getenv("ATMOSPHERE_REVIEW_DIR","regional-atmosphere-review"))
out.mkdir(parents=True,exist_ok=True)
expansion=os.getenv("EXPANSION_ATMOSPHERE_QA")=="1"
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,device_scale_factor=1,service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    result=page.evaluate("""async({ids,expansion})=>{
      const T=await import('./vendor/three.module.min.js');
      const {world,light}=await import('./src/world.js');
      const {ohioWorld}=await import('./src/ohioWorld.js');
      const {habitats}=await import('./src/landscape.js');
      const {conditions}=await import('./src/farm.js');
      const {visitorWeather}=await import('./src/v4Habitat.js');
      const assets=await import('./src/assets.js');
      const ohioAssets=await assets.loadOhio();
      const expansionScenery=expansion?await assets.loadExpansionScenery():undefined;
      if(expansion&&!["litter","pine-card-1","pine-card-2","pine-card-3","mature-pine-1","mature-pine-2","sabal-palm-card","red-mangrove-card","bald-cypress-card","amazon-kapok-card","cypress-bark","kapok-bark"].every(k=>expansionScenery[k]))throw Error("missing original source-backed scenery");
      if(!ohioAssets.tree||!ohioAssets.sky||!ohioAssets.straw)throw Error("missing Ohio source-backed scenery");
      const {randomStream}=await import('./src/dna.js');
      const {regionalAmbientFrame,regionalSoundEnvironment,scheduleRegionalAmbientFrame,regionalLighting,applyRegionalLighting}=await import('./src/v4RegionalAtmosphere.js');
      const sky={weather:"Clear",wind:2,phase:"Day",precipitation:null,season:"Summer",light:.86,fog:1.0};
      const listener={x:0,z:0,yaw:0};
      const audio=[];const fixture={water:(x,z)=>Math.hypot(x-6,z+8)<1.5,obstacles:[]};
      const env=regionalSoundEnvironment(fixture,listener);if(!env?.water)throw Error("fixture water not sampled");
      const sr=24000,encode=bytes=>{let s="";for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s);};
      const scenarios=ids.map(id=>({id,scenario:id,sky,env}));
      scenarios.push({id:"florida",scenario:"florida-night-wet",sky:{...sky,phase:"Night"},env},
        {id:"florida",scenario:"florida-rain-wet",sky:{...sky,weather:"Rain",precipitation:"Rain"},env},
        {id:"florida",scenario:"florida-dry",sky,env:{...env,water:null,waterDistance:null}},
        {id:"himalayas",scenario:"himalayas-snow",sky:{...sky,phase:"Dusk",weather:"Snow",precipitation:"Snow",season:"Winter"},env});
      async function renderAudio({id,scenario,sky:weather,env:soundEnv,listener:ear=listener}){
        const ctx=new OfflineAudioContext(2,sr*5,sr),noise=ctx.createBuffer(1,sr,sr),rng=randomStream("regional-review-noise");
        const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=rng()*2-1;
        const plans=[],windGains=[];
        for(const t of [0,1.2,2.4,3.6]){
          const frame=regionalAmbientFrame(id,weather,ear,soundEnv,t,"qa-ambient");
          plans.push(frame.layers.map(l=>l.kind));windGains.push(frame.layers.find(l=>l.kind==="wind")?.gain??0);scheduleRegionalAmbientFrame(ctx,noise,frame,{at:t});
        }
        const rendered=await ctx.startRendering(),channels=[rendered.getChannelData(0),rendered.getChannelData(1)],samples=new Int16Array(sr*5*2);
        let peak=0,energy=0,stereo=0;
        for(let i=0;i<channels[0].length;i++){
          for(let c=0;c<2;c++){const v=channels[c][i];peak=Math.max(peak,Math.abs(v));energy+=v*v;samples[i*2+c]=Math.round(Math.max(-1,Math.min(1,v))*32767);}
          stereo+=(channels[0][i]-channels[1][i])**2;
        }
        audio.push({id,scenario,peak,rms:Math.sqrt(energy/samples.length),stereo:Math.sqrt(stereo/channels[0].length),plans,environment:soundEnv,weather:weather.weather,phase:weather.phase,windGains,pcm:encode(new Uint8Array(samples.buffer))});
      }
      for(const scenario of scenarios)await renderAudio(scenario);
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(422,195,false);const camera=new T.PerspectiveCamera(43,422/195,.025,180);
      const capture=()=>renderer.domElement.toDataURL("image/png");
      const pixels=()=>{const c=document.createElement("canvas");c.width=422;c.height=195;const x=c.getContext("2d");x.drawImage(renderer.domElement,0,0);return x.getImageData(0,0,422,195).data;};
      const compare=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>20)n++;return n;};
      const visual=[];
      function render(scene,id,kind,weather=sky){
        scene.updateMatrixWorld(true);renderer.render(scene,camera);renderer.getContext().finish();const a=pixels();
        const frame=regionalLighting(id,weather),ints=[scene.children.find(o=>o.isHemisphereLight).intensity,scene.children.find(o=>o.isDirectionalLight).intensity,scene.fog.density];
        if(!applyRegionalLighting(scene,frame))throw Error("lighting composition rejected "+id);
        renderer.render(scene,camera);renderer.getContext().finish();const b=pixels(),day=capture();
        const night=regionalLighting(id,{...weather,phase:weather.phase==="Night"?"Day":"Night"});
        if(!applyRegionalLighting(scene,night))throw Error("night color rejected");
        renderer.render(scene,camera);renderer.getContext().finish();const c=pixels();
        const after=[scene.children.find(o=>o.isHemisphereLight).intensity,scene.children.find(o=>o.isDirectionalLight).intensity,scene.fog.density];
        visual.push({id,kind,changed:compare(a,b),phaseChanged:compare(b,c),sameAuthority:JSON.stringify(ints)===JSON.stringify(after),image:day});
      }
      for(const [slot,id] of ids.entries()){
        const probe=new T.Scene();light(probe);probe.fog=new T.FogExp2(0xf0e7c7,.015);probe.background=new T.Color(0xcdd9de);
        const terrain=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:0x9a916f,roughness:.9}));terrain.rotation.x=-Math.PI/2;probe.add(terrain);
        const mat=new T.MeshStandardMaterial({color:0x728a58,roughness:.84});
        for(const [x,z] of [[-3,-12],[2,-16],[0,-25],[8,-32]]){const rock=new T.Mesh(new T.IcosahedronGeometry(1.7,2),mat);rock.position.set(x,1.2,z);probe.add(rock);}
        camera.position.set(0,1.7,0);camera.rotation.set(-.07,0,0);render(probe,id,"controlled-palette-probe");
        if(slot===7){
          const actual=new T.Scene(),w={key:"6".repeat(32),seconds:12,farm:{site:0,plots:habitats.map(()=>({}))}};
          const base=ohioWorld(actual,w,ohioAssets);base();camera.position.set(0,base.height(0,0)+1.46,0);camera.rotation.set(-.039,0,0);
          const weather=conditions(w);render(actual,id,"actual-field",weather);
          const fieldEnv=regionalSoundEnvironment({water:base.water,obstacles:base.ragdollObstacles(w.farm.site)},listener);
          await renderAudio({id,scenario:"actual-field-"+id,sky:weather,env:fieldEnv});
        }else if(slot<7||expansion&&slot>=8){
          const actual=new T.Scene();const field=slot<7?null:{id,site:0};
          const base=world(actual,slot,0,false,slot>=8?expansionScenery:undefined,true,field);
          if(!base?.habitat)throw Error("real terrain unavailable "+id);
          camera.position.set(0,1.46,0);camera.rotation.set(-.039,0,0);
          const weather=visitorWeather(slot,"6".repeat(32),12,5);
          if(!weather)throw Error("missing existing actual sky "+id);
          base.setWeather(weather);base(1,[]);
          render(actual,id,"actual-field",weather);
          const fieldEnv=regionalSoundEnvironment(base,listener);
          await renderAudio({id,scenario:"actual-field-"+id,sky:weather,env:fieldEnv});
          if(id==="west-congo"){
            // Real dense physical cover, not a fabricated wet/cover flag.
            let sheltered=null;
            for(let z=-8;z>-base.habitat.far+3;z-=4)for(let x=-base.habitat.half+3;x<base.habitat.half-3;x+=4){
              if(base.water(x,z)||base.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+1.25))continue;
              const ear={x,z,yaw:0},env=regionalSoundEnvironment(base,ear);
              if(!sheltered||env.cover>sheltered.env.cover)sheltered={ear,env};
            }
            if(!sheltered||sheltered.env.cover<=fieldEnv.cover)throw Error("no real dense-cover fixture");
            await renderAudio({id,scenario:"actual-covered-field-"+id,sky:weather,env:sheltered.env,listener:sheltered.ear});
          }
        }
      }
      renderer.dispose();return {audio,visual,environment:env};
    }""",{"ids":IDS,"expansion":expansion})
    browser.close()
assert not errors,errors
audio=result["audio"];visual=result["visual"]
digests=set()
for row in audio:
    pcm=base64.b64decode(row.pop("pcm"));digest=hashlib.sha256(pcm).hexdigest()
    assert 0.0001<row["rms"]<.15 and 0.001<row["peak"]<.6,row
    # Controlled clips must be unique. The actual field can legitimately
    # have the very same environmental input and identical PCM.
    if not row["scenario"].startswith("actual-"):
        assert digest not in digests and row["stereo"]>0.0001,row
        digests.add(digest)
    file=out/(row["scenario"]+".wav")
    with wave.open(str(file),"wb") as wav:
        wav.setnchannels(2);wav.setsampwidth(2);wav.setframerate(24000);wav.writeframes(pcm)
    row["pcmSha256"]=digest;row["file"]=file.name
for row in visual:
    png=base64.b64decode(row.pop("image").split(",",1)[1])
    file=out/(row["kind"]+"-"+row["id"]+".png")
    file.write_bytes(png);row["file"]=file.name
    assert row["sameAuthority"] and row["changed"]>100 and row["phaseChanged"]>100,row
for kind in ["controlled-palette-probe","actual-field"]:
    rows=[r for r in visual if r["kind"]==kind]
    if not rows:continue
    cols=4;tw,th=211,97
    sheet=Image.new("RGB",(cols*tw,math.ceil(len(rows)/cols)*(th+21)),"#1d251c")
    draw=ImageDraw.Draw(sheet)
    for i,row in enumerate(rows):
        x=(i%cols)*tw;y=(i//cols)*(th+21)
        with Image.open(out/row["file"]) as im:sheet.paste(im.resize((tw,th),Image.Resampling.LANCZOS),(x,y))
        draw.text((x+4,y+th+3),row["id"],fill="#ede6d1")
    sheet.save(out/(kind+"-sheet.jpg"),quality=90)
(out/"review.json").write_text(json.dumps({"audio":audio,"visual":visual,"environment":result["environment"],"expansionFieldMode":expansion},indent=2))
assert len(audio)==(45 if expansion else 33) and len(visual)==(40 if expansion else 28)
by_scenario={row["scenario"]:row for row in audio}
kinds=lambda n:set(sum(by_scenario[n]["plans"],[]))
assert "water" in kinds("florida") and "water" not in kinds("florida-dry")
assert "rain" in kinds("florida-rain-wet") and "snow" in kinds("himalayas-snow")
assert by_scenario["florida-rain-wet"]["rms"]>by_scenario["florida"]["rms"]>by_scenario["florida-dry"]["rms"]
assert by_scenario["florida-night-wet"]["pcmSha256"]!=by_scenario["florida"]["pcmSha256"]
open_field=by_scenario["actual-field-west-congo"]
covered_field=by_scenario["actual-covered-field-west-congo"]
assert covered_field["environment"]["cover"]>open_field["environment"]["cover"]
assert covered_field["windGains"][0]<open_field["windGains"][0]
assert covered_field["pcmSha256"]!=open_field["pcmSha256"]
print(f"Rendered {len(audio)} actual WebAudio clips (24 controlled, {len(audio)-24} real-field inputs), {len(visual)} actual Three palette/field checks.")
