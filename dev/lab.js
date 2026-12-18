import {fauna} from "../src/game.js";
import {genetics,seedId} from "../src/genetics.js";
import {studio} from "../src/studio.js";
const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);
const options={species:fauna.map(s=>s.name),seed:seedId(),boss:["No","Yes"],
  coat:["Inherited","Natural","Albino","Leucistic","Piebald","Melanistic","Pale"],light:["Day","Dusk"]};
for(const [key,values] of Object.entries(options)){
  const label=document.createElement("label");
  label.textContent=key;
  const input=document.createElement(Array.isArray(values)?"select":"input");
  input.name=key;
  if(input.tagName==="SELECT")for(const value of values) input.add(new Option(value,value));
  else input.value=values;
  const param=params.get(key);
  if(param && (input.tagName==="INPUT" || values.includes(param)))input.value=param;
  label.append(input);
  $("form").append(label);
}
let view;
function generate(){
  const opt=Object.fromEntries(new FormData($("form")));
  const spec=fauna.find(s=>s.name===opt.species),boss=opt.boss==="Yes";
  const g=genetics(spec,opt.seed,0,boss);
  if(opt.coat!=="Inherited")g.coat=opt.coat;
  view?.dispose();
  view=studio($("section"),spec,g,boss);
  if(opt.light==="Dusk"){view.scene.children[1].color.set(0xff8844);view.scene.children[0].intensity=.7}
  view.draw();
  $("pre").textContent=JSON.stringify(g,null,2);
  history.replaceState(null,"","?"+new URLSearchParams(opt));
}
$("form").onchange=generate;
$("form").onsubmit=e=>{e.preventDefault();generate()};
$("#next").onclick=()=>{$("form").elements.seed.value=seedId();generate()};
$("#copy").onclick=()=>navigator.clipboard.writeText(location.href);
$("#photo").onclick=()=>view.photo();
$("#reset").onclick=()=>view.reset();
generate();
