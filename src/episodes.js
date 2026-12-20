import {crown,loft} from "./anatomy.js";
import {genetics} from "./genetics.js";
import * as T from "../vendor/three.module.min.js";
import {loadCanid,onTrail,scragg,silver} from "./canid.js";
import {builds as antelopes} from "./buck/antelope.js";
import {formation} from "./trophy.js";
import {regions} from "./game.js";
import {progress,champion} from "./story.js";
import {habitat} from "./population.js";
import {ohio,locations} from "./farm.js";
import {plan} from "./free.js";
import {rangeAt} from "./landscape.js";
import {farmPose} from "./buck/field.js";
import {shadow} from "./world.js";
import {pursuit,whiteBuck} from "./whiteGhost.js";
import {loadAsset} from "./assets.js";
import {pose} from "./motion.js";
import {sound} from "./audio.js";

export function assignment(s,c){
  const a=s.freeHunt,{entry,index:slot,stage}=progress(a,c);
  if(stage!==1 && stage!==3)return;
  if(c===ohio&&slot===4&&stage===3){
    const h=pursuit(s);
    if(h)h.fromBoard=true;
    return h;
  }
  const survey=stage===1;
  const base={regional:true,c,slot,survey,entry,gun:a.gun,minimum:0,count:1,
    title:survey?"Field survey":entry.name,time:survey?100:72};
  if(c!==ohio){
    const animal=regions[c].find(r=>r.name===entry.animal);
    // Frame the whole trophy for identification, including long horn tips.
    const framing=entry.sign==="echo"?{distance:24,glass:3}:
      entry.sign==="mud"?{distance:20,glass:3}:
      entry.sign==="tines"?{distance:27,glass:3}:
      entry.sign==="collar"?{distance:15,glass:3}:
      entry.sign==="bell"?{distance:18,glass:3}:
      animal.name==="Wildebeest"?{distance:21,glass:3}:
      animal.name==="Warthog"?{distance:15,glass:3}:
      animal.name==="Zebra"?{distance:22,glass:2}:
      animal.type==="elephant"?{distance:26,glass:2}:
      antelopes[animal.name]&&(animal.name==="Eland"||["twist","spear"].includes(animal.type))?{distance:24,glass:2}:
      animal.name==="Duiker"?{distance:15,glass:3}:
      antelopes[animal.name]?{distance:20,glass:3}:undefined;
    const sighting=entry.sign==="echo"?"That lower call is Last Echo. The other bull’s already backing out.":
      entry.sign==="mud"?"There he is, right above the prints. Watch him leave the bank.":
      entry.sign==="tines"?"Same dark ridge on the tine. Dad was right about this pass.":
      entry.sign==="shed"?"There’s that fork. Watch him slip past the stand.":
      entry.clearLane?"There he goes. Downhill, just as Dad drew him.":
      entry.sign==="collar"?"There! God, I thought we’d lost him. Look at him move.":
      entry.sign==="bell"?"That’s our bell. Easy. He’s looking straight at us.":
      animal.name==="Wildebeest"?"That red strap’s ours. Watch his horn!":
      animal.name==="Warthog"?"Watch him dig. Hell of a shovel on that face.":
      animal.name==="Zebra"?"See the fork in his stripe? Watch his ears. The others take their cue from him.":
      animal.name==="Duiker"?"There’s the fruit thief. Watch that black tuft disappear into the leaves.":
      animal.name==="Eland"?"Black from nose to tail. That old bull knows every stop on the salt run.":
      animal.type==="elephant"?(c===2?
      "She's testing the wind. My brother followed her tracks out of that flood.":
      "See him reach? My mother used to stop right here and wait for him to pass."):undefined;
    const band=survey&&animal.name==="Zebra";
    const clearLane=entry.clearLane&&!survey;
    const echo=survey&&entry.sign==="echo";
    const guestProfile=clearLane?genetics(animal,"bb7126e329ace10b2c9bc057d1ab6307",0,false,{sex:"Female",months:54}):echo?genetics(animal,"c4f91c1221fd4a52bac0fac3fe4cc629",0,false,{months:62}):undefined;
    return {...base,animal,framing,sighting,band,clearLane,echo,guestProfile,guests:band?[animal,animal]:clearLane||echo?[animal]:undefined,i:[0,4,8,3,10][slot],boss:!survey,
      profile:survey&&!entry.channel&&!framing&&entry.sign!=="shed"?null:champion(animal,c,slot),hp:Math.round(55+animal.size*23),pay:0};
  }
  const kit=["scope2","scope1","range2","range1","tripod1"].filter(id=>a.stock[id] &&
    (!id.endsWith("1")||!a.stock[id.slice(0,-1)+"2"]));
  const h=plan(s,"ohio",kit,a.gun);
  if(!h)return;
  if(survey){
    const w=habitat(a,c,regions[c]);
    w.farm.site=entry.site;
    return {...h,...base,time:Infinity};
  }
  const hide={seconds:[273,348,286,335][slot],key:"3".repeat(32),ground:[],sheds:[],
    regions:{[c]:{Whitetail:[]}},farm:{site:entry.site,plots:locations.map(()=>({log:[],blind:true}))}};
  return {...h,...base,hide};
}

// Fixed blind illustrations occupy a single sight line. A transparency
// mask rejects rays through gaps in the fan, legs and background.
export async function stakeoutArt(h){
  if([scragg,silver].includes(h.entry.rig)){
    let timer;
    try{
      const asset=await Promise.race([loadCanid(),new Promise(resolve=>{timer=setTimeout(resolve,4500)})]);
      if(asset)return {asset};
    }catch(error){console.warn("Using illustrated stakeout",error)}
    finally{clearTimeout(timer)}
  }
  const map=await loadAsset("../story/"+h.entry.art+".webp");
  map.colorSpace=T.SRGBColorSpace;
  const {width,height}=map.image;
  const canvas=document.createElement("canvas");
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d");
  ctx.drawImage(map.image,0,0);
  const alpha=ctx.getImageData(0,0,width,height).data;
  return {map,solid:(u,v)=>{
    const x=Math.min(width-1,Math.floor(u*width)),y=Math.min(height-1,Math.floor((1-v)*height));
    return alpha[4*(x+y*width)+3]>110;
  }};
}
export function stakeout(h,scene,camera,terrain,el,notify,end){
  const i=h.slot,{map,solid}=h.plate;
  // Follow the dry bank on the far side, keeping the old illustrated sight line.
  const fox=h.plate.asset&&h.entry.rig===silver;
  const distance=fox?18.5:[16,21,16,20][i],x=fox?-.39:[-.25,.46,-.34,.7][i],height=[1.13,.97,.65,1.4][i];
  const actor=h.plate.asset?onTrail(h.plate.asset,x,-distance,terrain.height,h.entry.rig):null;
  const width=actor?(fox?1.08:1.44):height*map.image.width/map.image.height;
  const base=terrain.height(x,-distance);
  const plate=actor?.root??new T.Mesh(new T.PlaneGeometry(width,height),
    new T.MeshBasicMaterial({map,alphaTest:.43,color:0xe1d9ca}));
  if(!actor)plate.position.set(x,base+height*.5,-distance);
  if(actor)el.dataset.rig=h.entry.rig;
  const shadow=new T.Mesh(new T.CircleGeometry(1,16),new T.MeshBasicMaterial({color:0x251f16,transparent:true,opacity:.42}));
  shadow.rotation.x=-Math.PI/2;
  shadow.scale.set(width*.44,.15,1);
  shadow.position.set(x,base+.018,-distance);
  plate.visible=shadow.visible=false;
  scene.add(plate,shadow);
  const call=el.querySelector("#lure");
  const delay=[2.7,1.35,.8,1.9][i],hold=[1,.65,2,.8][i];
  let wait=i===2?delay:null,elapsed=0,still=0,confirmedAt=null;
  call.hidden=i===2;
  call.textContent=["Hen call","Distress call","","Bucket"][i];
  function lure(){
    if(wait!==null)return end("Too much noise. The trail went quiet.");
    wait=delay;
    sound("call",1,1,["hen","distress",null,"bucket"][i]);
    notify("Stay still · Watch the clearing");
  }
  function contact(ray){
    if(!plate.visible)return;
    const hit=actor?actor.hit(ray):ray.intersectObject(plate)[0];
    if(hit && (actor||solid(hit.uv.x,hit.uv.y))&&!terrain.blocked(ray,hit.distance))return hit;
  }
  let fallTime,scanTime=0,onTarget=false;
  return {lure,distance,aim:base+height*.55,contact,
    down(){fallTime=0;call.hidden=true},
    update(dt,ray,glass){
      if(fallTime!==undefined){
        actor.settle(fallTime+=dt,dt);
        return "Recovered";
      }
      if(wait===null)return "Call once";
      if(wait>0){
        wait-=dt;
        if(wait>0)return "Listen";
        plate.visible=shadow.visible=true;
        sound("call",.68,1,["gobbler","coyote","fox","pig"][i]);
        notify(["Double gobble","A distant yip","A sharp bark","Grunting"][i]+" · Glass the clearing");
      }
      elapsed+=dt;
      if(actor){
        actor.move(elapsed,dt);
        shadow.position.set(plate.position.x,plate.position.y+.01,plate.position.z);
      }
      const remaining=(actor?19:[28,17,26,26][i])-elapsed;
      if(remaining<=0){end("The trail went quiet");return ""}
      // Binocular feedback can sample the moving coat at 12 Hz.
      // Firing always casts a fresh, full-precision ray.
      if(!glass){scanTime=0;onTarget=false}
      else if(!actor||(scanTime-=dt)<=0){
        onTarget=!!contact(ray);
        scanTime=1/12;
      }
      const hit=onTarget;
      if(!h.confirmed){
        still=glass&&hit?still+dt:0;
        if(still>=hold){
          h.confirmed=true;confirmedAt=elapsed;
          notify(i===3?"Wait for the signal":"Identity confirmed");
        }
      }
      const status=h.confirmed?(i===3&&elapsed-confirmedAt<2?"Wait":"Clear"):
        glass&&hit?Math.floor(100*still/hold)+"%":"Scan";
      el.querySelector("#inspection").textContent=glass?
        hit?h.entry.name+" · "+(h.confirmed?"Confirmed":"Hold steady"):"Center the animal":"";
      h.clear=status==="Clear";
      return status+" · "+Math.ceil(remaining)+"s";
    },
    dispose(){
      if(actor){scene.remove(plate);actor.dispose()}
      for(const item of actor?[shadow]:[plate,shadow]){
        scene.remove(item);item.geometry.dispose();item.material.dispose();
      }
    }
  };
}

function recording(el,finish,label){
  const view=document.createElement("div");
  view.className="recording";
  view.innerHTML=`<span>● ${label}</span><time></time><button>Skip ›</button>`;
  el.classList.remove("glassing","scoped");
  el.classList.add("cutaway");
  el.append(view);
  view.querySelector("button").onclick=finish;
  const time=view.querySelector("time");
  return {view,time};
}

// Reuse the sighted deer's live rig on the ridge camera. Only the local
// playback clock and route advance. The hunt still owns and disposes it.
export function ridgeFilm(h,target,scene,camera,height,el,finish){
  const site=h.entry.site,depth=rangeAt(site,0);
  const trip={site,dir:-1,lane:0,span:8,stop:1.24,start:(1.24-8)/3.3,
    speed:3.3,wait:2.15,ate:true};
  const deer={...target,record:{trip},walking:0,running:0,watching:0};
  const clock={seconds:0,farm:{site}},silent={step(){}};
  const dog=onTrail(h.plate.asset,.06,1-depth,height,scragg);
  const shade=shadow(scene);
  shade.scale.set(.68,.18,1);
  scene.add(dog.root);
  const {view,time}=recording(el,finish,"CAM 02 · SOUTH RIDGE");
  const range=10;
  camera.position.set(0,height(0,-depth)+1.16,range-depth);
  let alerted=false;
  return {
    draw(dt){
      const t=clock.seconds+=dt;
      time.textContent="00:0"+t.toFixed(1);
      if(t>.93&&!alerted){
        alerted=true;
        trip.ate=false;
        trip.alertUntil=2.2;
        sound("call",.58,1,"coyote");
      }
      farmPose(deer,clock,dt,silent,t,height);
      dog.move(t<5.5?t:17+t-5.5,dt);
      shade.position.copy(dog.root.position);
      shade.position.y+=.012;
      const close=T.MathUtils.smoothstep(t,2.5,4.4);
      camera.lookAt(-.43+.49*close,.92-.37*close,-depth+close);
      const width=6.5-3.35*close;
      camera.fov=2*Math.atan(Math.max(width/camera.aspect,2.8-1.12*close)/(2*(range-close)))*180/Math.PI;
      camera.updateProjectionMatrix();
      return t>=6.7;
    },
    dispose(){
      scene.remove(dog.root,shade);
      dog.dispose();
      shade.geometry.dispose();shade.material.dispose();
      view.remove();
    }
  };
}

// A short trail-camera recording after a successful survey. This actor
// lives only in the render scene, outside the herd, ray targets and save.
export function crossingFilm(h,scene,camera,height,el,finish){
  const genes=whiteBuck(),distance=rangeAt(h.entry.site,.4);
  const trip={site:h.entry.site,dir:-1,span:6,lane:.4,stop:0,start:0,speed:3.2,wait:.85,alertUntil:5};
  const actor={...h.build(scene,h.species[0],false,genes),genes,shadow:shadow(scene),phase:0,record:{trip}};
  const clock={seconds:0,farm:{site:trip.site}},silent={step(){}};
  const {view,time}=recording(el,finish,"CAM 01 · SOUTH DITCH");
  // Place the trail camera beyond the cut corn on the low edge of the bank.
  camera.position.set(0,height(0,-distance)+1.12,-23);
  const depth=distance+camera.position.z;
  camera.rotation.set(0,0,0);
  return {
    draw(dt){
      clock.seconds+=dt;
      const t=clock.seconds;
      time.textContent="00:0"+t.toFixed(1);
      camera.fov=2*Math.atan(4.5/(camera.aspect*depth))*180/Math.PI;
      camera.updateProjectionMatrix();
      farmPose(actor,clock,dt,silent,t,height);
      return t>2*trip.span/trip.speed+trip.wait;
    },
    dispose(){
      scene.remove(actor.root,actor.shadow);
      actor.dispose();
      actor.shadow.geometry.dispose();
      actor.shadow.material.dispose();
      view.remove();
    }
  };
}

// A protected visitor to the resident herd. It never enters the firearm
// target list, the persistent deer roster or the reward pipeline.
export function creekWatch(asset,scene,terrain){
  const fox=onTrail(asset,-.39,-18.5,terrain.height,silver),shade=shadow(scene);
  scene.add(fox.root);
  shade.scale.set(.48,.14,1);
  let age=0,focus=0;
  return {
    move(dt,found){
      age=found?Math.max(17,age)+dt:Math.min(6,age+dt);
      fox.move(age,dt);
      shade.position.copy(fox.root.position);
      shade.position.y+=.012;
    },
    watch(ray,nearest){
      const contact=fox.hit(ray);
      if(!contact||contact.distance>=nearest||terrain.blocked(ray,contact.distance))focus=0;
      else focus++;
      return focus;
    },
    reset(){focus=0},
    dispose(){
      scene.remove(fox.root,shade);
      shade.geometry.dispose();shade.material.dispose();fox.dispose();
    }
  };
}

// A closed route through the existing delta pool. The animal resurfaces on
// each pass. Keep the wake in world space when the body slips underwater.
// The same marked animal approaches the ferry landing in the dedicated
// hunt. Only hand off to ordinary movement once all four feet reach land.
export const landing={x:-.28,z:-14.65};
export function channelWatch(scene,a,approach=false){
  const waterline=.012;
  // Keep the shared dry material intact for later hunts and inspection.
  const skin=a.torso?.material,wet=skin?.clone();
  if(wet){
    wet.color.multiplyScalar(.53);
    wet.roughness=.34;
    a.root.traverse(o=>{if(o.material===skin)o.material=wet});
  }
  const wake=new T.Group();
  scene.add(wake);
  const rings=new T.RingGeometry(.91,1,40);
  for(let i=0;i<5;i++){
    const ring=new T.Mesh(rings,new T.MeshBasicMaterial({
      transparent:true,color:0xe0f4db,depthWrite:false
    }));
    ring.rotation.x=-Math.PI/2;
    wake.add(ring);
  }
  const path=(p,t)=>p.set(3.8*Math.cos(t*.265),waterline+.009,-21.5+1.6*Math.sin(t*.265));
  let time=0,dive,held=0,ashore=false;
  const duration=5.6;
  const smooth=T.MathUtils.smoothstep;
  function shore(p,t){
    const u=Math.min(1,Math.max(0,t/duration));
    // Arc toward the near bank, then turn across it.
    return p.set(landing.x-3.5*(1-u*u),waterline+.009,landing.z-7.5*(1-u)**2);
  }
  function emerge(dt){
    const p=shore(a.root.position,time), u=Math.min(1,time/duration);
    const push=smooth(p.z,-18.6,-16.4);
    const dry=smooth(p.z,-18.1,-15.9);
    const speed=Math.hypot(7*u,15*(1-u))/duration;
    const yaw=Math.atan2(-15*(1-u),7*u);
    a.root.rotation.y=yaw;
    // Solve terrestrial legs in the level bank frame before submerging
    // the body. Blend the outer joints out of the swimming posture.
    p.y=0;
    pose(a,dt,speed*push*(1-smooth(u,.92,1)));
    const wave=Math.sin(5*time);
    const lift=.12*Math.sin(Math.PI*push);
    a.body.rotation.z=lift;
    a.neck.rotation.z=.065*(1-dry);
    a.tail.rotation.y=wave*(.39-.31*dry);
    for(const leg of a.legs){
      leg.rotation.x=-leg.side*1.12*(1-push);
      leg.rotation.z=T.MathUtils.lerp(-.65+.18*wave*leg.side*leg.front,leg.rotation.z,push);
    }
    p.y=a.root.scale.x*(1-dry)*(-.285+.012*wave);
    a.shadow.visible=dry>.5;
    a.shadow.position.set(p.x,.022,p.z);
    a.shadow.scale.set(a.root.scale.x*dry,a.root.scale.x*.32*dry,1);
    a.shadow.rotation.z=yaw;
    wake.children.forEach((ring,i)=>{
      const age=(time*.68+i/5)%1;
      const at=shore(ring.position,time-age*1.44);
      ring.scale.setScalar(.34+age*.93);
      ring.material.opacity=(1-age)*.72*(1-smooth(at.z,-18.4,-17.1));
    });
    if(wet){
      wet.color.copy(skin.color).multiplyScalar(.53+.47*dry);
      wet.roughness=T.MathUtils.lerp(.34,skin.roughness,dry);
    }
    if(u===1){
      ashore=true;
      wake.visible=false;
      a.mode="watch";
      a.timer=9;
    }
  }
  return {
    get ashore(){return ashore},
    move(dt){
      if(ashore)return;
      time+=dt;
      if(approach)return emerge(dt);
      const u=time*.265;
      const out=dive===undefined?0:time-dive;
      const surf=T.MathUtils.smoothstep(Math.abs(Math.sin(u)),.48,.8)*(1-T.MathUtils.smoothstep(out,.33,1.32));
      const p=path(a.root.position,time);
      p.y=waterline+a.root.scale.x*(-.67+.366*surf+.012*Math.sin(4*time));
      a.root.rotation.y=Math.atan2(-1.6*Math.cos(u),-3.8*Math.sin(u));
      a.body.rotation.z=-.12*Math.sin(Math.min(out,1.35)*Math.PI/1.35);
      a.tail.rotation.y=.34*Math.sin(time*4);
      a.neck.rotation.y=-.055*Math.sin(time*4);
      a.neck.rotation.z=.045*surf;
      for(const leg of a.legs){
        leg.rotation.x=-leg.side*1.12;
        leg.rotation.z=-.65+.18*Math.sin(time*4+leg.side*leg.front);
      }
      a.shadow.visible=false;
      a.root.visible=surf>.12;
      wake.children.forEach((ring,i)=>{
        const age=(time*.48+i/5)%1;
        path(ring.position,time-age*2);
        const size=.52+age*(1.55+Math.min(out,1)*.7);
        ring.scale.set(size,size*.92,1);
        ring.material.opacity=(1-age)*(.34+.56*surf);
      });
    },
    identify(target){
      if(approach)return ashore && target===a;
      held=target===a&&a.root.visible&&dive===undefined?held+1:0;
      if(held<3)return false;
      dive=time;
      return true;
    },
    accepts(actor,hit){
      return actor!==a||ashore||a.root.visible&&hit.point.y>waterline;
    },
    dispose(){
      if(wet){
        a.root.traverse(o=>{if(o.material===wet)o.material=skin});
        wet.dispose();
      }
      scene.remove(wake);
      rings.dispose();
      for(const ring of wake.children)ring.material.dispose();
    }
  };
}

// Stage feeding evidence at the actual grazing muzzle. Stamp one small
// instance batch onto the local ground and keep it out of hit testing.
export function feedingSign(scene,actor,kind,height){
  const fruit=kind==="fruit",clay=kind==="clay";
  const count=fruit?7:31;
  const batch=new T.InstancedMesh(
    new T.IcosahedronGeometry(1,fruit?1:0),
    new T.MeshStandardMaterial({roughness:fruit?.64:.91}),count);
  const origin=clay?actor.root.localToWorld(new T.Vector3(.84,0,0)):actor.head.localToWorld(new T.Vector3(fruit?.256:.292,-.047,0));
  const transform=new T.Object3D();
  function place(i,travel=0){
    if(clay){
      // Two furrows line up with the upper canines. The inner clods
      // scatter as the head jerks up, then settle on the actual slope.
      const side=i%2?1:-1;
      const x=origin.x+.046*(i%16-8)+travel*(.57+.19*Math.sin(i));
      const z=origin.z+side*(.18+.045*Math.sin(3*i)+travel*.46);
      const lift=travel*(1-travel)*(1.28+.74*Math.cos(i));
      const size=.043+.011*(i%4);
      transform.position.set(x,height(x,z)+.017+lift,z);
      transform.rotation.set(i,travel*7+i,i*.13);
      transform.scale.set(size*1.3,size*.71,size);
      transform.updateMatrix();
      batch.setMatrixAt(i,transform.matrix);
      return;
    }
    const scale=fruit?.094-.006*i:.045+.031*(i%4);
    const radius=fruit?Math.sqrt(i)*.41:i*.129;
    const x=origin.x+(fruit?Math.cos(4.14*i)*radius+travel:radius-.58);
    const z=origin.z+(fruit?Math.sin(4.14*i)*radius+travel*.33:Math.sin(i*2.5)*.28);
    transform.position.set(x,height(x,z)+(fruit?scale*.81:.012),z);
    transform.rotation.set(.12*i,1.3*i,-travel/scale);
    transform.scale.set(scale,fruit?scale*.94:scale*.48,scale);
    transform.updateMatrix();
    batch.setMatrixAt(i,transform.matrix);
  }
  for(let i=0;i<count;i++){
    place(i);
    batch.setColorAt(i,new T.Color(clay?[0x914428,0xb96435,0x793721][i%3]:fruit?[0xe39629,0x973711,0xb7511a][i%3]:i%3?0xe3d7c0:0xfff9ed));
  }
  scene.add(batch);
  let elapsed=0;
  return {
    update(dt,reduced){
      elapsed+=dt;
      if(clay){
        if(reduced)return;
        actor.mode=elapsed<1?"graze":elapsed<2.36?"alert":"flee";
        if(elapsed>1&&elapsed-dt<1.87){
          for(let i=4;i<13;i++)place(i,Math.min(1,(elapsed-1)/(.51+.07*(i%6))));
          batch.instanceMatrix.needsUpdate=true;
        }
        return;
      }
      if(fruit&&!reduced&&elapsed<1.95){
        const roll=T.MathUtils.smoothstep(elapsed,.64,1.8);
        place(0,roll*.93);
        batch.instanceMatrix.needsUpdate=true;
      }
      actor.mode=elapsed<1?"graze":elapsed<2.1?"alert":fruit?"flee":"walk";
    },
    dispose(){
      scene.remove(batch);
      batch.dispose();
      batch.geometry.dispose();
      batch.material.dispose();
    }
  };
}

// A lead cow's broken strap, caught on the near horn. Follow the measured
// arc until the bull shakes it free. The same cue works on the fallback.
export function strapSign(scene,actor,height){
  const path=formation(actor.spec,actor.genes,1)[0].path;
  const seat=new T.Vector3().fromArray(path[Math.floor(path.length*.75)]);
  const strap=new T.Group(),leather=new T.MeshStandardMaterial({color:0xc52c1b,roughness:.81});
  const loop=new T.Mesh(new T.TorusGeometry(.08,.024,7,16),leather);
  loop.rotation.x=Math.PI/2;
  const strip=new T.Mesh(new T.BoxGeometry(.087,.44,.028),leather);
  strip.position.set(.014,-.21,.067);
  strip.rotation.z=.07;
  const buckle=new T.Mesh(new T.TorusGeometry(.048,.011,6,8),new T.MeshStandardMaterial({color:0xffbd56,metalness:.26}));
  buckle.position.set(.029,-.436,.067);
  strap.add(loop,strip,buckle);
  scene.add(strap);
  let elapsed=0,origin;
  function hang(){
    strap.position.copy(actor.crownRoot.localToWorld(seat.clone()));
  }
  hang();
  return {
    pulse(t,reduced){
      if(origin)return;
      hang();
      strap.rotation.z=reduced?0:.072*Math.sin(t*4)+.39*Math.sin(elapsed*12)*Math.sin(elapsed*3);
    },
    update(dt,reduced){
      if(reduced)return;
      elapsed+=dt;
      if(elapsed<.96)return;
      origin??=strap.position.clone();
      const t=elapsed-.96;
      const x=origin.x+.95*Math.min(.87,t),z=origin.z+Math.min(.79,t);
      const spin=T.MathUtils.smoothstep(t,.04,.72);
      const floor=height(x,z)+.086;
      strap.position.set(x,Math.max(floor,origin.y+.87*t-4.9*t*t),z);
      strap.rotation.z=spin*Math.PI*.5;
      if(elapsed>2.1)actor.mode="walk";
    },
    dispose(){
      strap.removeFromParent();
      for(const o of strap.children)o.geometry.dispose();
      leather.dispose();
      buckle.material.dispose();
    }
  };
}

// The missing bell from Dust Bell. Release it from the turning mane once,
// then keep its landing independent of the departing lion's pose.
export function bellSign(scene,actor,height){
  const brass=new T.MeshStandardMaterial({color:0xffc54e,roughness:.42,metalness:.29,side:T.DoubleSide});
  const bell=new T.Group();
  const shell=new T.Mesh(new T.LatheGeometry([[.112,0],[.11,.016],[.079,.036],[.063,.146],[.036,.17],[0,.17]]
    .map(p=>new T.Vector2(...p)),14),brass);
  const loop=new T.Mesh(new T.TorusGeometry(.034,.009,6,12),brass);
  loop.position.y=.185;
  bell.add(shell,loop);
  const anchor=actor.bodyVersion==="lion-1"?actor.neck:actor.root;
  const local=anchor===actor.root?new T.Vector3(.61,.54,-.2):new T.Vector3(.36,-.24,-.22);
  anchor.add(bell);
  bell.position.copy(local);
  bell.rotation.z=.18;
  let elapsed=0,origin,landed=false;
  return {
    update(dt,reduced){
      elapsed+=dt;
      if(reduced||elapsed<.47)return;
      if(!origin){
        origin=bell.getWorldPosition(new T.Vector3());
        scene.attach(bell);
      }
      const t=elapsed-.47;
      const x=origin.x-.41*Math.min(.8,t),z=origin.z+.63*Math.min(.8,t);
      const floor=height(x,z)+.14;
      const y=origin.y+.43*t-4.9*t*t;
      if(y<=floor&&!landed){
        sound("bell",.87);
        landed=true;
      }
      bell.position.set(x,Math.max(floor,y),z);
      bell.rotation.z=Math.min(1.54,t*2.28);
      if(elapsed>1.8)actor.mode="flee";
    },
    dispose(){
      bell.removeFromParent();
      shell.geometry.dispose();loop.geometry.dispose();brass.dispose();
    }
  };
}

// Ground evidence uses the target’s own seeded antler geometry.
export function shedSign(scene,actor,height){
  const x=.35,z=-8.8;
  const rack=crown(scene,actor.spec,actor.genes,false,1);
  rack.scale.setScalar(.01);
  rack.rotation.set(1.42,-.28,.24);
  const box=new T.Box3().setFromObject(rack);
  rack.position.set(x,height(x,z)+.028-box.min.y,z);
  const center=box.getCenter(new T.Vector3()).add(rack.position);
  return {
    clue:"Look down beside the fallen timber.",
    found:"See the fork above the brow tine? Look up for the pale buck.",
    label:"Shed found · Glass the pale buck",
    acquired:false,
    locate(ray,blocked){
      this.acquired=ray.ray.distanceToPoint(center)<.38 &&
        !blocked(ray,center.distanceTo(ray.ray.origin));
      return this.acquired;
    },
    update(){},
    dispose(){
      rack.removeFromParent();
      rack.traverse(o=>o.geometry?.dispose());
    }
  };
}

// Ground clues use the same blocked sightline check as wildlife.
export function reserveEvidence(scene,actor,kind,height){
  const positions=kind==="mud"?[[-.46,-15.4]]:[[-.95,-9.7],[1.24,-10.2]];
  const group=new T.Group();
  scene.add(group);
  const clues=positions.map(([x,z],i)=>{
    const root=new T.Group();
    group.add(root);
    if(kind==="mud"){
      const geo=new T.CircleGeometry(1,12),mat=new T.MeshBasicMaterial({color:0x463526});
      const impressions=new T.InstancedMesh(geo,mat,8);
      const pose=new T.Object3D();
      for(let j=0;j<8;j++){
        const px=x+(j%2)*.126-Math.floor(j/2)*.21;
        const pz=z-Math.floor(j/2)*.49+(j%2)*.035;
        pose.position.set(px,height(px,pz)+.028,pz);
        pose.rotation.set(-Math.PI/2,0,-.29);
        pose.scale.set(.052,.171,1);
        pose.updateMatrix();
        impressions.setMatrixAt(j,pose.matrix);
      }
      root.add(impressions);
    }else{
      const branch=formation(actor.spec,actor.genes,1).filter(p=>p.kind==="Tine").at(-1);
      let length=.28;
      let rows=[[0,0,0,.017,.015],[.11,.04,0,.014,.012],[.22,.095,0,.01,.009],[.28,.13,0,.004,.004]];
      if(branch){
        const path=branch.path.slice(Math.floor(branch.path.length*.46));
        const base=path[0];
        rows=path.map(([u,v,w],j)=>[(v-base[1])*.01,(u-base[0])*.01,(w-base[2])*.01,
          .015*(1-j/path.length),.013*(1-j/path.length)]);
        length=rows.at(-1)[0];
      }
      const piece=loft(root,i?"#e0c89b":"#a98d62",rows,"Evidence",10,"bone");
      piece.rotation.x=Math.PI*.5;
      if(i===0){
        const tag=new T.Mesh(new T.BoxGeometry(.125,.015,.075),new T.MeshStandardMaterial({color:0xb67c3d}));
        tag.position.set(length*.31,.028,.095);
        root.add(tag);
      }
      root.position.set(x,height(x,z)+.08,z);
    }
    const center=new T.Box3().setFromObject(root).getCenter(new T.Vector3());
    return {center,seen:false};
  });
  const mud=kind==="mud";
  return {
    clue:mud?"Find the paired hoof marks below the bank.":"Look low. Find the tagged fragment and the fresh tine.",
    found:mud?"Fresh tracks. Follow them up to the bull.":"Same curve, same ridge. Look up where Dad marked the pass.",
    label:mud?"Fresh tracks · Glass the moose":"Both fragments found · Glass the elk",
    notice:mud?"Tracks recorded":"Tine fragments matched",
    acquired:false,
    locate(ray,blocked){
      for(const item of clues){
        if(item.seen || ray.ray.distanceToPoint(item.center)>(mud?.65:.4))continue;
        if(blocked(ray,item.center.distanceTo(ray.ray.origin)))continue;
        item.seen=true;
        if(!mud)this.clue=item===clues[0]?"Tagged fragment found · Find the fresh tine on the right.":
          "Fresh tine found · Find Dad’s tagged fragment on the left.";
      }
      return this.acquired=clues.every(item=>item.seen);
    },
    update(){},
    dispose(){
      group.removeFromParent();
      group.traverse(o=>{
        o.geometry?.dispose();
        if(o.isInstancedMesh)o.dispose();
        if(o.material?.isMeshBasicMaterial||o.geometry?.type==="BoxGeometry")o.material.dispose();
      });
    }
  };
}

// A discarded transmitter. The cat remains a separate protected actor.
export function collarSign(scene,actor,height){
  const group=new T.Group();
  const strap=new T.MeshStandardMaterial({color:0x72321b,roughness:.93});
  const amber=new T.MeshStandardMaterial({color:0xeab448,roughness:.43});
  const light=new T.MeshBasicMaterial({color:0xffed99});
  const band=new T.Mesh(new T.TorusGeometry(.196,.032,7,28,5.37),strap);
  band.rotation.set(Math.PI*.5,0,.27);
  const transmitter=new T.Mesh(new T.BoxGeometry(.16,.141,.108),amber);
  transmitter.position.set(.012,.047,.169);
  const lamp=new T.Mesh(new T.SphereGeometry(.047,9,6),light);
  lamp.position.set(.012,.123,.2);
  group.add(band,transmitter,lamp);
  const z=-10.7;
  group.position.set(.34,height(.34,z)+.059,z);
  scene.add(group);
  const point=lamp.getWorldPosition(new T.Vector3());
  let acquired=false,elapsed=0;
  return {
    get acquired(){return acquired},
    pulse(t,reduced){
      if(acquired)return;
      const strength=reduced?1:.5+.5*Math.cos(t*5.4);
      lamp.scale.setScalar(.87+.45*strength);
      light.color.setRGB(1,.34+.64*strength,.07+.45*strength);
      amber.emissive.setRGB(strength*.78,strength*.28,.01);
    },
    locate(ray,blocked){
      if(acquired)return true;
      const distance=point.distanceTo(ray.ray.origin);
      if(ray.ray.distanceToPoint(point)>.36||blocked(ray,distance))return false;
      acquired=true;
      light.color.setHex(0x9af2b3);
      amber.emissive.setRGB(.02,.24,.06);
      return true;
    },
    update(dt,reduced){
      elapsed+=dt;
      if(!reduced&&elapsed>1.05)actor.mode="flee";
    },
    dispose(){
      group.removeFromParent();
      for(const o of group.children){o.geometry.dispose();o.material.dispose()}
    }
  };
}
