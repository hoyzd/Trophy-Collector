// Presentation only: no wallet writes, unlocks, save fields or random rewards.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const palette=Object.freeze([0xc1ccc7,0x78d991,0x7dbbfa,0xc89bfa,0xf3ca75,0xf76b81,0xe2f7ff,0xcaa7ef]);
export const rarityLight=tier=>palette[Number.isInteger(tier)&&tier>=0&&tier<palette.length?tier:0];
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
 d.setAttribute("aria-label",detail?.title??"Rank up");
 const wrap=document.createElement("div");wrap.className="reward-ceremony";
 const over=document.createElement("small");over.textContent=detail?.kicker??(detail?"Trophy secured":"Career progression");
 const emblem=document.createElement("span");emblem.className="reward-emblem";emblem.setAttribute("aria-hidden","true");emblem.textContent=detail?"✓":"✦";
 if(detail?.art){emblem.classList.add("reward-art");emblem.replaceChildren(detail.art.cloneNode(true));}
 const h=document.createElement("h2");h.textContent=detail?.title??"Rank up!";
 const big=document.createElement("strong");big.textContent=detail?.name??"Rank "+rank.to;
 const sub=document.createElement("p");sub.textContent=detail?.subtitle??(detail?"Added to your collection":"Rank "+rank.from+" → "+rank.to);
 if(rank&&detail){const level=document.createElement("span");level.className="reward-rank";level.textContent="Rank up! "+rank.from+" → "+rank.to;sub.append(document.createElement("br"),level)}
 const close=document.createElement("button");close.className="gold";close.textContent="Continue";
 wrap.append(over,emblem,h,big,sub,close);d.append(wrap);
 close.onclick=()=>d.close();d.onclose=()=>d.remove();
 document.body.append(d);d.showModal();close.focus();
 return d;
}
export function revealPlaque(host,slot){
 const p=host.querySelector('.plaque[data-action="plaque'+slot+'"].won');
 if(p)p.classList.add("fresh-plaque");
 return p?.querySelector(".medal > span")??null;
}
export function flashUpgrade(host){
 const target=host.querySelector("#preview")??host.querySelector(".page2");
 if(!target)return;target.classList.add("fresh-upgrade");
 target.addEventListener("animationend",()=>target.classList.remove("fresh-upgrade"),{once:true});
}
