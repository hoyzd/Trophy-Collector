"""Actual whitetail rig physics on flat and sloped terrain; no FPS claim."""
import json
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page()
    page.goto("http://127.0.0.1:3000/")
    rows=page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {prepare}=await import('./src/buck/model.js');
      const {fall}=await import('./src/buck/field.js');
      const {deer}=await import('./src/reserve.js');
      const {genetics}=await import('./src/genetics.js');
      const make=await prepare(false),scene=new T.Scene(),result=[],frames=[];
      scene.background=new T.Color(0x929e8e);
      scene.add(new T.HemisphereLight(0xfff3dc,0x5d624d,2.1));
      const sun=new T.DirectionalLight(0xffe7ce,2.6);sun.position.set(4,6,5);scene.add(sun);
      const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
      renderer.setSize(480,300,false);renderer.setPixelRatio(1);
      const camera=new T.PerspectiveCamera(37,480/300,.05,60);
      const ground=new T.Mesh(new T.PlaneGeometry(18,18,24,24),new T.MeshStandardMaterial({color:0x6e7753,roughness:1,side:T.DoubleSide}));
      ground.rotation.x=-Math.PI/2;scene.add(ground);
      const capture=(a,i,k)=>{
        const p=a.root.position;
        camera.position.set(p.x+2.4,p.y+1.45,p.z+3.15);camera.lookAt(p.x,p.y+.48*a.genes.unit,p.z);
        renderer.render(scene,camera);
        frames.push({name:'deer-'+i+'-frame-'+String(k).padStart(3,'0'),image:renderer.domElement.toDataURL('image/png').split(',')[1]});
      };
      for(const [i,life] of [{months:72},{months:36,sex:'Female'},{months:4},{months:72,form:'Non-typical'}].entries()){
        const genes=genetics(deer[0],(i+10).toString(16).repeat(32),0,false,{...life,farmRack:2});
        const a={...make(scene,deer[0],false,genes),genes,shadow:new T.Group(),ragdollEnabled:true,
          velocity:i%2?3.1:.7,phase:i,impacts:[{zone:i%2?'Abdomen':'Neck',direction:[0,0,i%2?-1:1]}]};
        const height=i%2?(x,z)=>-.12*x+.045*z:()=>0;
        ground.rotation.x=0;
        ground.geometry.dispose();ground.geometry=new T.PlaneGeometry(18,18,24,24);
        const gp=ground.geometry.attributes.position;
        for(let j=0;j<gp.count;j++){
          const x=gp.getX(j),z=-gp.getY(j);
          // Use a fixed parametric plane; reconstruct on every case.
          gp.setXYZ(j,x,height(x,z),z);
        }
        // The next animal must start from a fresh planar grid.
        gp.needsUpdate=true;ground.geometry.computeVertexNormals();
        a.root.rotation.order='YXZ';a.root.position.y=height(0,0);
        a.pose(.3,.8,i%2?.6:0);a.root.updateMatrixWorld(true);
        const initial=a.bone('FrontLowerLeft').rotation.z;
        capture(a,i,0);
        let maxChange=0;
        for(let k=0;k<240&&!a.settled;k++){
          fall(a,1/60,height);
          if([17,35,59,95].includes(k))capture(a,i,k+1);
          maxChange=Math.max(maxChange,Math.abs(a.bone('FrontLowerLeft').rotation.z-initial));
          if(!a.root.position.toArray().every(Number.isFinite))throw Error('nonfinite body');
          if(a.ragdoll.joints.some(j=>j.angle<j.min-1e-7||j.angle>j.max+1e-7))throw Error('joint limit');
        }
        if(!a.settled||!a.ragdoll.contacts||maxChange<.05)throw Error('no articulated settlement '+JSON.stringify({
          specimen:i,settled:a.settled,contacts:a.ragdoll.contacts,meshContacts:a.ragdoll.meshContacts??0,maxChange,
          steps:a.ragdoll.steps,roll:a.root.rotation.x,quiet:a.ragdoll.quiet,position:a.root.position.toArray()}));
        let bottom=Infinity;const p=new T.Vector3();
        for(const mesh of [...a.meshes,...a.crownRoot.children.filter(o=>o.isMesh)]){
          for(let k=0;k<mesh.geometry.attributes.position.count;k++){
            mesh.getVertexPosition(k,p).applyMatrix4(mesh.matrixWorld);bottom=Math.min(bottom,p.y-height(p.x,p.z));
          }
        }
        if(Math.abs(bottom)>.002)throw Error('settled terrain contact '+bottom);
        const travel=Math.hypot(a.root.position.x,a.root.position.z);
        if(travel>3.5)throw Error('excessive collapse sliding '+JSON.stringify({specimen:i,travel,steps:a.ragdoll.steps}));
        const settled=a.root.matrixWorld.toArray(),steps=a.ragdoll.steps;
        for(let k=0;k<30;k++)fall(a,1/60,height);
        if(steps!==a.ragdoll.steps||settled.some((x,k)=>x!==a.root.matrixWorld.elements[k]))throw Error('settled solver still moving');
        result.push({unit:genes.unit,roll:a.root.rotation.x,steps,contacts:a.ragdoll.contacts,meshContacts:a.ragdoll.meshContacts??0,bottom,maxChange,x:a.root.position.x,travel,slept:a.ragdoll.quiet>.35});
        capture(a,i,240);
        a.root.removeFromParent();a.dispose();
      }
      // Compare the exact same rig and initial momentum with and without
      // a solid obstacle placed in the travel path, using real contacts.
      const contactRows=[];
      for(const blocked of [false,true,'rock']){
        const genes=genetics(deer[0],'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',0,false,{months:72,farmRack:2});
        const a={...make(scene,deer[0],false,genes),genes,shadow:new T.Group(),ragdollEnabled:true,
          velocity:3.5,phase:0,impacts:[{zone:'Neck',direction:[0,0,1]}]};
        a.pose(.3,.8,.6);a.root.updateMatrixWorld(true);
        if(blocked===true)a.ragdollObstacles=[{x:a.torso.scale.x*genes.unit+.48,z:0,r:.24,h:4}];
        if(blocked==='rock'){
          const foot=a.bone('FrontFootLeft').getWorldPosition(new T.Vector3());
          a.ragdollObstacles=[{kind:'rock',x:foot.x+.08,y:Math.max(.1,foot.y-.025),z:foot.z,r:.36,rx:.36,ry:.22,rz:.25,yaw:.2}];
        }
        for(let k=0;k<240&&!a.settled;k++)fall(a,1/60,()=>0);
        if(!a.settled)throw Error('prop case never settled');
        contactRows.push({blocked,x:a.ragdoll.center.x,contacts:a.ragdoll.propContacts??0});
        a.root.removeFromParent();a.dispose();
      }
      if(contactRows[1].contacts===0||contactRows[2].contacts===0||contactRows[0].contacts!==0)throw Error('solid contact missing '+JSON.stringify(contactRows));
      renderer.dispose();ground.geometry.dispose();ground.material.dispose();
      return {rows:result,frames,contactRows};
    }""")
    assert len(rows["rows"])==4,rows["rows"]
    print("Actual whitetail articulated collapse:",json.dumps(rows["rows"]),flush=True)
    print("Solid trunk comparison:",json.dumps(rows["contactRows"]),flush=True)
    folder=Path("ragdoll-review")
    folder.mkdir(exist_ok=True)
    for frame in rows["frames"]:
        (folder/(frame["name"]+".png")).write_bytes(base64.b64decode(frame["image"]))
    browser.close()
