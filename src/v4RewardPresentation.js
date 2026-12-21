// Presentation only: no wallet writes, unlocks, save fields or random rewards.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export const rankAt=xp=>Math.floor(Math.sqrt((nat(xp)?xp:0)/125))+1;
export function rankAdvance(before,after){
 if(!nat(before)||!nat(after)||after<=before)return null;
 const from=rankAt(before),to=rankAt(after);
 return to>from?{from,to,before,after}:null;
}
export function rewardFrame(value,progress){
 if(!nat(value))return 0;
 const t=Number.isFinite(progress)?Math.max(0,Math.min(1,progress)):1;
 return Math.min(value,Math.floor(value*(1-(1-t)**3)));
}
export function oncePerReceipt(){
 const used=new WeakSet();
 return report=>{
  if(!report||typeof report!=="object"||used.has(report))return false;
  used.add(report);return true;
 };
}
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
export function animateReward(node,value,unit,duration=680){
 const finish=()=>node.textContent="+"+value.toLocaleString("en-US")+" "+unit;
 finish();
 if(!nat(value)||value===0||reduced())return;
 const start=performance.now();
 const draw=now=>{
  if(!node.isConnected)return;
  const t=(now-start)/duration;
  if(t>=1){finish();return}
  node.textContent="+"+rewardFrame(value,t).toLocaleString("en-US")+" "+unit;
  requestAnimationFrame(draw);
 };
 requestAnimationFrame(draw);
}
export function celebrate(rank,detail){
 if(!rank&&!detail)return null;
 const d=document.createElement("dialog");d.className="reward-celebration";
 d.setAttribute("aria-label",rank?"Rank up":detail.title);
 const wrap=document.createElement("div");wrap.className="reward-ceremony";
 const over=document.createElement("small");over.textContent=rank?"Career progression":detail.kicker??"Trophy secured";
 const emblem=document.createElement("span");emblem.className="reward-emblem";emblem.setAttribute("aria-hidden","true");emblem.textContent=rank?"✦":"✓";
 const h=document.createElement("h2");h.textContent=rank?"Rank up!":detail.title;
 const big=document.createElement("strong");big.textContent=rank?"Rank "+rank.to:detail.name;
 const sub=document.createElement("p");sub.textContent=rank?"Rank "+rank.from+" → "+rank.to:detail.subtitle??"Added to your collection";
 const close=document.createElement("button");close.className="gold";close.textContent="Continue";
 wrap.append(over,emblem,h,big,sub,close);d.append(wrap);
 close.onclick=()=>d.close();d.onclose=()=>d.remove();
 document.body.append(d);d.showModal();close.focus();
 return d;
}
export function revealPlaque(host,slot){
 const p=host.querySelector('.plaque[data-action="plaque'+slot+'"].won');
 if(p)p.classList.add("fresh-plaque");
}
export function flashUpgrade(host){
 const target=host.querySelector("#preview")??host.querySelector(".page2");
 if(!target)return;target.classList.add("fresh-upgrade");
 target.addEventListener("animationend",()=>target.classList.remove("fresh-upgrade"),{once:true});
}
