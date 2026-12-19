import {cases,progress,file,finalReport,guides,names,order,briefing} from "./story.js";
import {ohio} from "./farm.js";
import {permitCost,series,surveyMask} from "./series.js";
import {rifles,species,hunts} from "./game.js";

const number=n=>String(n).padStart(2,"0");
const button=(text,action,cls="")=>`<button data-action="${action}" class="${cls}">${text}</button>`;
export function boardLink(c){
  return button(`<span class="hexIcon">?</span> Regional Trophy Board <small>${names[c]} ›</small>`,"board"+c,"atlasLink");
}
function art(c,i,e){
  i=e.print??i;
  if(c===ohio)return i===4?'<span class="ghostPrint"></span>':`<img src="src/story/${e.art}.webp" alt="">`;
  return `<span class="platePrint" style="background-position:${i*25}% ${c*100/6}%"></span>`;
}
export function board(state,c,selected){
  const a=state.freeHunt,p=progress(a,c),entries=cases(c),won=file(a,c).trophies.slice();
  if(c===ohio&&finalReport(a))won[4]=finalReport(a);
  // The original campaign is a separate route. Its earned legend can be
  // mounted in the same gold socket without advancing the new storyline.
  const finale=hunts.find(h=>h.c===c&&h.boss);
  const history=finale&&state.reports.find(r=>r.n===finale.n);
  const classic=history&&selected==="classic";
  if(!classic&&selected==="classic")selected=undefined;
  if(classic){
    const animal=finale.animal.name;
    entries[4]={...entries[4],name:finale.title,animal,print:entries.findIndex(e=>e.animal===animal)};
    won[4]=history;
    selected=4;
  }
  const count=won.filter(Boolean).length;
  const active=selected??(p.complete?4:p.index),e=entries[active],prize=won[active];
  function plaque(i){
    const item=entries[i],earned=!!won[i],stage=i===p.index?p.stage:0;
    const status=earned?item.name:["Unknown","Rumored","Investigating","Unlocked"][stage];
    return `<button class="plaque ${i===4?"crown":""} ${earned?"won":""}" data-action="${classic&&i===4?"classic"+c:"plaque"+i}"
      aria-label="${i===4?"Regional legend":"Trophy "+(i+1)} · ${status}" aria-pressed="${active===i}">
      <span class="medal"><span>${earned?art(c,i,item):"?"}</span></span>
      <span class="engraving">${earned?"✓ ":""}${!earned&&!stage&&i===4?"Regional legend":status}</span></button>`;
  }
  const [name,role]=guides[e.guide];
  let panel="";
  if(classic){
    const r=history;
    panel=`<small>✓ Classic campaign · ${e.animal}</small><h3>${e.name}</h3>
      <div class="mounted">${art(c,4,e)}</div>
      <strong>${r.genes?r.genes.score+" pts · ":""}+${r.reward} CR</strong>
      <p>${r.zones.join(" → ")} · First harvest</p>
      ${r.genes?button("Inspect 3D","inspectc"+state.reports.indexOf(r),"gold"):""}
      ${button("Return to regional story","board"+c)}`;
  }else if(prize){
    const photo=prize.rig&&e.camera?'<img src="src/story/fence1.webp" alt="Scragg on the ridge camera">':art(c,active,e);
    panel=`<small>✓ Trophy secured · ${e.animal}</small><h3>${e.name}</h3>
      <div class="mounted">${photo}</div>
      <strong>${prize.genes?prize.genes.score+" pts · "+prize.genes.coat:e.weight+" lbs · "+e.age+" yr · "+e.detail}</strong>
      <p>${rifles[prize.gun]} · ${Math.round(prize.distance/.9144)} yd · ${prize.zones.join(" → ")}</p>
      <b>+${prize.reward} CR · +${prize.xp} XP · ${prize.legend?"Frost Birch":"+1 TC"}</b>
      <p>“${e.after}” — ${name}</p>
      ${prize.genes||prize.rig?button("Inspect 3D",prize.legend?"inspectf"+a.harvests.indexOf(prize):"caseInspect","gold"):""}
      ${!p.complete?button("Next lead","plaque"+p.index):button("Free Hunt","visit"+c)}`;
  }else if(active!==p.index){
    panel=`<small>Undiscovered</small><h3>Sealed entry</h3><p>Follow the open lead to discover this trophy.</p>${button("Current lead","plaque"+p.index,"gold")}`;
  }else{
    const stage=p.stage,final=c===ohio&&active===4;
    let task=button(["Hear the story","Begin survey","Examine clues","Start hunt"][stage],"casePlay","gold");
    if(stage===3&&final&&!a.field?.white){
      const credits=series(state,species).balance;
      task=credits>=permitCost?button("Unlock permit · "+permitCost+" TC","casePermit","gold"):button("Earn "+(permitCost-credits)+" more TC","page10","gold");
    }
    if(stage===3&&final&&a.field?.white&&(surveyMask(a)&10)!==10){
      task=button("Finish both surveys","page10","gold");
    }
    panel=`<div class="speaker"><img alt="" src="src/story/guide${e.guide}.webp"><div><small>${role}</small><h3>${name}</h3></div></div>
      <small>Case ${number(active+1)} / 05 · ${briefing(a,c)}</small><h3>${stage===3?e.name:e.title}</h3>
      <p>${[e.intro,"Use binoculars to identify wildlife. Keep your finger off the trigger.",e.event,e.tactic][stage]}</p>
      ${stage===3?`<small>${rifles[a.gun]} · Free retry${final?"":" · +1 TC"}</small>`:""}
      ${task}${stage?button("Revisit briefing","caseTalk"):""}`;
  }
  return `<div class="chapterArt">
    <div class="plaqueBoard">
      <div class="boardTop">Region ${number(order.indexOf(c)+1)} — ${names[c]}<span>${count}/5</span></div>
      ${plaque(4)}
      <div class="plaques">${[0,1,2,3].map(plaque).join("")}</div>
      <div class="boardFoot">${classic?"Classic campaign · "+finale.title:count===5?"All five legends of "+names[c]+" collected.":"Discover the five legends of "+names[c]+"."}</div>
    </div></div>
    <div class="caseSide"><label>Regional campaigns<select id="boardRegion">${order.map((id,j)=>`<option value="${id}" ${id===c?"selected":""}>${number(j+1)} · ${names[id]}</option>`).join("")}</select></label>
    <div class="caseNotes">${panel}${history&&!classic?button("View classic legend","classic"+c):""}</div></div>`;
}

// Only this dialog owns its controls. Escape or closing never grants evidence.
export function dialogue(entry,kind,done){
  const d=document.createElement("dialog"),[name,job]=guides[entry.guide];
  d.className="talk";
  const lines=kind==="intro"?[entry.intro,"Use your binoculars. Tell me what you find before we make a move."]:[entry.event,entry.clue];
  let index=0;
  d.innerHTML=`<img alt="" src="src/story/guide${entry.guide}.webp"><div>
    <small>${job}</small><h3>${name}</h3><p></p><div class="responses"></div></div>`;
  function finish(value){
    d.close();done(value);
  }
  function show(){
    d.querySelector("p").textContent=lines[index];
    const choices=d.querySelector(".responses");
    choices.replaceChildren();
    function add(label,fn){
      const b=document.createElement("button");
      b.textContent=label;b.onclick=fn;
      choices.append(b);
    }
    if(index===1&&kind==="clue"&&entry.ledger){
      reviewLedger(d,entry,finish);
    }else if(index===1&&kind==="clue"&&entry.camera){
      reviewFrames(d,entry,finish);
    }else if(index===1&&kind==="clue"){
      entry.options.forEach((option,i)=>add(option,()=>{
        if(i===entry.answer)finish(i);
        else d.querySelector("p").textContent="Think back to the survey. "+entry.clue;
      }));
      add("Read again",()=>{index=0;show()});
    }else{
      add(index?"Got it":"Continue",()=>{if(index)finish();else{index=1;show()}});
      if(!index)add("Skip",()=>{if(kind==="intro")finish();else{index=1;show()}});
    }
  }
  d.onclose=()=>d.remove();
  document.body.append(d);show();d.showModal();
}

// Photo decisions go through the same persisted investigation gate as
// dialogue. Leaving the reader never submits a guess.
function reviewFrames(d,entry,finish){
  d.className="frameReview";
  d.setAttribute("aria-label","Review trail camera evidence");
  d.innerHTML=`<figure>
    <button class="magnify" aria-label="Enlarge shoulder" aria-pressed="false">
      <img alt=""><span>2×</span>
    </button>
    <figcaption>● Ridge camera <time></time></figcaption>
  </figure>
  <div class="reader">
    <div class="cameraHead"><small>${guides[entry.guide][0]} · Evidence</small><button class="closeReel" aria-label="Close evidence">×</button></div>
    <h3>Pick the raider</h3><p>${entry.clue}</p>
    <div class="reel"></div>
    <div class="feedback" role="status"></div>
    <button class="gold identify">Identify this coyote</button>
    <details><summary>Frame description</summary><p></p></details>
    <a href="src/story/README.md" target="_blank" rel="noopener">Adapted from Roo’s Animated Wolf Scene · CC BY 4.0</a>
  </div>`;
  const get=q=>d.querySelector(q),reel=get(".reel"),zoom=get(".magnify");
  const feedback=get(".feedback"),image=get("figure img");
  let active=0;
  function select(i){
    active=i;
    const [time,id,description]=entry.camera[i];
    image.alt=description;
    image.src="src/story/"+id+".webp";
    get("time").textContent=time;
    get("details p").textContent=description;
    feedback.textContent="";
    for(const [k,b] of Array.from(reel.children).entries())b.setAttribute("aria-pressed",String(i===k));
  }
  entry.camera.forEach(([time,id],i)=>{
    const b=document.createElement("button");
    b.innerHTML=`<img alt="" src="src/story/${id}.webp"><span>${time}</span>`;
    b.onclick=()=>select(i);
    reel.append(b);
  });
  zoom.onclick=()=>{
    const on=zoom.getAttribute("aria-pressed")==="false";
    zoom.setAttribute("aria-pressed",String(on));
    zoom.setAttribute("aria-label",on?"Show full frame":"Enlarge shoulder");
    get(".magnify span").textContent=on?"1×":"2×";
  };
  get(".closeReel").onclick=()=>d.close();
  get(".identify").onclick=()=>{
    if(active===entry.answer)return finish(active);
    feedback.textContent="Clear shoulder. Try another frame.";
  };
  select(0);
  get(".identify").focus({preventScroll:true});
}

// Cross-reference the survey with a second source. No new save fields.
// Confirming the matched record is the only action that advances the case.
function reviewLedger(d,entry,finish){
  const book=entry.ledger;
  d.className="ledger";
  d.setAttribute("aria-label","Review farm records");
  d.innerHTML=`<div class="fieldBook">
    <small>${book.heading} &nbsp; / &nbsp; Daybook</small>
    <time>${book.date}</time>
    <p>${book.note}</p><i>${book.signature}</i>
    <strong>${book.field}</strong>
  </div>
  <div class="reader">
    <div class="cameraHead"><small>County fair · Sale slips</small>
      <button aria-label="Close records">×</button></div>
    <h3>${entry.clue}</h3>
    <div class="slips"></div>
    <p role="status"></p>
    <button class="gold identify">Check slip</button>
  </div>`;
  const get=q=>d.querySelector(q),check=get(".identify"),feedback=get("[role=status]");
  const slips=get(".slips");
  let choice;
  function select(i){
    choice=i;
    check.disabled=false;
    for(const [k,b] of Array.from(slips.children).entries())b.setAttribute("aria-pressed",String(k===i));
    feedback.textContent="";
  }
  get(".cameraHead button").onclick=()=>d.close();
  book.lots.forEach(([pen,ear],i)=>{
    const b=document.createElement("button");
    b.innerHTML=`<b>Lot ${entry.options[i]}</b><span>${pen} pen</span><span>${ear} ear</span>`;
    b.setAttribute("aria-pressed","false");
    b.onclick=()=>select(i);
    slips.append(b);
  });
  check.disabled=true;
  check.onclick=()=>{
    feedback.textContent=book.lots[choice][2];
    if(choice!==entry.answer)return;
    const match=slips.children[choice];
    slips.replaceChildren(match);
    match.disabled=true;
    match.className="matched";
    check.textContent="Unlock the hunt";
    check.onclick=()=>finish(choice);
    check.focus();
  };
  slips.firstChild.focus({preventScroll:true});
}
