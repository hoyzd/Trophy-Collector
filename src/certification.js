import * as T from "../vendor/three.module.min.js";
import {trophyCertificate,certificateFrame} from "./v4TrophyCertificate.js";
import {archivedCrownInspection} from "./v4PhenotypeArchive.js";
import {renderedCrown} from "./v4RenderedCrown.js";
import {displayMeasure,trophyRarity} from "./genetics.js";

// A read-only replay. Every line uses a segment in the recovered crown's
// local frame. The studio can fuse a whole side into one mesh.
export function certification(dialog,view,report,spec){
  const root=view.model.crownRoot, genes=report.genes;
  if(!root||!report.phenotype)return;
  const cert=trophyCertificate(report,spec);
  if(cert?.source!=="archived"||!cert.score||!cert.rows.length)return;
  const inspection=archivedCrownInspection(report,spec,root,genes);
  const proof=inspection.focus && renderedCrown(root,spec,genes);
  const notes=dialog.querySelector(".notes"), seal=dialog.querySelector(".seal");
  const paper=document.createElement("section");
  paper.className="scorePaper";
  paper.hidden=true;
  notes.append(paper);
  const launch=document.createElement("button");
  launch.className="certify";
  launch.textContent="Trophy certificate";
  notes.querySelector(".tools").after(launch);
  const ink=new T.LineBasicMaterial({color:0xffd656,depthTest:false,transparent:true});
  const lines=new T.Group();
  const original=seal.cloneNode(true);
  let timer;
  function erase(){
    for(const line of lines.children)line.geometry.dispose();
    lines.clear();
    lines.removeFromParent();
  }
  function stop(){
    clearTimeout(timer);
    erase();
    seal.replaceChildren(...original.cloneNode(true).childNodes);
    paper.hidden=true;
    dialog.classList.remove("certifying");
  }
  function draw(active){
    erase();
    if(proof && active){
      root.add(lines);
      for(const i of active.indices){
        const path=proof.parts[i].path;
        const shape=new T.BufferGeometry().setFromPoints(path.map(v=>new T.Vector3(...v)));
        const line=new T.Line(shape,ink);
        line.renderOrder=12;
        lines.add(line);
      }
    }
    view.draw();
  }
  function play(){
    clearTimeout(timer);
    paper.hidden=false;
    dialog.classList.add("certifying");
    notes.scrollTop=0;
    seal.textContent=spec.name+" · Measuring";
    const date=cert.date===null?"":new Date(cert.date).toLocaleDateString();
    paper.innerHTML=`<small>FIELD REGISTER · ${cert.identity.slice(0,8)} · ${date}</small>
      <h3>${spec.name} · ${cert.sex??"Recorded trophy"}</h3>
      <div class="register"></div><strong aria-live="polite"></strong>
      <div class="tools"><button class="gold" data-skip>Skip</button><button data-return>Back</button></div>
      <small>${proof?"Measured from the recovered geometry":"Archive only · overlay unavailable"} · Game score</small>`;
    const list=paper.querySelector(".register"),action=paper.querySelector("[data-skip]");
    const stamp=paper.querySelector("strong");
    function frame(n){
      clearTimeout(timer);
      const {active,complete,rows,score}=certificateFrame(cert,n);
      const sheet=active?[...rows,active]:rows;
      list.replaceChildren(...sheet.map(row=>{
        const item=document.createElement("div"),value=document.createElement("b");
        item.textContent=row.label;
        value.textContent=row.unit==="cm"?displayMeasure(row.value," cm"):String(row.value);
        item.append(value);
        return item;
      }));
      list.scrollTop=list.scrollHeight;
      draw(active);
      if(complete){
        view.reset();
        stamp.textContent=trophyRarity({g:genes,r:report,spec,mode:"Free Hunt"})+" · "+score.value+(genes.farmRack?" in":" pts");
        seal.textContent=stamp.textContent;
        action.textContent="Replay";
        action.onclick=play;
      }else{
        seal.textContent=active.label+" · "+(n+1)+" / "+cert.rows.length;
        timer=setTimeout(()=>frame(n+1),Math.max(420,Math.min(1050,12000/cert.rows.length)));
      }
    }
    view.centerOn(view.model.head??root,1.85);
    action.onclick=()=>frame(cert.rows.length);
    paper.querySelector("[data-return]").onclick=()=>{stop();view.reset()};
    frame(0);
  }
  launch.onclick=()=>{
    notes.querySelector("[data-cmd=fit]").click();
    play();
  };
  dialog.addEventListener("close",()=>{stop();ink.dispose()},{once:true});
}
