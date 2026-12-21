import {exactAgeLabel} from "./v4FieldHandling.js";
import {observationMemory} from "./v4ObservationMemory.js";
import {fieldPhenotype} from "./v4Phenotype.js";
import {binocularProfile} from "./v4Binoculars.js";
import {trophyTier,trophyRarities} from "./genetics.js";

const activity={watch:"Watching",walk:"Walking",trot:"Trotting",flee:"Fleeing",
  graze:"Grazing",bedded:"Bedded",alert:"Alert",drink:"Drinking",drinking:"Drinking",
  feeding:"Feeding",spar:"Sparring",social:"Socializing",rest:"Resting",charge:"Charging"};
const band=(v,unit,scale=1,step=1)=>{
  if(!v)return "";
  const lo=Math.floor(v.low*scale/step)*step,hi=Math.ceil(v.high*scale/step)*step;
  return lo+"–"+hi+unit;
};

// Called at binocular scan cadence, never from the per-frame pose loop.
export function fieldReadout(animal,view){
  const {seconds,distanceM,power,advanced,sky,broadside,rangefinder}=view;
  if(!animal||seconds<.5)return null;
  const mist=sky?.weather==="Mist";
  const dim=sky&&(sky.hour<7||sky.hour>18);
  const visibility=(mist?.72:sky?.weather==="Cloudy"?.93:1)*(dim?.84:1)*(.71+.29*broadside);
  const optics=Math.min(1,(advanced?1:.84)*Math.sqrt(power/(advanced?12:8)));
  const detail=distanceM/(power*visibility);
  const visible=["distance"];
  if(detail<45)visible.push("sex","coat");
  if(detail<35&&seconds>=1)visible.push("age","weight");
  const rack=animal.feature==="Antler";
  if(seconds>=1.5&&detail<26&&animal.metrics){
    if(rack)visible.push("points","spread","rack");
    else visible.push("length");
  }
  const p=binocularProfile(animal,{identified:true,distanceM,seconds,optics,visibility,rangefinder,visible});
  if(!p)return null;
  const distance=rangefinder?Math.round(distanceM/.9144)+" yd":band(p.distanceM," yd",1/.9144,5);
  const facts=[p.sex,p.coat,p.points&&animal.form,p.sex&&rack&&animal.stage==="Shed"&&"Shed"].filter(Boolean);
  const rows=[];
  if(p.ageYears)rows.push(["Age",view.estimateAge?band(p.ageYears," yr"):exactAgeLabel(animal.age,view.ageMonths)]);
  if(p.weightKg)rows.push(["Weight",band(p.weightKg," lb",1/.45359237,5)]);
  if(p.rackInches)rows.push(["Rack",band(p.rackInches," in")]);
  if(p.points)rows.push(["Points",band(p.points,"")]);
  if(p.spreadCm)rows.push(["Spread",band(p.spreadCm," in",1/2.54)]);
  if(p.lengthCm)rows.push([animal.feature,band(p.lengthCm," in",1/2.54)]);
  return {name:p.species,identity:p.sex?animal.identity.slice(0,8):"",facts:facts.join(" · "),
    estimate:p.ageYears?{age:[p.ageYears.low,p.ageYears.high],stage:animal.stage??"None",
      ...(animal.sex==="Male" && p.rackInches?{rack:[p.rackInches.low,p.rackInches.high]}:{})}:null,
    distance,rows,visibility:detail>=35?"Move closer or zoom in":seconds<1.5?"Hold steady":"Field estimate"};
}

export function fieldReader(node,retain=false,ohioFree=false){
  const memory=retain?observationMemory(ohioFree?8:null):null;
  let clock=0;
  function actionable(on,pinned=false){
    if(!memory)return;
    if(!on){
      for(const key of ["tabindex","role","aria-pressed","aria-label"])node.removeAttribute(key);
      return;
    }
    node.tabIndex=0;
    node.setAttribute("role","button");
    node.setAttribute("aria-pressed",String(pinned));
    node.setAttribute("aria-label",pinned?"Unpin observation":"Pin observation");
  }
  function toggle(){
    const stored=memory.recall(clock);
    if(!stored)return;
    if(stored.pinned)memory.unpin(clock);
    else memory.pin(clock);
    const snapshot=memory.recall(clock);
    if(snapshot)showSnapshot(snapshot);
    else clear();
  }
  if(memory){
    node.onclick=toggle;
    node.onkeydown=e=>{
      if(e.code==="Enter"||e.code==="Space"){e.preventDefault();e.stopPropagation();toggle()}
    };
  }
  function lost(now){
    subject=undefined;
    clock=now;
    const stored=memory?.recall(now);
    if(!stored)return false;
    showSnapshot(stored);
    return true;
  }
  function showSnapshot({profile,pinned}){
    profile[0][1]=pinned?"Pinned · Tap to unpin":"Last seen · Tap to pin";
    actionable(true,pinned);
    draw(profile.filter(([tag])=>tag!=="em"));
  }
  let subject,phenotype,since,last,previous;
  const clear=()=>{
    subject=previous=undefined;
    memory?.clear();
    actionable(false);
    node.classList.remove("fieldProfile");
    node.replaceChildren();
  };
  function read(actor,now,view){
    if(actor!==subject||now-last>.5){
      since=now;
      subject=actor;
      phenotype=fieldPhenotype(actor.spec,actor.genes,actor.bodyVersion);
    }
    last=now;
    const p=fieldReadout(phenotype,{...view,estimateAge:ohioFree,seconds:now-since});
    const state=view.behavior||activity[actor.mode];
    const flags=[view.watched&&"★ Watched",actor.record?.injury&&"Wounded",view.status].filter(Boolean);
    const rows=Object.fromEntries(p?.rows??[]);
    const body=[rows.Age,rows.Weight].filter(Boolean).join(" · ");
    const tier=p?.identity&&now-since>=1.5&&(actor.genes?.farmRack&&actor.genes?.metrics?rows.Rack:rows.Weight)?trophyTier({spec:actor.spec,g:actor.genes,boss:!!view.special}):-1;
    const lines=p?[
      ["small",p.visibility],["strong",p.name],...(tier>=0?[["rarity",trophyRarities[tier],tier]]:[]),["span",p.facts],
      ["span",[state,p.distance].filter(Boolean).join(" · ")],
      ["div",body],
      ...p.rows.filter(([key])=>key!=="Age"&&key!=="Weight").map(([label,value])=>["div",label,value]),
      ["small",[p.identity,...flags].filter(Boolean).join(" · ")]
    ]:[["small","Identifying · Hold steady"],["span",view.status]];
    if(memory){
      clock=now;
      const old=memory.recall(now);
      if(old?.pinned)return showSnapshot(old);
      const ready=p?.identity && now-since>=1.5;
      // Keep the completed previous observation while identifying a new animal.
      if(!ready&&old)return showSnapshot(old);
      actionable(!!ready);
      if(ready){
        lines[0][1]="Live · Tap to pin";
        if(p.estimate)view.onStudy?.(p.estimate);
        if(view.ticket)lines.splice(-1,0,["em",view.ticket()]);
        memory.observe(phenotype.identity,lines,now);
      }
    }
    draw(lines);
  }
  function draw(lines){
    const text=JSON.stringify(lines);
    if(text===previous)return;
    previous=text;
    node.classList.add("fieldProfile");
    node.replaceChildren(...lines.filter(([,value])=>value).map(([tag,label,value])=>{
      const row=document.createElement(tag==="rarity"?"span":tag);
      row.textContent=label;
      if(tag==="rarity"){row.className="fieldRarity tier-"+value;return row;}
      if(value){
        const b=document.createElement("b");
        b.textContent=value;
        row.append(b);
      }
      return row;
    }));
  }
  return {clear,read,lost};
}
