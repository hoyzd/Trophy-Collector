import {fieldPhenotype} from "./v4Phenotype.js";
import {binocularProfile} from "./v4Binoculars.js";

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
  if(p.ageYears)rows.push(["Age",band(p.ageYears," yr")]);
  if(p.weightKg)rows.push(["Weight",band(p.weightKg," lb",1/.45359237,5)]);
  if(p.rackInches)rows.push(["Rack",band(p.rackInches," in")]);
  if(p.points)rows.push(["Points",band(p.points,"")]);
  if(p.spreadCm)rows.push(["Spread",band(p.spreadCm," in",1/2.54)]);
  if(p.lengthCm)rows.push([animal.feature,band(p.lengthCm," in",1/2.54)]);
  return {name:p.species,identity:p.sex?animal.identity.slice(0,8):"",facts:facts.join(" · "),
    distance,rows,visibility:detail>=35?"Move closer or zoom in":seconds<1.5?"Hold steady":"Field estimate"};
}

export function fieldReader(node){
  let subject,phenotype,since,last,previous;
  const clear=()=>{
    subject=previous=undefined;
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
    const p=fieldReadout(phenotype,{...view,seconds:now-since});
    const state=view.behavior||activity[actor.mode];
    const flags=[view.watched&&"★ Watched",actor.record?.injury&&"Wounded",view.status].filter(Boolean);
    const rows=Object.fromEntries(p?.rows??[]);
    const body=[rows.Age,rows.Weight].filter(Boolean).join(" · ");
    const lines=p?[
      ["small",p.visibility],["strong",p.name],["span",p.facts],
      ["span",[state,p.distance].filter(Boolean).join(" · ")],
      ["div",body],
      ...p.rows.filter(([key])=>key!=="Age"&&key!=="Weight").map(([label,value])=>["div",label,value]),
      ["small",[p.identity,...flags].filter(Boolean).join(" · ")]
    ]:[["small","Identifying · Hold steady"],["span",view.status]];
    const text=JSON.stringify(lines);
    if(text===previous)return;
    previous=text;
    node.classList.add("fieldProfile");
    node.replaceChildren(...lines.filter(([,value])=>value).map(([tag,label,value])=>{
      const row=document.createElement(tag);
      row.textContent=label;
      if(value){
        const b=document.createElement("b");
        b.textContent=value;
        row.append(b);
      }
      return row;
    }));
  }
  return {clear,read};
}
