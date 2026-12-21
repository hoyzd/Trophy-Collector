import {lifetimeAntlers} from "./v4GrowthHistory.js";
import {studio} from "./studio.js";

// A historical preview is isolated from the actual trophy, its certificate,
// impact replay and saved measurements. At most one extra studio exists.
export function growthViewer(dialog,view,entry,entries,beforePreview=()=>{}){
 const frames=lifetimeAntlers(entry,entries);if(frames.length<2)return;
 const stage=dialog.querySelector(".stage"),notes=dialog.querySelector(".notes"),showcase=dialog.querySelector(".showcase");
 const bar=document.createElement("div");
 bar.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:4px;padding:3px 8px;min-width:0;font-size:10px;color:#d4dacf";
 const back=document.createElement("button"),next=document.createElement("button"),label=document.createElement("span");
 for(const b of [back,next]){b.type="button";b.style.cssText="padding:3px 7px;min-width:44px;flex:none;font-size:11px"}
 back.textContent="Age −";back.setAttribute("aria-label","Age back");
 next.textContent="Age +";next.setAttribute("aria-label","Age forward");
 label.style.cssText="text-align:center;min-width:0;line-height:1.2";label.setAttribute("aria-live","polite");
 bar.append(back,label,next);stage.after(bar);
 showcase.style.gridTemplateRows="auto minmax(0,1fr) auto auto";stage.style.position="relative";
 const latest=frames.length-1;let index=latest,preview,host;
 const release=()=>{preview?.dispose();preview=undefined;host?.remove();host=undefined;view.canvas.style.visibility="";};
 function render(){
  const frame=frames[index];back.disabled=index===0;next.disabled=index===latest;
  label.textContent=frame.age+" yr · "+frame.source+(index!==latest?" · Preview only":"");
 }
 function restore(){release();index=latest;view.draw();render()}
 function step(direction){
  const i=Math.max(0,Math.min(latest,index+direction));if(i===index)return;
  beforePreview();
  if(i===latest)return restore();
  release();
  try{
   host=document.createElement("div");host.style.cssText="position:absolute;inset:0";stage.append(host);
   view.canvas.style.visibility="hidden";
   preview=studio(host,entry.spec,frames[i].genes,false);
   index=i;render();
  }catch(error){restore();label.textContent="Historical preview unavailable";console.warn(error)}
 }
 back.onclick=()=>step(-1);next.onclick=()=>step(1);
 // Trophy tools always operate on the actual harvest, never the preview.
 const actual=()=>{if(index!==latest)restore()};
 dialog.addEventListener("click",e=>{if(e.target.closest("[data-cmd]"))actual()},true);
 notes.addEventListener("click",actual,true);
 dialog.addEventListener("close",()=>{notes.removeEventListener("click",actual,true);release()},{once:true});
 render();
}
