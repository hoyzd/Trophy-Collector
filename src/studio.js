import {fusedCrown} from "./bone.js";
import {crown} from "./anatomy.js";
import * as T from "../vendor/three.module.min.js";
import { animal } from "./models.js";
import { light } from "./world.js";

// Independent of the hunt renderer and player state. Render on demand.
export function studio(host,spec,g,boss=false,side,build=animal) {
  const renderer=new T.WebGLRenderer({antialias:true});
  const canvas=renderer.domElement, scene=new T.Scene(), camera=new T.PerspectiveCamera(31,1,.01,180);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  canvas.style.cssText="display:block;width:100%;height:100%;touch-action:none";
  host.replaceChildren(canvas);
  light(scene);
  // A small studio backdrop also appears in exported photographs.
  const backdrop=document.createElement("canvas");
  backdrop.width=backdrop.height=256;
  const ctx=backdrop.getContext("2d");
  const gradient=ctx.createRadialGradient(128,110,4,128,110,182);
  gradient.addColorStop(0,"#657565");
  gradient.addColorStop(.62,"#30463e");
  gradient.addColorStop(1,"#101b19");
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,256,256);
  scene.background=new T.CanvasTexture(backdrop);
  scene.background.colorSpace=T.SRGBColorSpace;
  const rim=new T.DirectionalLight(0xc7dffc,2);
  rim.position.set(4,3,-6);
  scene.add(rim);
  let model;
  const refine=build===animal && spec.name==="Whitetail" && g.rack===3 && g.development>0 && g.development<160;
  function releaseRack(root){
    const materials=new Set();
    root.traverse(o=>{
      o.geometry?.dispose();
      if(o.material)materials.add(o.material);
    });
    if(refine)for(const mat of materials)mat.dispose();
  }
  if(side){
    const root=refine?fusedCrown(scene,spec,g,side):crown(scene,spec,g,false,side);
    model={root,crownRoot:root,dispose(){releaseRack(root)}};
  }else model=build(scene,spec,boss,g);
  if(!side && refine){
    // Keep all original child indices for saved contacts. Point proxies
    // and the fused meshes live in the same local space as the field rack.
    const group=model.crownRoot;
    group.clear();
    const rack=fusedCrown(group,spec,g);
    group.add(...rack.children);
    rack.removeFromParent();
    const dispose=model.dispose;
    model.dispose=()=>{releaseRack(group);dispose()};
  }
  model.display?.();
  const box=new T.Box3().setFromObject(model.root,true);
  const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
  let yaw=side?1.18:.56, pitch=.11, zoom=1, focus=center.clone(), disposed=false;
  const clamp=T.MathUtils.clamp;
  const fitDistance=()=>Math.max(size.y,size.x/camera.aspect,size.z)*2.05+size.x*.18;
  let selection,previousOrbit;
  function focusPart(part){
    if(!part)return;
    selection=part;
    const bounds=new T.Box3().setFromObject(part,true);
    if(bounds.isEmpty())return;
    bounds.getCenter(focus);
    // Approach the visible flank of the selected measurement. A fixed
    // angle hides the far tusk behind the jaw. Rhino horns are in line.
    previousOrbit??=[yaw,pitch];
    if(!side){
      const flank=focus.z<center.z?-1:1;
      yaw=spec.type==="rhino"?.15:Math.PI/2-flank*(g.feature==="Tusk"?1.22:1.04);
      pitch=g.feature==="Tusk"?.06:.16;
    }
    fitPart();
    draw();
  }
  function fitPart(){
    const radius=new T.Box3().setFromObject(selection,true).getSize(new T.Vector3()).length()/2;
    const angle=Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(camera.aspect,1));
    zoom=clamp(fitDistance()*Math.sin(angle)*.88/radius,.6,8);
  }
  function draw(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h||disposed)return;
    if(camera.aspect!==w/h || Math.abs(canvas.clientWidth*renderer.getPixelRatio()-canvas.width)>1)
      renderer.setSize(w,h,false);
    const resized=camera.aspect!==w/h;
    camera.aspect=w/h;
    if(selection&&resized)fitPart();
    const distance=fitDistance()/zoom;
    camera.position.setFromSphericalCoords(distance,Math.PI/2-pitch,yaw).add(focus);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  const pointers=new Map();
  function span(){
    const [a,b]=pointers.values();
    return b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0;
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
  canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.onpointermove=e=>{
    const old=pointers.get(e.pointerId);
    if(!old)return;
    selection=null;
    const gap=span();
    pointers.set(e.pointerId,e);
    if(gap)zoom=clamp(zoom*span()/gap,.6,14);
    else{
      yaw-=(e.clientX-old.clientX)*.012;
      pitch=clamp(pitch+(e.clientY-old.clientY)*.012,-1.52,1.52);
    }
    draw();
  };
  canvas.onwheel=e=>{selection=null;e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.6,14);draw()};
  canvas.ondblclick=e=>{
    const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera);
    const hit=ray.intersectObject(model.root)[0];
    if(hit){selection=null;focus.copy(hit.point);zoom=4;draw()}
  };
  const observer=new ResizeObserver(draw);
  observer.observe(host);
  draw();
  return {scene,model,draw,canvas,
    // Explicit camera presets let visual tests exercise the same orbit viewer.
    frame(azimuth,elevation,target,magnification=1,distance){
      selection=previousOrbit=null;
      yaw=azimuth;pitch=elevation;focus.copy(target??center);zoom=distance?fitDistance()/distance:magnification;draw();
    },
    camera,renderer,
    focusPart,
    reset(){
      if(previousOrbit)[yaw,pitch]=previousOrbit;
      selection=previousOrbit=null;
      zoom=1;focus.copy(center);draw();
    },
    centerOn(o,factor=2){selection=null;o.getWorldPosition(focus);zoom=factor;draw()},
    photo(caption){
      draw();
      const link=document.createElement("a");
      link.download=spec.name+"-"+g.seed.slice(0,8)+".png";
      let image=canvas;
      if(caption){
        image=document.createElement("canvas");
        image.width=canvas.width;
        image.height=canvas.height;
        const ctx=image.getContext("2d"),h=image.height;
        ctx.drawImage(canvas,0,0);
        ctx.fillStyle="#101515ca";
        ctx.fillRect(0,h*.89,image.width,h*.11);
        ctx.fillStyle="#f4d194";
        ctx.font="bold "+h*.044+"px sans-serif";
        ctx.fillText(caption,h*.03,h*.962,image.width-h*.06);
      }
      link.href=image.toDataURL();
      link.click();
    },
    dispose(){
      disposed=true;
      observer.disconnect();
      model.dispose?.();
      scene.background.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }};
}
