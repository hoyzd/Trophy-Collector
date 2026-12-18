import * as T from "../vendor/three.module.min.js";
import {pose,collapse} from "../src/motion.js";
import {genome} from "../src/dna.js";
import {deer} from "../src/reserve.js";
import {fauna as african} from "../src/game.js";
import {genetics,seedId} from "../src/genetics.js";
import {studio} from "../src/studio.js";
const fauna=[...african,...deer];
const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);
const options={species:fauna.map(s=>s.name),seed:seedId(),sex:["Male","Female"],age:"5",father:"",mother:"",motion:["Still","watch","rest","graze","drink","walk","trot","flee","alert","spar","rub","collapse"],slope:"0",debug:["Off","Joints","Wireframe","Impact"],month:"9",year:"1",nutrition:"1",health:"1",size:"1",form:["Inherited","Typical","Non-typical","Cactus"],boss:["No","Yes"],
  coat:["Inherited","Natural","Albino","Leucistic","Piebald","Melanistic","Pale"],light:["Day","Dusk"]};
for(const [key,values] of Object.entries(options)){
  const label=document.createElement("label");
  label.textContent=key;
  const input=document.createElement(Array.isArray(values)?"select":"input");
  input.name=key;
  if(input.tagName==="SELECT")for(const value of values) input.add(new Option(value,value));
  else{
    if(!["seed","father","mother"].includes(key)){
      input.type="number";
      input.step="0.01";
      input.min=key==="slope"?-.12:key==="size"?.5:0;
      input.max=({age:60,year:200,month:11,slope:.12,size:1.5})[key]??1;
    }
    input.value=values;
  }
  const param=params.get(key);
  if(param && (input.tagName==="INPUT" || values.includes(param)))input.value=param;
  label.append(input);
  $("form").append(label);
}
let view,frame;
function generate(){
  if(!$("form").reportValidity())return;
  cancelAnimationFrame(frame);
  const opt=Object.fromEntries(new FormData($("form")));
  const spec=fauna.find(s=>s.name===opt.species),boss=opt.boss==="Yes";
  const g=genetics(spec,opt.seed,0,boss,{dna:genome(opt.seed,opt.mother?genome(opt.mother):null,opt.father?genome(opt.father):null),sex:opt.sex,size:+opt.size,months:12*Number(opt.age),month:+opt.month,year:+opt.year,nutrition:+opt.nutrition,health:+opt.health,form:opt.form});
  if(opt.coat!=="Inherited")g.coat=opt.coat;
  view?.dispose();
  view=studio($("section"),spec,g,boss);
  if(opt.light==="Dusk"){view.scene.children[1].color.set(0xff8844);view.scene.children[0].intensity=.7}
  const a=view.model;
  Object.assign(a,{spec,genes:g,phase:1,mode:opt.motion,velocity:1.2});
  const marker=new T.MeshBasicMaterial({color:0xeabd48,depthTest:false,transparent:true});
  if(opt.debug==="Joints")for(const l of [...a.legs,a.neck,a.head]){
    for(const node of [l,l.joint,l.foot].filter(Boolean)){
      const dot=new T.Mesh(new T.SphereGeometry(.029),marker);
      dot.renderOrder=4;node.add(dot);
    }
  }
  if(opt.debug==="Wireframe")a.root.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.wireframe=true}});
  if(opt.debug==="Impact"){
    const dot=new T.Mesh(new T.SphereGeometry(.06),marker);
    a.torso.add(dot);dot.position.set(.38,-.23,.82);a.hurt=.42;
  }
  const height=x=>x*Number(opt.slope);
  if(+opt.slope){
    const plane=new T.Mesh(new T.PlaneGeometry(15,15),new T.MeshBasicMaterial({color:0x596055,wireframe:true}));
    plane.rotation.order="ZXY";plane.rotation.x=-Math.PI/2;plane.rotation.z=Math.atan(+opt.slope);
    view.scene.add(plane);
  }
  let last=performance.now();
  function tick(now){
    const dt=Math.min(.06,(now-last)/1000);last=now;
    if(a.mode==="collapse")collapse(a,dt,height);
    else if(a.mode!=="Still")pose(a,dt,a.mode==="walk"?.8:a.mode==="trot"?2:a.mode==="flee"?4:0,height);
    view.draw();
    if(!a.settled&&a.mode!=="Still")frame=requestAnimationFrame(tick);
  }
  tick(last);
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
