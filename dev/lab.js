import * as T from "../vendor/three.module.min.js";
import {fieldBuilder,supported} from "../src/wildlife.js";
import {reservePose,fall} from "../src/buck/field.js";
import {pose,collapse} from "../src/motion.js";
import {genome} from "../src/dna.js";
import {deer} from "../src/reserve.js";
import {fauna as african} from "../src/game.js";
import {genetics,seedId} from "../src/genetics.js";
import {studio} from "../src/studio.js";
const fauna=[...african,...deer];
const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);
const options={species:fauna.map(s=>s.name),body:["Field","Classic"],
  angle:["Quarter","Side","Front","Rear","Face","Trophy"],seed:seedId(),sex:["Male","Female"],age:"5",father:"",mother:"",motion:["Still","watch","rest","graze","drink","walk","trot","flee","alert","spar","rub","collapse"],slope:"0",debug:["Off","Joints","Wireframe","Impact"],month:"9",year:"1",nutrition:"1",health:"1",size:"1",form:["Inherited","Typical","Non-typical","Cactus"],boss:["No","Yes"],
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
let view,frame,request=0;
const trail={step(){}};
async function generate(){
  if(!$("form").reportValidity())return;
  cancelAnimationFrame(frame);
  const revision=++request;
  const opt=Object.fromEntries(new FormData($("form")));
  const spec=fauna.find(s=>s.name===opt.species),boss=opt.boss==="Yes";
  const g=genetics(spec,opt.seed,0,boss,{dna:genome(opt.seed,opt.mother?genome(opt.mother):null,opt.father?genome(opt.father):null),sex:opt.sex,size:+opt.size,months:12*Number(opt.age),month:+opt.month,year:+opt.year,nutrition:+opt.nutrition,health:+opt.health,form:opt.form});
  if(opt.coat!=="Inherited")g.coat=opt.coat;
  const wantsRig=opt.body==="Field"&&supported(spec);
  const build=wantsRig?await fieldBuilder([spec]):undefined;
  if(request!==revision)return;
  view?.dispose();
  view=studio($("section"),spec,g,boss,undefined,build);
  if(opt.light==="Dusk"){view.scene.children[1].color.set(0xff8844);view.scene.children[0].intensity=.7}
  const a=view.model;
  const speed=({walk:.8,trot:2,flee:4,collapse:1.2})[opt.motion]??0;
  Object.assign(a,{spec,genes:g,phase:1,dir:1,hurt:0,mode:opt.motion,velocity:speed,
    shadow:new T.Group(),impacts:[{zone:"Lungs",direction:[0,0,-1]}]});
  $("output").textContent=a.bodyVersion??(wantsRig?"Asset missing · classic fallback":
    opt.body==="Classic"?"Classic comparison":"Classic · awaiting model review");
  $("output").dataset.revision=a.bodyVersion??"classic";
  const angle={Side:0,Front:Math.PI/2,Rear:-Math.PI/2,Quarter:.56,Face:.92,Trophy:.33}[opt.angle];
  if(opt.angle==="Face")view.frame(angle,.11,a.head.getWorldPosition(new T.Vector3()),2.8);
  else if(opt.angle==="Trophy"&&a.crownRoot.children.length){
    const center=new T.Box3().setFromObject(a.crownRoot,true).getCenter(new T.Vector3());
    view.frame(angle,.14,center,1.7);
  }else view.frame(angle,.075,undefined,.9);
  const release=[];
  const cleanup=view.dispose;
  view.dispose=()=>{for(const item of release)item.dispose();cleanup()};
  const marker=new T.MeshBasicMaterial({color:0xeabd48,depthTest:false,transparent:true});
  release.push(marker);
  if(opt.debug==="Joints"&&a.meshes){
    const skeleton=new T.SkeletonHelper(a.root);
    skeleton.material.depthTest=false;
    skeleton.renderOrder=4;
    view.scene.add(skeleton);
    release.push(skeleton.geometry,skeleton.material);
  }else if(opt.debug==="Joints")for(const l of [...a.legs,a.neck,a.head]){
    for(const node of [l,l.joint,l.foot].filter(Boolean)){
      const dot=new T.Mesh(new T.SphereGeometry(.029),marker);
      dot.renderOrder=4;node.add(dot);release.push(dot.geometry);
    }
  }
  if(opt.debug==="Wireframe")a.root.traverse(o=>{if(o.isMesh){
    const old=o.material;
    o.material=old.clone();o.material.wireframe=true;
    release.push(o.material,{dispose(){o.material=old}});
  }});
  if(opt.debug==="Impact"){
    const dot=new T.Mesh(new T.SphereGeometry(.06),marker);
    release.push(dot.geometry);
    dot.position.set(.38,-.23,.82);
    if(a.meshes){
      a.root.add(dot);
      dot.position.multiply(a.torso.scale).add(a.torso.position);
    }else a.torso.add(dot);
    a.hurt=.42;
  }
  const height=x=>x*Number(opt.slope);
  if(+opt.slope){
    const plane=new T.Mesh(new T.PlaneGeometry(15,15),new T.MeshBasicMaterial({color:0x596055,wireframe:true}));
    plane.rotation.order="ZXY";plane.rotation.x=-Math.PI/2;plane.rotation.z=Math.atan(+opt.slope);
    view.scene.add(plane);release.push(plane.material,plane.geometry);
  }
  let last=performance.now();
  function tick(now){
    const dt=T.MathUtils.clamp((now-last)/1000,0,.06);last=Math.max(last,now);
    if(a.mode==="collapse"){
      const drop=a.collapse??(a.bone?fall:collapse);
      drop(a,dt,height);
    }else if(a.mode!=="Still"){
      a.hurt=Math.max(0,a.hurt-dt);
      if(a.fieldPose||a.bone)(a.fieldPose??reservePose)(a,dt,trail,now/1000,height);
      else pose(a,dt,speed,height);
    }
    $("output").dataset.state=a.settled?"settled":a.mode;
    view.draw();
    if(!a.settled&&a.mode!=="Still")frame=requestAnimationFrame(tick);
  }
  tick(last);
  $("pre").textContent=JSON.stringify(g,null,2);
  history.replaceState(null,"","?"+new URLSearchParams(opt));
}
$("form").onchange=generate;
$("form").onsubmit=e=>{e.preventDefault();generate()};
$("#reference").onclick=()=>{
  const url=new URL(location.href);
  url.searchParams.set("species","Whitetail");
  url.searchParams.set("body","Field");
  window.open(url,"_blank","noopener");
};
$("#next").onclick=()=>{$("form").elements.seed.value=seedId();generate()};
$("#copy").onclick=()=>navigator.clipboard.writeText(location.href);
$("#photo").onclick=()=>view.photo();
$("#reset").onclick=()=>view.reset();
generate();
