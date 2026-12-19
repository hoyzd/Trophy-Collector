import {
  locations,
  conditions,
  configure,
  equipment,
  updateFarm,
} from "./farm.js";
const labels = [
  "Ground blind",
  "Tree stand",
  "Corn pile",
  "Feeder",
  "Trail camera",
];
const coordinates = [
  [22, 24],
  [77, 40],
  [25, 73],
  [69, 78],
];
const captions = [
  "Harvest rows · long sightlines",
  "Wooded banks · shallow crossing",
  "Oak clearing · feed site",
  "Timber trail · passing deer",
];
export function property(host, w, save, travel) {
  let selected = w.farm.site;
  function show() {
    const plot = w.farm.plots[selected];
    host.innerHTML = `<div class="atlas">
      <div class="propertyMap" role="group" aria-label="Big Buck Farm hunting locations">
        ${locations.map((name, i) => `<button type="button" data-place="${i}" style="left:${coordinates[i][0]}%;top:${coordinates[i][1]}%" aria-pressed="${i === selected}"><span>${i + 1}</span>${name}</button>`).join("")}
      </div>
      <div class="parcel"><small>Ohio · Site 0${selected+1} / 04</small>
      <h3>${locations[selected]}</h3><div>${captions[selected]}</div>
      <small>Field setup</small><div class="fixture">${equipment.map((k, i) => `<button data-gear="${k}" aria-pressed="${plot[k]}">${plot[k] ? "✓ " : "＋ "}${labels[i]}</button>`).join("")}</div>
      ${plot.camera ? `<div class="camlog">Trail camera · ${plot.log.map((v) => v.sex + " " + v.seed.slice(0, 8) + " · " + Math.floor(w.seconds - v.at) + "s ago").join("<br>") || "Awaiting movement"}</div>` : ""}
      <div class="farmActions"><button class="depart">${travel ? "Go here" : "Hunt here"}</button>
      ${travel ? '<button class="backFarm">Back</button>' : ""}<span>${conditions(w).label}</span></div>
      </div></div>`;
    for (const b of host.querySelectorAll("[data-place]"))
      b.onclick = () => {
        selected = Number(b.dataset.place);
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
