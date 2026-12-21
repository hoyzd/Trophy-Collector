import {archivedMeasurements,archivedCrownInspection} from "./v4PhenotypeArchive.js";
import {contactPoint,isFox} from "./canid.js";
import * as T from "../vendor/three.module.min.js";
import {volumes} from "./impact.js";
import {studio} from "./studio.js";
import {rarities,displayMeasure} from "./genetics.js";
import {locations} from "./farm.js";
import {icon} from "./icons.js";
import {shells} from "./shells.js";
import {chapters,hunts,rifles} from "./game.js";

function analysis(view,hits){
  const group=new T.Group();
  const {root,torso}=view.model;
  root.add(group);
  // Stylized internal volumes use the classifier's normalized torso coordinates.
  const center=torso.position,scale=torso.scale;
  for(const {center:local,radii,color:c} of volumes){
    const shape=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true,opacity:.43}));
    shape.position.copy(center).add(new T.Vector3(...local).multiply(scale));
    shape.scale.copy(scale).multiply(new T.Vector3(...radii));
    group.add(shape);
  }
  for(const hit of hits){
    let part=root;
    for(const i of hit.path)part=part?.children[i];
    const start=part?root.worldToLocal(part.localToWorld(new T.Vector3(...hit.point))):new T.Vector3(...hit.contact);
    const interior=part&&hit.inside?root.worldToLocal(part.localToWorld(new T.Vector3(...hit.inside))):null;
    const dir=interior?interior.clone().sub(start).normalize():new T.Vector3(...hit.direction);
    const dot=new T.Mesh(new T.SphereGeometry(.031),new T.MeshBasicMaterial({color:0xffdb7d,depthTest:false,transparent:true}));
    dot.position.copy(start);dot.renderOrder=5;group.add(dot);
    const line=new T.Line(new T.BufferGeometry().setFromPoints([start.clone().addScaledVector(dir,-.23),interior??start.clone().addScaledVector(dir,.41)]),
      new T.LineBasicMaterial({color:0xffebb7,depthTest:false,transparent:true}));
    line.renderOrder=4;group.add(line);
  }
  group.visible=false;
  return group;
}
export function examine(entry,save,build,summary){
  const {r,g,spec,boss,profile}=entry;
  const hasArchive=!r.side&&!profile&&Object.hasOwn(r,"phenotype");
  const savedMetric=hasArchive?archivedMeasurements(r,spec)?.metrics:g.metrics;
  const dialog=document.createElement("dialog");
  const exceptional=boss||g.tier>=3;
  const place=profile?locations[profile.site]:r.c===7 ? locations[r.site] : chapters[r.c??hunts[r.n]?.c??6];
  const label=r.side?"Shed antler":r.legend?"Permit legend":boss?"Legendary hunt":rarities[g.tier];
  const badge=profile?profile.weight+" lbs":entry.score+" pts";
  dialog.className="examine"+(exceptional?" exceptional":"");
  dialog.setAttribute("aria-label","Trophy inspection");
  dialog.innerHTML=`<div class="showcase">
    <div class="seal">${icon("Trophies")}<span>${label}</span><strong>${badge}</strong></div>
    <div class="stage"></div>
    <div class="origin"><small>${place}</small><span>Drag to rotate · Pinch to zoom</span></div>
    </div><div class="notes">
    <div class="line"><small>${r.legend&&summary?"★ Frost Birch unlocked":summary?.record?"★ Personal best":summary?"Harvest saved":entry.mode+" / Lodge"}</small><button data-cmd="exit">${summary?"Continue":"Close"}</button></div>
    <h2></h2><div class="subtitle"></div>
    <div class="earnings"></div>
    <div class="tools"><button data-cmd="fit">Full view</button>
    <button data-cmd="measure">${profile?(isFox(r.rig)?"Brush":"Scar"):"Measure"}</button><button data-cmd="impact">Impact</button></div>
    <div class="details"></div><dl class="facts"></dl>
    <label>Trophy name<input maxlength="40" placeholder="Name this find"></label>
    <label class="caption"><input type="checkbox"> Include name and ${profile?"weight":"score"} in photo</label>
    <div class="tools"><button data-cmd="name">Save name</button><button class="gold" data-cmd="photo">Save PNG</button></div>
    <p>Drag to orbit · pinch or scroll to zoom · double-click a detail to focus.</p></div>`;
  document.body.append(dialog);
  dialog.showModal();
  const $=selector=>dialog.querySelector(selector);
  const title=()=>{$("h2").textContent=r.nickname||entry.caseName||spec.name};
  title();
  $(".subtitle").textContent=[spec.name,g.sex,g.coat,r.side?"Shed":g.form].filter(Boolean).join(" · ");
  $("input").value=r.nickname??"";
  const xp=summary?.xp??r.xp;
  if(!r.side){
    const earnings=$(".earnings");
    if(summary?.count>1)earnings.append("Hunt total");
    for(const [symbol,value,unit] of [["coin",summary?.total??r.reward,"CR"],["rank",xp,"XP"]]){
      if(value==null)continue;
      const amount=document.createElement("span");
      amount.innerHTML=icon(symbol);
      amount.append("+"+value.toLocaleString("en-US")+" "+unit);
      earnings.append(amount);
    }
  }
  function fact(name,value){
    if(value==null)return;
    const term=document.createElement("dt"),data=document.createElement("dd");
    term.textContent=name;
    data.textContent=value;
    $(".facts").append(term,data);
  }
  const zoneSummary=r.shell==="buck"?Array.from(new Set(r.zones),zone=>{
    const count=r.zones.filter(z=>z===zone).length;
    return count>1?zone+" ×"+count:zone;
  }).join(" · "):r.zones?.join(" → ");
  if(r.side){
    fact("Side",r.side<0?"Left":"Right");
    fact("Season",r.season+1);
    fact("Found",r.x+", "+r.z+" m");
  }else if(profile){
    fact("Age / weight",profile.age+" yr · "+badge);
    fact("Weapon",rifles[r.gun]);
    fact("Shot",Math.round(r.distance/.9144)+" yd · "+zoneSummary);
  }else{
    fact("Age / weight",g.age+" yr · "+displayMeasure(g.kg," kg"));
    fact("Rarity",rarities[g.tier]);
    const length=hasArchive?savedMetric?.length:g.length;
    if(length)fact(g.feature,displayMeasure(length," cm"));
    if(savedMetric&&g.feature==="Antler")fact("Spread",displayMeasure(savedMetric.spread," cm")+" · "+savedMetric.points+" points");
    if(g.farmRack && g.metrics && !r.side){
      fact(g.form+" · gross",g.score+" in");
      fact("Inside spread",displayMeasure(g.inside," cm"));
      fact("Eight girths",displayMeasure(g.circumferences," cm"));
    }
    if(g.mane)fact("Mane",Math.round(g.mane*100)+"%");
    if(r.cameraSites)fact("Trail cameras",r.cameraSites.map(site=>locations[site]).join(" → "));
    fact("Weapon",rifles[r.gun]);
    fact("Shot",r.distance+" m · "+zoneSummary);
  }
  if(r.shell)fact("Shell",shells[r.shell].label);
  if(r.date)fact("Date",new Date(r.date).toLocaleDateString());
  const view=studio($(".stage"),spec,g,boss,r.side,build);
  const model=view.model;
  const overlay=profile?new T.Mesh(new T.SphereGeometry(.018,12,10),
    new T.MeshBasicMaterial({color:0xffca4a})):r.impacts?.length?analysis(view,r.impacts):null;
  if(profile){
    overlay.position.copy(contactPoint(model.body,r.contact));
    overlay.visible=false;
    view.scene.add(overlay);
  }
  const details=$(".details");
  const inspection=hasArchive?archivedCrownInspection(r,spec,model.crownRoot,g):null;
  const metric=r.side?r.metrics:hasArchive?inspection.metrics:g.metrics;
  function showFacts(){
    details.textContent=profile?profile.detail:g.version===2?
      "ID "+g.seed.slice(0,8)+" · "+Math.round(g.maturity*100)+"% mature · "+rarities[g.potential]+" potential":
      "Legacy report · original saved traits";
  }
  function measure(){
    if(overlay)overlay.visible=false;
    if(profile){
      if(isFox(r.rig))view.frame(.1,.04,new T.Vector3(.39,.25,0),2.1);
      else view.frame(.1,.035,new T.Vector3(-.30,.52,.09),3.2);
      showFacts();
      return;
    }
    if(!metric){
      view.draw();
      details.textContent=hasArchive?"Archived measurements unavailable":g.length?g.feature+" · "+displayMeasure(g.length," cm"):"No recorded feature measurements";
      return;
    }
    if(!r.side)view.centerOn(model.head,1.75);
    details.textContent=(spec.type==="rhino"?"Front and rear horns":"Spread "+displayMeasure(metric.spread," cm"))+" · Combined base girth "+displayMeasure(metric.mass," cm")+
      (g.feature==="Antler"?" · "+metric.points+" points":"");
    if(inspection?.source==="captured"){
      details.append(inspection.focus?" · Original archived measurements":" · Original archived measurements (3D segment focus unavailable)");
      for(const {side,primary,broken} of inspection.breakdown?.sides??[]){
        for(const p of primary){
          const row=document.createElement("div");
          row.textContent=(spec.type==="rhino"?(side<0?"Rear":"Front"):(side<0?"Left":"Right"))+" "+p.kind.toLowerCase()+" "+displayMeasure(p.lengthCm," cm")+" · Base girth "+displayMeasure(p.baseCircumferenceCm," cm")+(broken?" · "+broken+" broken":"");
          details.append(row);
        }
      }
    }
    const list=document.createElement("div");
    list.className="segments";
    metric.segments.forEach(([side,kind,length,broken],i)=>{
      const b=document.createElement("button");
      b.textContent=(spec.type==="rhino"?(side<0?"Rear":"Front"):(side<0?"L":"R"))+" "+kind+" · "+displayMeasure(length," cm")+(broken?" (broken)":"");
      b.setAttribute("aria-pressed","false");
      b.disabled=inspection?.focus===false||!model.crownRoot?.children?.[i];
      b.onclick=()=>{
        if(b.disabled)return;
        for(const item of list.children)item.setAttribute("aria-pressed",item===b);
        view.focusPart(model.crownRoot.children[i]);
      };
      list.append(b);
    });
    details.append(list);
  }
  const handlers={
    exit:()=>dialog.close(),
    fit:()=>{if(overlay)overlay.visible=false;view.reset();showFacts()},
    measure,
    impact:()=>{
      view.reset();
      if(profile){
        overlay.visible=true;
        view.frame(0,.05,overlay.position,1.65);
        details.textContent=r.zones[0]+" · Gold marker shows the recorded surface contact.";
        return;
      }
      if(overlay){overlay.visible=true;view.draw()}
      details.textContent=(r.gun!==undefined?rifles[r.gun]+" · ":"")+zoneSummary+
        (overlay?" · Gold marks show contacts and simulated directions. Blue and orange show fictional lung and heart zones.":" · No contact coordinates recorded");
    },
    name:()=>{r.nickname=$("input").value.trim().slice(0,40);save();title()},
    photo:()=>view.photo($(".caption input").checked?
      (r.nickname||entry.caseName||spec.name)+" · "+badge+(profile?"":" · "+(r.side?"Shed":g.coat)):"")
  };
  for(const b of dialog.querySelectorAll("button")){
    b.onclick=()=>{
      handlers[b.dataset.cmd]();
      if(["fit","impact","measure"].includes(b.dataset.cmd)){
        for(const tab of $(".tools").children)tab.setAttribute("aria-pressed",tab===b);
        $(".notes").scrollTop=0;
      }
    };
    if(b.dataset.cmd==="impact"&&r.side)b.remove();
  }
  showFacts();
  $(r.side?"[data-cmd=measure]":"[data-cmd=fit]").setAttribute("aria-pressed","true");
  if(r.side)measure();
  dialog.onclose=()=>{
    overlay?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    view.dispose();dialog.remove();
  };
  return {...view,dialog};
}
