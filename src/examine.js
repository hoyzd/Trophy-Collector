import * as T from "../vendor/three.module.min.js";
import {volumes} from "./impact.js";
import {studio} from "./studio.js";
import {describe,rarities,displayMeasure} from "./genetics.js";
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
export function examine(entry,save,build){
  const {r,g,spec,boss}=entry;
  const dialog=document.createElement("dialog");
  dialog.className="examine";
  dialog.innerHTML=`<div class="stage"></div><div class="notes">
    <div class="line"><small></small><button data-cmd="exit">Close</button></div>
    <h2></h2><div class="tools"><button data-cmd="fit">Full view</button>
    <button data-cmd="measure">Measure</button><button data-cmd="impact">Impact</button></div>
    <p class="facts"></p><div class="details"></div>
    <label>Trophy name<input maxlength="40" placeholder="Name this find"></label>
    <label class="caption"><input type="checkbox"> Include name and score in photo</label>
    <div class="tools"><button data-cmd="name">Save name</button><button class="gold" data-cmd="photo">Save PNG</button></div>
    <p>Drag to orbit · pinch or scroll to zoom · double-click a detail to focus.</p></div>`;
  document.body.append(dialog);
  dialog.showModal();
  const $=selector=>dialog.querySelector(selector);
  const title=()=>{$("h2").textContent=r.nickname||spec.name};
  title();
  $("small").textContent=entry.mode+" / "+spec.name;
  $("input").value=r.nickname??"";
  const location=chapters[r.c??hunts[r.n]?.c??6];
  $(".facts").textContent=(r.side?
    (r.side<0?"Left":"Right")+" · Season "+(r.season+1)+" · "+r.score+" shed pts · "+r.x+", "+r.z+" m":
    describe(g)+" · "+r.distance+" m · +"+r.reward+" CR")+
    " · "+location+(r.date?" · "+new Date(r.date).toLocaleDateString():"");
  const view=studio($(".stage"),spec,g,boss,r.side,build);
  const model=view.model;
  const overlay=r.impacts?.length?analysis(view,r.impacts):null;
  const details=$(".details");
  const metric=r.side?r.metrics:g.metrics;
  function showFacts(){
    details.textContent=g.version===2?
      "ID "+g.seed.slice(0,8)+" · "+Math.round(g.maturity*100)+"% mature · "+rarities[g.potential]+" potential":
      "Legacy report · original saved traits";
  }
  function measure(){
    if(overlay)overlay.visible=false;
    if(!metric){
      view.draw();
      details.textContent=g.length?g.feature+" · "+displayMeasure(g.length," cm"):"No recorded feature measurements";
      return;
    }
    if(!r.side)view.centerOn(model.head,1.75);
    details.textContent="Spread "+displayMeasure(metric.spread," cm")+" · Combined base girth "+displayMeasure(metric.mass," cm")+
      (g.feature==="Antler"?" · "+metric.points+" points":"");
    const list=document.createElement("div");
    list.className="segments";
    metric.segments.forEach(([side,kind,length,broken],i)=>{
      const b=document.createElement("button");
      b.textContent=(side<0?"L":"R")+" "+kind+" · "+displayMeasure(length," cm")+(broken?" (broken)":"");
      b.onclick=()=>view.focusPart(model.crownRoot.children[i]);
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
      if(overlay){overlay.visible=true;view.draw()}
      details.textContent=(r.gun!==undefined?rifles[r.gun]+" · ":"")+r.zones.join(" → ")+
        (overlay?" · Gold marks show contacts and simulated directions. Blue and orange show fictional lung and heart zones.":" · No contact coordinates recorded");
    },
    name:()=>{r.nickname=$("input").value.trim().slice(0,40);save();title()},
    photo:()=>view.photo($(".caption input").checked?
      (r.nickname||spec.name)+" · "+entry.score+" pts · "+(r.side?"Shed":g.coat):"")
  };
  for(const b of dialog.querySelectorAll("button")){
    b.onclick=handlers[b.dataset.cmd];
    if(b.dataset.cmd==="impact"&&r.side)b.remove();
  }
  showFacts();
  if(r.side)measure();
  dialog.onclose=()=>{
    overlay?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    view.dispose();dialog.remove();
  };
  return view;
}
