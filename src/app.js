import {
  fauna,
  hunts,
  chapters,
  legends,
  rifles,
  stats,
  prices,
  cost,
  buy,
  fresh,
  restore,
  settle,
  badges,
  ratings,
} from "./game.js";
import { play, preview, stop } from "./hunt.js";
import { enable, sound } from "./audio.js";
import { icon } from "./icons.js";
const main = document.querySelector("main"),
  key = "trophy.v1",
  tabs = ["Campaign", "Contracts", "Armory", "Trophies", "Journal"];
let s = fresh(),
  tab = 0,
  current,
  g,
  toast = "";
try {
  if (localStorage[key]) s = restore(localStorage[key]);
} catch {
  alert("Unable to load save. Import a backup in Settings.");
}
function save() {
  try {
    localStorage[key] = JSON.stringify(s);
  } catch {
    alert("Storage unavailable. Export a backup in Settings.");
  }
}
const pad = (n) => String(n).padStart(2, "0"),
  money = (n) => n.toLocaleString("en-US");
const btn = (label, action, cls = "", disabled = false) =>
  `<button data-action="${action}" class="${cls}" ${disabled ? "disabled" : ""}>${label}</button>`;
function render(page = 0) {
  stop();
  tab = page;
  document.body.className = page === 0 ? "home" : "";
  current = hunts[Math.min(s.next, 65)];
  let rank = Math.floor(Math.sqrt(s.xp / 125)) + 1;
  main.innerHTML = `<header><strong>${icon("logo")} TROPHY <b>COLLECTOR</b></strong>
 <div class="wallet">${icon("rank")} <span>Rank ${pad(rank)}</span><i></i>${icon("coin")} ${money(s.credits)} ${btn(icon("settings"), "page5", "settings")}</div></header>
 <section>${page === 0 ? campaign() : `<article><small>Hunter HQ &nbsp; / &nbsp; ${pad(page)}</small><h2>${tabs[page] || "Settings"}</h2>${[null, contracts, armory, trophies, journal, settings][page]()}</article>`}</section>
 <nav>${tabs.map((t, i) => btn(icon(t) + t, "page" + i, page === i ? "active" : "")).join("")}</nav>`;
  if (tab === 2)
    preview(document.querySelector("#preview"), g, stats(s, g).silent);
  if (toast) {
    let o = document.createElement("aside");
    o.textContent = toast;
    main.append(o);
    setTimeout(() => o.remove(), 2200);
    toast = "";
  }
}
function campaign() {
  let h = current;
  return `<div class="hero">
<small><em></em> CHAPTER ${pad(h.c + 1)} <span>/ 06</span></small>
<h1>${chapters[h.c]}</h1>
<div class="progress">${Array.from({ length: 11 }, (_, i) => `<i class="${i < h.i || s.next === 66 ? "past" : i === h.i ? "now" : ""}"></i>`).join("")}${icon("Trophies")}</div>
<div class="mission">${icon("aim")}<div><small>${s.next === 66 ? "Campaign complete" : h.boss ? "Legendary hunt" : "Hunt " + pad(h.i + 1) + " / 11"}</small><h3>${h.boss ? h.title : "Hunt " + h.count + " " + h.animal.name}</h3></div></div>
${btn((s.next === 66 ? "Replay finale" : "Start hunt") + icon("arrow"), "hunt" + h.n, "gold start")}
</div><div class="loadout">${btn(icon("Armory") + "<div><small>Equipped</small>" + rifles[s.gun] + "</div>", "page2")}</div>`;
}
function contracts() {
  return (
    '<p>Replay any completed hunt for credits and XP. Only the next campaign hunt unlocks new ground.</p><div class="grid">' +
    hunts
      .slice(0, s.next + 1)
      .reverse()
      .map((h) =>
        btn(
          `<small>${chapters[h.c]} · ${pad(h.n + 1)}</small><h3>${h.count} × ${h.title}</h3>${money(h.pay)} CR per trophy`,
          "hunt" + h.n,
        ),
      )
      .join("") +
    "</div>"
  );
}
function armory() {
  let a = stats(s, g),
    b = stats(s),
    own = s.gear[g],
    price = prices[g];
  return `<div class="shop"><div><div class="line">${btn("‹", "prev")}<h3>${rifles[g]}</h3>${btn("›", "next")}</div><div id="preview"></div><center>Drag to rotate &nbsp; • &nbsp; ${g + 1} / 5</center></div><div>
${["power", "accuracy", "mag", "silent"]
  .map((k, i) => {
    let p = cost(s, g, i),
      delta = a[k] - b[k];
    return `<div class="line"><div>${["Power", "Accuracy", "Capacity", "Suppressor"][i]} &nbsp; <b>${i === 3 ? (a[k] ? "On" : "Off") : a[k]}</b> ${delta ? "(" + (delta > 0 ? "+" : "") + delta + ")" : ""}</div>${own ? btn(p === Infinity ? "Max" : "+ " + money(p) + " CR", "upgrade" + i, "", s.credits < p) : ""}</div>`;
  })
  .join("")}
${btn(own ? (g === s.gun ? "Equipped" : "Equip") : "Buy · " + money(price) + " CR", "buy", "gold", (!own && price > s.credits) || g === s.gun)}
<p>Changes compare with your equipped rifle. Upgrading also equips this rifle.</p></div></div>`;
}
function report(r) {
  let h = hunts[r.n];
  return `<div class="card"><small>${chapters[h.c]} · ${pad(h.n + 1)}</small><h3>${h.title} · +${r.reward} CR</h3>${r.zones.map((z) => (z === "Horns" ? "Horned head" : z) + " " + ratings[z] + "%").join(" → ")}</div>`;
}
function trophies() {
  return (
    '<div class="grid">' +
    legends
      .map(
        (l, i) =>
          `<div class="card">${icon("Trophies")}<h3>${s.next < i * 11 + 10 ? "?" : l}</h3>${s.next > i * 11 + 10 ? "Collected" : chapters[i]}</div>`,
      )
      .join("") +
    '</div><h2>Shot reports</h2><div class="grid">' +
    (s.reports.length
      ? s.reports.slice().reverse().map(report).join("")
      : "Complete a hunt to earn your first trophy.") +
    "</div>"
  );
}
function journal() {
  return `<p>${s.xp} XP · ${s.next} / 66 hunts complete</p><div class="grid">${badges(
    s,
  )
    .map(([name, on]) => `<div class="card">${on ? "★" : "☆"} ${name}</div>`)
    .join("")}</div><h2>Field notes</h2><div class="grid">${fauna
    .map(
      (a, id) =>
        `<div class="card"><small>${hunts
          .filter((h) => h.id === id)
          .map((h) => chapters[h.c])
          .filter((v, i, x) => x.indexOf(v) === i)
          .join(
            " / ",
          )}</small><h3>${a.name}</h3>${a.hostile ? "Charges" : "Flees"} · ${a.horn ? "Horned" : "Unhorned"} · ${s.reports.filter((r) => hunts[r.n].id === id).length} trophies</div>`,
    )
    .join("")}</div>`;
}
function slider() {
  return `<label>Aim sensitivity <input type="range" min=".3" max="2" step=".05" value="${s.sensitivity}"></label>`;
}
function settings() {
  return `${slider()} ${btn("Sound " + (localStorage.mute === "1" ? "off" : "on"), "mute")}
<h2>Local save</h2>${btn("Export save", "export")} <label class="file">Import save<input type="file" accept=".json,application/json"></label>
<h2>Controls</h2><p>Rotate to landscape. Use the left stick or drag the scene. Tap 4× for the scope. The center dot determines impact. On desktop use arrows, Z, Space and R. Escape pauses.</p>
<p>Only shoot the named species. A suppressor buys one warning shot. Targets may flee or charge after that. Finish before they escape or reach you.</p>
<p>Final hit sets trophy value. Heart 120%, lungs 100%, neck or unhorned head 80%, abdomen 50%, body 35%, horned head 0%. Upgrade accuracy to steady legendary hunts.</p>`;
}
function start(h) {
  if (h.n > s.next) return;
  document.body.className = "playing";
  main.innerHTML = `<div id="field"><div class="lens"></div><div class="hud"><button id="pause">II</button><div><small>${h.boss ? h.title : "Target"}</small><h3>${h.animal.name}</h3></div><strong id="clock"></strong><small id="distance"></small></div>
 <div id="reticle"></div><div id="notice"></div><div id="bearing"></div>
 <div id="stick"><i></i></div><button id="scope">4×</button><button id="fire">${icon("aim")}</button><button id="reload">${icon("reload")}<span id="ammo"></span></button>
 <div id="pausePanel" class="modal" hidden><h2>Paused</h2>${slider()}<button id="resume" class="gold">Resume</button><button id="quit">Leave hunt</button></div>
 <div class="rotate">Rotate your phone to landscape ${btn("Back", "leave")}</div></div>`;
  try {
    document.documentElement
      .requestFullscreen?.()
      .then(() => screen.orientation?.lock?.("landscape"))
      .catch(() => {});
  } catch {}
  try {
    play(document.querySelector("#field"), h, s, (error, kills) => {
      if (error === "Hunt abandoned") return render();
      let earned = badges(s).filter((a) => a[1]).length;
      let result = !error && settle(s, h, kills);
      if (result) {
        save();
        sound("win");
      }
      document.body.className = "result";
      main.innerHTML = `<article class="summary"><small>${chapters[h.c]} / ${h.title}</small><h2>${error || "Hunt complete"}</h2>
 ${result ? `<h3>+${result.credits} CR &nbsp; +${result.xp} XP</h3>${badges(s).filter((a) => a[1]).length > earned ? "<p>★ Achievement unlocked</p>" : ""}${result.reports.map(report).join("")}` : btn("Retry", "hunt" + h.n, "gold")}
 ${btn("Return to camp", "page0", result ? "gold" : "")}</article>`;
    });
  } catch (err) {
    stop();
    render();
    alert("Could not start WebGL. " + err.message);
  }
}
main.oninput = (e) => {
  if (e.target.type === "range") {
    s.sensitivity = +e.target.value;
    save();
  }
};
main.onchange = async (e) => {
  if (e.target.type !== "file" || !e.target.files[0]) return;
  try {
    let next = restore(await e.target.files[0].text());
    if (confirm("Replace local progress with this save?")) {
      s = next;
      save();
      render();
    }
  } catch {
    alert("Invalid save file");
  }
};
main.onclick = (e) => {
  let a = e.target.closest("button")?.dataset.action;
  if (!a) return;
  enable();
  let n = Number(a.match(/\d+/)?.[0]);
  if (a === "leave")
    return document
      .querySelector("#quit")
      .dispatchEvent(new Event("pointerdown"));
  if (a.startsWith("page")) {
    g = s.gun;
    return render(n);
  }
  if (a.startsWith("hunt")) return start(hunts[n]);
  if (a === "mute") {
    localStorage.mute = localStorage.mute === "1" ? "0" : "1";
    return render(5);
  }
  if (a === "export") {
    let link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(s)], { type: "application/json" }),
    );
    link.download = "trophy-save.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    return;
  }
  if (a === "next" || a === "prev") g = (g + (a === "next" ? 1 : 4)) % 5;
  else if (buy(s, g, a === "buy" ? undefined : n)) {
    toast = a === "buy" ? rifles[g] + " equipped" : "Upgrade installed";
    sound("win");
    save();
  }
  render(2);
};
render();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
