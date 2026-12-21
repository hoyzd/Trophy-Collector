"""Verify Ohio sightlines against the actual rendered meshes in a disposable browser."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(service_workers="block",viewport={"width":844,"height":390})
    page.goto(os.getenv("GAME_URL","http://127.0.0.1:3000/"))
    print(page.evaluate("""async()=>{
      const T=await import('./vendor/three.module.min.js');
      const {prepare}=await import('./src/buck/model.js');
      const {farmPose,fall}=await import('./src/buck/field.js');
      const {deer}=await import('./src/reserve.js');
      const {genetics}=await import('./src/genetics.js');
      const {ohioWorld}=await import('./src/ohioWorld.js');
      const {loadOhio}=await import('./src/assets.js');
      const {rangeAt,habitats,clearing}=await import('./src/landscape.js');
      const [create,assets]=await Promise.all([prepare(false),loadOhio()]);
      const scene=new T.Scene(), w={key:'6'.repeat(32),seconds:12,farm:{site:0,plots:habitats.map(()=>({}))}};
      const env=ohioWorld(scene,w,assets);
      const trip={site:0,start:0,speed:1,dir:1,stop:0,lane:0,wait:10};
      const seed='ccccccccccccccccccccccccccccccaf', genes=genetics(deer[0],seed,0,false,{months:72});
      const a={...create(scene,deer[0],false,genes),genes,phase:0,hurt:0,
        shadow:new T.Group(),record:{trip},impacts:[{direction:[0,0,1]}]};
      const origin=new T.Vector3(),ray=new T.Raycaster(),stats=[];
      for(const site of [1,2,3,4,5,0]){
        trip.site=w.farm.site=site;env.switchTo(site);env();
        const plots=scene.children.filter(node=>node.isGroup && node.visible &&
          node.children.some(m=>m.isInstancedMesh));
        if(plots.length!==1)throw Error('Unexpected active plot count '+plots.length);
        const ground=plots[0].children[0];
        origin.set(0,env.height(0,0)+1.46,0);
        if(site===1||site===5){
          trip.water=true;
          for(let j=0;j<28;j++)farmPose(a,w,.06,{step(){}},0,env.height);
          const muzzle=a.head.localToWorld(new T.Vector3(a.jaw,-.08,0));
          if(a.mode!=='drinking'||!env.water(muzzle.x,muzzle.z)||muzzle.y>.25)
            throw Error('water contact '+muzzle.toArray());
          delete trip.water;
        }
        for(const lane of [0,.18,.5,.75,.9,1]){
          trip.lane=lane;
          farmPose(a,w,.06,{step(){}},0,env.height);
          const pos=a.root.position;
          if(Math.abs(-pos.z-rangeAt(site,lane))>.001)throw Error('lane');
          ray.set(pos.clone().add(new T.Vector3(0,2,0)),new T.Vector3(0,-1,0));
          const floor=ray.intersectObject(ground)[0]?.point.y;
          if(!(Math.abs(floor-pos.y)<.025))throw Error('footing '+[site,lane,floor,pos.y]);
          ray.set(origin,pos.clone().add(new T.Vector3(0,.8,0)).sub(origin).normalize());
          const hit=ray.intersectObject(a.root,true).find(h=>h.object.visible && h.object.userData.zone);
          if(!hit || env.blocked(ray,hit.distance) || ray.intersectObject(ground).some(h=>h.distance<hit.distance))
            throw Error('Blocked '+[site,lane,hit?.distance]);
          for(const side of [-1,1]){
            const x=side*clearing[site];
            const hidden=new T.Vector3(x,env.height(x,pos.z)+.86,pos.z);
            ray.set(origin,hidden.clone().sub(origin).normalize());
            if(!env.blocked(ray,origin.distanceTo(hidden)))throw Error("Exposed boundary "+[site,lane,side]);
          }
          if(lane===1)stats.push([site,Math.round(hit.distance/.9144)]);
        }
      }
      if(stats.at(-1)[1]<350)throw Error('short field');
      // Measure actual skin clearance against the slope, not the root Y.
      function clearance(){
        a.root.updateMatrixWorld(true);
        const v=new T.Vector3();
        let low=Infinity;
        for(const m of [...a.meshes,...a.crownRoot.children.filter(c=>c.isMesh)])
          for(let i=0;i<m.geometry.attributes.position.count;i++){
            m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
            low=Math.min(low,v.y-env.height(v.x,v.z));
          }
        return low;
      }
      Object.assign(trip,{span:31,entry:-4,exit:3,lane:.91,wait:0});
      for(const t of [9,15,24,41]){
        w.seconds=t;
        farmPose(a,w,.08,{step(){}},t,env.height);
        const error=clearance();
        if(Math.abs(error)>.009 || Math.abs(a.root.rotation.y)<.05)
          throw Error('curved gait '+[t,error,a.root.rotation.y]);
      }
      for(let j=0;j<17;j++)fall(a,.08,env.height);
      if(!a.settled || Math.abs(clearance())>.002)throw Error('resting height');
      // Check the real instanced plants, shelter sight test and unchanged
      // center corridor as a managed plot develops, including a site switch.
      const managed=new T.Scene(), plot={habitat:{crop:'brassica',planted:5,cover:5}};
      const farm={seconds:150,bioSeconds:150,key:w.key,farm:{site:0,plots:[plot,{}]}};
      const world=ohioWorld(managed,farm,assets);
      const batch=tag=>managed.children.flatMap(g=>g.children).find(m=>m.userData.tag===tag);
      const plants=batch("forage"),brush=batch("shelter");
      const stem=plants.instanceMatrix.array[5], version=plants.instanceMatrix.version;
      const aim=new T.Raycaster(new T.Vector3(0,world.height(0,0)+1.46,0),
        new T.Vector3(9,.9-world.height(0,0)-1.46,-16).normalize());
      if(!brush || !plants || world.blocked(aim,25))throw Error('immature shelter');
      for(let i=0;i<5;i++){farm.seconds++;world(i)}
      if(plants.instanceMatrix.version!==version)throw Error("rebuilt unchanged crop");
      farm.bioSeconds=8*30;
      farm.seconds++;
      world();
      if(plants.instanceMatrix.array[5]<stem*3 || !world.blocked(aim,25) || world.blocked(aim,10))
        throw Error('growth or obstructed line of sight');
      aim.ray.direction.set(0,-.05,-1).normalize();
      if(world.blocked(aim,30))throw Error('blocked approach');
      for(const i of [1,0]){farm.farm.site=i;world.switchTo(i);world()}
      if(!plants.visible || !brush.visible || batch("forage")!==plants)throw Error('lost managed plot');
      return stats;
    }"""))
    browser.close()
