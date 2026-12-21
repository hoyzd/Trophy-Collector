import {build} from "./build.js";

const sw = navigator.serviceWorker;
let registration, applying = false, lastCheck = 0;
let status = sw ? "Checking offline build…" : "Offline updates unavailable in this browser.";
const ready = () => registration?.waiting?.state === "installed";
const busy = () => !!registration?.installing;
const unavailable = "Could not verify the update. Keep playing and try again when online.";

export function campBuild(){
  return '<small id="campBuild">'+(ready() ? "Update ready" : "v"+build)+'</small>';
}
export function updatePanel(){
  return `<div class="releasePanel"><strong>Trophy Collector · v${build}</strong>
    <p id="releaseStatus" role="status">${status}</p>
    <button data-action="checkRelease" ${!sw||busy()||applying?"disabled":""}>${ready()?"Apply update":"Check for updates"}</button></div>`;
}
function show(message){
  status = message;
  const info = document.getElementById("releaseStatus");
  if(info) {
    info.textContent = message;
    const button = info.nextElementSibling;
    button.disabled = !sw || busy() || applying;
    button.textContent = ready() ? "Apply update" : "Check for updates";
  }
  const camp = document.getElementById("campBuild");
  if(camp) camp.textContent = ready() ? "Update ready" : "v"+build;
}
function observe(worker){
  const refresh = () => {
    if(worker.state==="redundant") show(unavailable);
    else if(worker.state==="activated") show("Offline build ready.");
    else if(worker.state==="installed" && sw.controller) show("Update verified. Apply here to restart at camp.");
    else show("Preparing offline files…");
  };
  worker.addEventListener("statechange",refresh);
  refresh();
}
async function check(){
  if(!sw || applying || busy()) return;
  lastCheck = Date.now();
  try {
    if(!registration){
      registration = await sw.register("./sw.js",{updateViaCache:"none"});
      registration.addEventListener("updatefound",()=>{
        if(registration.installing) observe(registration.installing);
      });
    } else if(!ready()){
      show("Checking for updates…");
      await registration.update();
    }
    if(ready()) show("Update verified. Apply here to restart at camp.");
    else if(busy()) observe(registration.installing);
    else if(registration.active) show("Current release installed.");
  } catch { show(unavailable); }
}

function unlock(message) {
  applying=false;
  document.querySelector("main").inert=false;
  show(message);
}
export function checkRelease(prepare){
  if(!ready()) return check();
  if(applying || !document.getElementById("releaseStatus")) return;
  if(typeof prepare==="function"&&!prepare()){show("Save could not be verified. Export a backup before applying the update.");return;}
  applying=true;
  document.querySelector("main").inert=true;
  show("Switching builds…");
  registration.waiting.postMessage("apply-release");
  setTimeout(()=>{if(applying) unlock("Close all game windows and reopen to finish updating.");},12000);
}
export function startUpdates(){
  if(!sw) return;
  sw.addEventListener("controllerchange",()=>{
    if(applying && document.getElementById("releaseStatus")) location.reload();
  });
  sw.addEventListener("message",event=>{
    if(applying && event.data==="close-other-windows")
      unlock("Close other Trophy Collector windows, then tap Apply update.");
  });
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden && Date.now()-lastCheck>60000) check();
  });
  window.addEventListener("online",check);
  check();
}
