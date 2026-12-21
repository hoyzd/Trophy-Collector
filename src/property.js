import {expansion,ownedSites,ownedAcres,buyAnnex,toggleRefuge,isRefuge,seasonalSurface,activityMap,habitatSnapshot,captureHabitat,recoveryCases} from "./v4PropertyManagement.js";
import {validCameraPhoto} from "./v4CameraHistory.js";
import {nameAnimal} from "./v4ImmersionKit.js";
import {familyOf,cameraActivity,farmCensus,farmReportView} from "./v4FarmEvidence.js";
import {habitats,parcel} from "./landscape.js";
import {cameraHistoryEntries,cameraAge} from "./v4CameraHistory.js";
import {crops,cropSite,habitatTick,habitatEffect,improveHabitat} from "./v4Habitat.js";
import {
  locations, portions, pressureReport,
  conditions, farmTime,
  configure,
  equipment,
  updateFarm, ohio, cameraTrail, watch,
} from "./farm.js";
const labels = [
  "Ground blind",
  "Tree stand",
  "Corn pile",
  "Feeder",
  "Trail camera",
];
const coordinates = habitats.map(site=>site.map);
const acres = Math.round(parcel.width*parcel.depth/4046.86);
const captions = [
  "North ridge · harvest rows",
  "Willow bend · creek crossing",
  "Oak hollow · meadow edge",
  "South ridge · bedding trail",
  "Elevated stubble overlook",
  "Sheltered stream · close cover",
  "Northwoods · wooded hollow",
  "Annex · rolling meadow",
];
// Draw the eight directions without depending on Unicode font coverage.
export function weatherLabel({label,wind}){
  const direction=["ahead","ahead right","right","back right","back","back left","left","ahead left"][wind];
  return `${label} · Wind <svg role="img" aria-label="${direction}" viewBox="0 0 16 16"
    style="vertical-align:middle;width:1.12em;height:1.12em;transform:rotate(${wind*45}deg)">
    <path fill="currentColor" d="M8 0 14 15 8 12 2 15Z"/></svg>`;
}
export function property(host, w, save, travel, account) {
  let selected = w.farm.site, historySeed, historyOpen=false, habitatOpen=false, evidenceOpen=false, familySeed;
  function show() {
    const priorPanel=host.querySelector(".cameraHistory");
    if(priorPanel)historyOpen=priorPanel.open;
    const archive=travel?[]:cameraHistoryEntries(w.farm);
    const current=archive.find(a=>a.seed===historySeed)??archive.find(a=>a.seed===w.farm.watch)??archive[0];
    historySeed=current?.seed;
    const history=travel?"":`<details class="cameraHistory" ${historyOpen?"open":""}><summary>Trail camera history · ${archive.length} recorded deer</summary>
      <p>Recorded visits only. Earlier sightings are not recreated. Each deer keeps its first and most recent camera records.</p>
      ${current?`<label>Individual deer <select data-history>${archive.map(a=>`<option value="${a.seed}" ${a.seed===historySeed?"selected":""}>${a.sex} · ${a.seed.slice(0,8)}${w.regions[ohio].Whitetail.some(v=>v.seed===a.seed)?"":" · Archived"}</option>`).join("")}</select></label>
      <div class="cameraHistoryRows">${current.visits.map(v=>`<div><b>Year ${Math.floor(v.tick/12)+1} · Month ${v.tick%12+1} · ${farmTime(v.at)}</b><span>${locations[v.site]} · Age ${cameraAge(v.ageMonths)}</span>${validCameraPhoto(v.photo)?`<img class="trailPhoto" src="${v.photo}" alt="Simulated trail camera photograph" loading="lazy"><small>Live scene frame · ${farmTime(v.photoAt)} · subject may be obscured</small>`:"<small>No rendered photo available for this exposure.</small>"}</div>`).join("")}</div>`:"<p>Place a trail camera and allow wildlife to pass it to begin recording.</p>"}</details>`;
    const plot = w.farm.plots[selected];
    const priorHabitat=host.querySelector(".habitatPlan");
    if(priorHabitat)habitatOpen=priorHabitat.open;
    const tick=habitatTick(w), improvement=plot.habitat??{}, effect=habitatEffect(plot,tick);
    const crop=crops[improvement.crop];
    const cropStatus=crop?(effect.cropReady?`Established · ${Math.round(effect.forage*100)}% seasonal forage`:`Establishing · ${Math.max(0,crop.establish-(tick-improvement.planted))} mo remaining`):"No planted crop";
    const coverStatus=improvement.cover===undefined?"Natural cover":effect.coverReady?"Restored cover · Established":`Regrowing · ${Math.max(0,3-(tick-improvement.cover))} mo remaining`;
    const habitat=travel?"":`<details class="habitatPlan" ${habitatOpen?"open":""}><summary>Habitat improvements · ${locations[selected]}</summary>
      <p>Seasonal forage and restored cover influence actual wildlife visits. Improvements mature over biological months. This pilot has no credit cost.</p>
      <div class="habitatControls"><div><b>Food plot</b><span>${cropStatus}</span>${cropSite(selected)?`<div>${Object.entries(crops).map(([id,c])=>`<button type="button" data-habitat="${id}" aria-pressed="${improvement.crop===id}" ${improvement.crop===id?"disabled":""}>${c.label}</button>`).join("")}<button type="button" data-habitat="clearCrop" ${crop?"":"disabled"}>Clear plot</button></div>`:"<span>This location has no suitable planting area.</span>"}</div>
      <div><b>Bedding cover</b><span>${coverStatus}</span><div><button type="button" data-habitat="cover" ${improvement.cover===undefined?"":"disabled"}>Restore cover</button><button type="button" data-habitat="clearCover" ${improvement.cover===undefined?"disabled":""}>Remove</button></div></div></div></details>`;
    const priorEvidence=host.querySelector(".farmEvidence");
    if(priorEvidence)evidenceOpen=priorEvidence.open;
    const herd=w.regions[ohio].Whitetail;
    const census=travel?null:farmCensus(herd,tick);
    const relatives=travel?[]:[...herd,...Object.values(w.farmPedigree??{})];
    if(!relatives.some(a=>a.seed===familySeed))familySeed=relatives.find(a=>a.seed===w.farm.watch)?.seed??relatives[0]?.seed;
    const tree=travel?null:familyOf(herd,w.farmPedigree,familySeed,tick);
    const activity=travel?[]:cameraActivity(w.farm.cameraHistory,ownedSites(w.farm),tick);
    const reports=travel?[]:farmReportView(w.farmReports,herd,tick);
    const peak=Math.max(1,...activity.map(a=>a.visits));
    const sites=ownedSites(w.farm), surface=seasonalSurface(tick), hotspots=activityMap(w.farm.cameraHistory,coordinates.slice(0,sites),tick), recovery=recoveryCases(w);
    const management=travel?"":`<details class="propertyManagement"><summary>Land & refuge management</summary><p>${w.farm.annex?"Northwoods annex owned · 2 additional viewpoints":`Northwoods annex · +${expansion.acres} acres · ${expansion.price.toLocaleString()} CR · 2 new viewpoints`}</p>${!w.farm.annex&&account?`<button data-annex ${account.credits<expansion.price?"disabled":""}>Purchase annex</button>`:""}<p>${w.farm.plots.filter(p=>p.refuge).length} refuge plots · ${Math.floor(sites/2)} maximum. Refuges attract cautious deer; observe and recover here, but no firing.</p><button data-refuge ${!isRefuge(w.farm,selected)&&w.farm.plots.filter(p=>p.refuge).length>=Math.floor(sites/2)?"disabled":""}>${isRefuge(w.farm,selected)?"Remove refuge":"Designate refuge"} · ${locations[selected]}</button></details>`;
    const recoveryPanel=`<details class="recoveryCases" ${recovery.length?"open":""}><summary>Recovery log · ${recovery.length}</summary>${recovery.map(r=>`<div class="recoveryRow"><span>${r.seed.slice(0,8)} · ${r.pending?"Tag reserved / recovery pending":"Last recorded contact"} · ${farmTime(r.at)} · ${locations[r.site]}</span><button data-route="${r.site}">Select site</button></div>`).join("")||"<p>No current recorded wounds.</p>"}<small>Nonfatal contact is last known evidence, not a live animal locator. Visit the plot to resume the existing recovery simulation.</small></details>`;
    const escape=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
    const describe=a=>(w.farm.names?.[a.seed]?escape(w.farm.names[a.seed])+" · ":"")+a.seed.slice(0,8)+" · "+(a.sex??"Unresolved")+" · "+a.status;
    const relation=(name,rows)=>`<div><b>${name}</b><span>${rows.map(a=>describe(a)+(a.sharedParents?" · "+(a.sharedParents===2?"Full sibling":"Half sibling"):"")).join("<br>")||"No recorded relationship"}</span></div>`;
    const evidence=travel||!census?"":`<details class="farmEvidence" ${evidenceOpen?"open":""}><summary>Property records · ${census.total} deer</summary>
      <div class="farmEvidenceGrid"><section><h4>Herd census</h4><p>${census.male} male · ${census.female} female · ${census.pending} pending recovery</p>
      <p>${census.young} under 1 yr · ${census.developing} developing · ${census.mature} mature (4.5+ yr)</p><small>Simulated population census, not a field sighting.</small></section>
      <section><h4>Family records</h4><label>Individual <select data-family>${relatives.map(a=>`<option value="${a.seed}" ${a.seed===familySeed?"selected":""}>${w.farm.names?.[a.seed]?escape(w.farm.names[a.seed])+" · ":""}${a.seed.slice(0,8)} · ${a.sex}${a.status?" · "+a.status:""}</option>`).join("")}</select></label>
      ${tree?`<div class="farmRelations">${relation("Parents",tree.parents)}${relation("Siblings",tree.siblings)}${relation("Offspring",tree.offspring)}</div>`:"<p>No resident records yet.</p>"}
      ${tree?`<label>Individual nickname <input data-animal-name maxlength="40" value="${escape(w.farm.names?.[familySeed]??"")}" placeholder="Name this animal"></label><button data-save-animal-name>Save nickname</button>`:""}<small>Known parent IDs only. Older and evicted records may be unavailable.</small></section>
      <section><h4>Camera activity · last 12 months</h4>${activity.map(a=>`<div class="activityRow"><span>${locations[a.site]}</span><meter min="0" max="${peak}" value="${a.visits}">${a.visits}</meter><small>${a.visits} visits · ${a.individuals} deer</small></div>`).join("")}<small>Retained camera evidence only; zero does not mean no wildlife.</small></section>
      <section><h4>Annual population reports</h4>${reports.map(r=>`<div class="farmAnnual"><b>Year ${r.year+1}${r.current?" · Current":""}${r.partial?" · Partial":""}</b><span>${r.opening.total} → ${r.closing.total} deer · ${r.births} births · ${r.arrivals} arrivals · ${r.departures} departures · ${r.harvests} harvests</span>${r.quality?.count?`<span>Recovered buck scores · ${r.quality.count} measured game scores · avg ${(r.quality.total/r.quality.count).toFixed(1)} in · best ${r.quality.best} in</span>`:"<small>No new scored buck data recorded.</small>"}${r.habitat?`<span>Last habitat sample · Month ${r.habitat.tick%12+1} · ${r.habitat.established}/${r.habitat.planted} food plots established · ${r.habitat.cover} restored cover · ${r.habitat.refuges} refuges · ${r.habitat.sites} sites</span>`:""}${r.balanced?"":"<small>Counts or year boundary incomplete; closing census may be later than year end.</small>"}</div>`).join("")||"<p>Recording begins with the next managed outing.</p>"}<small>Departures include natural loss or dispersal; earlier totals are not reconstructed.</small></section></div></details>`;
    const pressureRows=pressureReport(w),risk=pressureRows[selected];
    const trail=cameraTrail(w),pin=w.farm.watch;
    const elapsed=at=>{
      const seconds=Math.max(0,Math.floor(w.seconds-at));
      return (seconds<60?seconds+"s":Math.floor(seconds/60)+"m "+seconds%60+"s")+" ago";
    };
    const log=plot.camera?plot.log.map(v=>{
      const active=w.regions[ohio].Whitetail.some(a=>a.seed===v.seed);
      const watching=v.seed===pin;
      return `<button data-watch="${v.seed}" aria-pressed="${watching}" ${active?"":"disabled"}>
        <b>${active?(watching?"★ Unpin":"Watch"):"Archive"}</b>
        ${v.sex} · ${v.seed.slice(0,8)} · ${elapsed(v.at)}</button>`;
    }).join(""):"";
    host.innerHTML = `<div class="atlas">
      ${travel?"":`<div class="farmShortcuts"><button data-jump="loadout">Loadout</button><button data-jump="farmCalendar">Seasons</button><button data-jump="herdBook">Herd orders</button><button data-jump="fieldHelp">Controls</button></div>`}
      <div class="propertyMap" role="group" aria-label="Big Buck Farm hunting locations">
        ${hotspots.map(h=>`<i aria-hidden="true" class="activityHotspot" style="left:${h.x}%;top:${h.y}%;--heat:${h.strength}"></i>`).join("")}
        ${locations.slice(0,sites).map((name, i) => `<button type="button" data-place="${i}" class="${i===trail[0]?.site?"lastCamera":""}" style="left:${coordinates[i][0]}%;top:${coordinates[i][1]}%" aria-pressed="${i === selected}"><span>${i + 1}</span>${name}${isRefuge(w.farm,i)?" · Refuge":""}<small style="display:block;font-size:.72em;line-height:1.15" aria-label="${pressureRows[i].label}">${pressureRows[i].label==="Quiet"?"Quiet":pressureRows[i].label==="Settling"?"Settling":"High pressure"}</small></button>`).join("")}
      </div>
      <div class="parcel"><small>Ohio · ${ownedAcres(w.farm,acres)} acres · 0${selected+1} / 0${sites}</small>
      <h3>${locations[selected]}</h3><div>${captions[selected]} · ${Math.round((selected===1||selected===5?11:habitats[selected].near)/.9144)}–${Math.round(habitats[selected].far/.9144)} yd</div>
      <small>Field setup · ${risk.label}${risk.remaining?" · "+risk.remaining+"s of field time to quiet":""}${isRefuge(w.farm,selected)?" · Refuge / no fire":""}</small><small>Seasonal surface · ${Math.round(surface.snow*100)}% snow cover · ${surface.water>.04?"High":surface.water<0?"Low":"Normal"} stream surface</small><div class="fixture">${equipment.map((k, i) => `<button data-gear="${k}" aria-pressed="${plot[k]}">${plot[k] ? "✓ " : "＋ "}${labels[i]}</button>`).join("")}</div>
      ${plot.corn||plot.feeder||plot.scentUntil>w.seconds ? `<small class="feedStatus">${[
        plot.corn && ("Corn · "+(portions(plot,"corn",w.seconds)||"empty")),
        plot.feeder && (portions(plot,"feeder",w.seconds)?"Feeder ready":"Refill in "+Math.ceil(plot.dispenseAt-w.seconds)+"s"),
        plot.scentUntil>w.seconds && "Scent active"
      ].filter(Boolean).join(" · ")}</small>`:""}
      ${plot.camera ? `<div class="camlog">${log || "Trail camera · Awaiting movement"}</div>` : ""}
      <div class="farmActions"><button class="depart">${travel ? "Go here" : isRefuge(w.farm,selected)?"Observe here":"Hunt here"}</button>
      ${travel ? '<button class="backFarm">Back</button>' : ""}<span>${weatherLabel(conditions(w))}</span></div>
      </div>
      ${pin?`<div class="watchTrail"><button data-watch="">★ ${pin.slice(0,8)} · Unpin</button>
        ${trail.map(({site,at,count},i)=>`<button data-route="${site}">
          <b>${i===0?"Latest · ":""}${locations[site]}</b>
          <span>${farmTime(at)} · ${elapsed(at)} · ${count} visit${count===1?"":"s"}</span>
        </button>`).join("")||"Awaiting new camera sightings"}</div>`:""}
      </div><small class="activityLegend">Camera activity overlay · relative retained visits, no inferred tracks. Pressure labels use actual disturbance timers; they do not reveal animal locations.</small>${management}${recoveryPanel}${habitat}${history}${evidence}`;
    const annex=host.querySelector("[data-annex]");
    if(annex)annex.onclick=()=>{if(!travel&&buyAnnex(account,w)){captureHabitat(w,tick);save();show();}};
    const refuge=host.querySelector("[data-refuge]");
    if(refuge)refuge.onclick=()=>{if(!travel&&toggleRefuge(w.farm,selected)){captureHabitat(w,tick);save();show();}};
    for(const b of host.querySelectorAll("[data-habitat]"))b.onclick=()=>{
      if(!travel&&improveHabitat(w,selected,b.dataset.habitat)){captureHabitat(w,tick);save();show();}
    };
    const nameButton=host.querySelector("[data-save-animal-name]");
    if(nameButton)nameButton.onclick=()=>{if(!travel&&nameAnimal(w,familySeed,host.querySelector("[data-animal-name]").value)){save();show();}};
    const familyPicker=host.querySelector("[data-family]");
    if(familyPicker)familyPicker.onchange=()=>{familySeed=familyPicker.value;show();};
    const historyPicker=host.querySelector("[data-history]");
    if(historyPicker)historyPicker.onchange=()=>{historySeed=historyPicker.value;show();};
    for(const b of host.querySelectorAll("[data-watch]"))
      b.onclick=()=>{
        watch(w,b.dataset.watch);
        save();
        show();
      };
    for (const b of host.querySelectorAll("[data-place],[data-route]"))
      b.onclick = () => {
        const next=Number(b.dataset.place??b.dataset.route);
        if(!Number.isInteger(next)||next<0||next>=ownedSites(w.farm))return;
        selected = next;
        if (!travel) {
          w.farm.site = selected;
          save();
        }
        show();
      };
    for (const b of host.querySelectorAll("[data-gear]"))
      b.onclick = () => {
        configure(w, selected, b.dataset.gear);
        updateFarm(w);
        save();
        show();
      };
    host.querySelector(".depart").onclick = () =>
      travel
        ? travel(selected)
        : document.querySelector("[data-action=deploy]").click();
    if (travel)
      host.querySelector(".backFarm").onclick = () => travel(w.farm.site);
  }
  show();
}
