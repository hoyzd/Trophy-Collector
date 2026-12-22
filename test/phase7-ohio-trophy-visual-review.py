"""Staged exact Ohio named-trophy visual fixture; no route, reward, or exposure."""
import base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.getenv("PHASE7_OHIO_TROPHY_REVIEW_DIR","phase7-ohio-trophy-review"));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv("PHASE7_CHROMIUM",pw.chromium.executable_path),args=["--enable-unsafe-swiftshader","--no-sandbox"])
 page=browser.new_page(viewport={"width":844,"height":390},has_touch=True,is_mobile=True,service_workers="block")
 errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
 page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/test/phase7-clue-fixture.html"))
 result=page.evaluate("""async()=>{
  const T=await import('/vendor/three.module.min.js'),{species}=await import('/src/game.js'),{fieldBuilder}=await import('/src/wildlife.js');
  const {ohioRequiredTrophyDrafts}=await import('/planning/v4OhioRequiredTrophyData.js'),{attachOhioSurvivorMark}=await import('/planning/v4OhioSurvivorMark.js');
  const {renderedCrown}=await import('/src/v4RenderedCrown.js'),{measureCrownV1}=await import('/src/v4CrownMeasure.js'),{sameArchivedData}=await import('/src/v4ExpansionTrophyIdentity.js');
  const {profile}=ohioRequiredTrophyDrafts(species)[4],spec=species.find(s=>s.name===profile.species);
  const scene=new T.Scene();scene.background=new T.Color(0x73806a);
  scene.add(new T.HemisphereLight(0xfff5df,0x978771,1.8));const sun=new T.DirectionalLight(0xffebc8,2.4);sun.position.set(3,5,5);scene.add(sun);
  const floor=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:0x6e7159}));floor.rotation.x=-Math.PI/2;floor.position.y=-.007;scene.add(floor);
  const build=await fieldBuilder([spec],{strict:true}),actor=Object.assign(build(scene,spec,false,profile.genes),{spec,genes:profile.genes});
  const mark=attachOhioSurvivorMark(actor,profile,species);
  if(!mark)throw Error("No actual skinned surface attachment on the candidate model");
  const crown=renderedCrown(actor.crownRoot,spec,profile.genes);
  if(!crown||!sameArchivedData(measureCrownV1(crown.parts),profile.genes.metrics))throw Error("Actual rendered crown differs from pinned phenotype");
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(844,390,false);
  const camera=new T.PerspectiveCamera(39,844/390,.025,120),canvas=document.createElement('canvas');canvas.width=844;canvas.height=390;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),rows=[];
  function render(){renderer.render(scene,camera);renderer.getContext().finish();ctx.drawImage(renderer.domElement,0,0);return ctx.getImageData(0,0,844,390).data;}
  function snapshot(name,close=false){
   if(!mark.update())throw Error("Lost articulated skin attachment");
   const center=close?mark.group.getWorldPosition(new T.Vector3()):new T.Vector3(0,.85,0);
   camera.position.copy(center).add(new T.Vector3(close?.20:.4,close?.11:.28,close?.72:3.7));camera.lookAt(center);camera.updateMatrixWorld(true);
   mark.group.visible=true;const present=render(),image=renderer.domElement.toDataURL('image/jpeg',.94);
   mark.group.visible=false;const absent=render();let pixels=0;
   for(let i=0;i<present.length;i+=4)if(Math.abs(present[i]-absent[i])+Math.abs(present[i+1]-absent[i+1])+Math.abs(present[i+2]-absent[i+2])>18)pixels++;
   mark.group.visible=true;
   rows.push({name,pixels,position:mark.group.getWorldPosition(new T.Vector3()).toArray(),image});
  }
  snapshot("standing",false);snapshot("standing-mark-detail",true);
  for(let i=0;i<6;i++){actor.pose(i*.8,.85,0,0);snapshot("walking-"+i,false);}
  actor.pose(2.1,0,.75,0);snapshot("alert-motion",false);
  const evidence=mark.candidateEvidence();mark.dispose();actor.dispose();renderer.dispose();
  return {rows,evidence,renderedCrownPoints:crown.parts.length,score:profile.genes.score,identity:profile.genes.seed,bodyVersion:profile.bodyVersion};
 }""")
 assert not errors,errors
 for row in result["rows"]:
  data=row.pop("image");(out/f"{row['name']}.jpg").write_bytes(base64.b64decode(data.split(",",1)[1]))
 (out/"review.json").write_text(json.dumps(result,indent=2))
 print(json.dumps(result,indent=2),flush=True)
 browser.close()
 assert result["evidence"]["reviewed"] is False and len(result["rows"])==9
 assert all(r["pixels"]>8 for r in result["rows"]), "Marker not visibly exposed in one or more reviewed poses; artifacts retained."
 assert len({tuple(round(v,4) for v in r["position"]) for r in result["rows"] if r["name"].startswith("walking")})>1, "Marker did not move with actual skin."
