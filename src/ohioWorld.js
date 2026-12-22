import {seasonalSurface} from "./v4PropertyManagement.js";
import * as T from "../vendor/three.module.min.js";
import { randomStream } from "./dna.js";
import { conditions, portions, resources } from "./farm.js";
import {clearing,isField,isCreek,habitats,elevation,creekCenter,creekWidth,trailCenter} from "./landscape.js";
import {habitatTick,habitatEffect,crops} from "./v4Habitat.js";
import {atmosphere,terrain,stream,cropStrip} from "./ohioTerrain.js";
import { light } from "./world.js";

// Plots use the same local coordinates. The wildlife schedule, not the
// camera, determines which residents occupy each clearing.
export function ohioWorld(scene, w, assets = {}) {
  light(scene);
  const [sky, sun] = scene.children;
  scene.fog = new T.FogExp2(0xe6cba3, 0.022);
  scene.background = scene.fog.color;
  const dome=atmosphere(scene,assets.sky), tiles=[];
  const breeze={value:0};
  const grass=assets.grass?.material.clone();
  if(grass)grass.onBeforeCompile=shader=>{
    shader.uniforms.windTime=breeze;
    shader.vertexShader="uniform float windTime;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      transformed.x += .14*(position.y+.5)*sin(windTime+instanceMatrix[3].x*.63+instanceMatrix[3].z*.22);`);
  };
  const plots = [],
    shape = {
      box: new T.BoxGeometry(),
      log: new T.CylinderGeometry(0.38, 0.5, 1, 7),
      cone: new T.ConeGeometry(0.5, 1, 9),
      leaf: new T.DodecahedronGeometry(0.5),
      grass: new T.ConeGeometry(0.5, 1, 3),
    };
  const mat = new T.MeshLambertMaterial({ flatShading: true });
  function build(i) {
    const parent = new T.Group(),
      rng = randomStream("Ohio/" + i),
      batches = new Map(),
      blocks = [], stones=[];
    const field = isField(i),
      creek = isCreek(i),
      trail = i === 3;
    const {cover,far,half,bedding,groves}=habitats[i];
    const plot=w.farm.plots[i], planting=plot.habitat;
    const {season}=conditions(w);
    const leaves=new T.Color([0xaba49c,0xb8ef88,0x87d67c,0xffffff][season]);
    const ground=(x,z)=>elevation(i,x,z);
    const rand = (min, max) => min + rng() * (max - min);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    function add(type, color, x, y, z, sx, sy, sz, rz = 0, ry = 0, tag = "") {
      // Cull dense ground cover in patches. A single property-wide
      // bounding sphere kept every grass vertex live even at 12×.
      const cell=tag==="forage"||tag==="shelter" ? "" : type==="shrub" ? "/"+Math.sign(x)+"/"+Math.floor(-z/90) :
        type==="grass" ? "/"+Math.floor(x/12)+"/"+Math.floor(z/16) : "";
      const key = type + tag + cell;
      if (!batches.has(key)) batches.set(key, { type, tag, list: [] });
      const obj = new T.Object3D();
      obj.position.set(x, y+ground(x,z), z);
      obj.rotation.set(0, ry, rz);
      obj.scale.set(sx, sy, sz);
      obj.updateMatrix();
      const tint=new T.Color(color);
      if(["grass","leaf","tree","shrub"].includes(type))tint.multiply(leaves);
      batches.get(key).list.push([obj.matrix,tint]);
    }
    const box = (c, ...v) => add("box", c, ...v);
    const tree = (x, z, h) => {
      const r = h * 0.024;
      const distant=Math.hypot(x,z)>82;
      if(!assets.tree && distant){
        // One crown when optional artwork is missing. Match the eleven
        // layout draws of the near tree so all blockers stay identical.
        for(let n=0;n<11;n++)rng();
        blocks.push({x,z,r,h:h*.64});
        add("log",0x493825,x,h*.35,z,r*2,.7*h,r*2);
        add("leaf",0x617343,x,h*.68,z,h*.74,h*.78,h*.75);
        return;
      }
      // Keep the original placement stream and trunk blockers identical.
      if (assets.tree) {
        const lean=rand(-.04,.04);
        const tone=pick([0xffffff,0xffdb95,0xffbf72,0xe3edca,0xffe0ae,0xf6d999,0xffcd81]);
        for(let n=0;n<9;n++)rng();
        blocks.push({x,z,r,h:h*.64});
        add("tree",tone,x,h*.49,z,h*.94,h,1,lean,Math.atan2(-x,-z));
        if(!distant)add("leaf",0x514d2a,x,-.062,z,h*.43,.142,h*.3);
        return;
      }
      add(
        "log",
        0x493825,
        x,
        h * 0.38,
        z,
        r * 2,
        0.76 * h,
        r * 2,
        rand(-0.04, 0.04),
      );
      blocks.push({ x, z, r, h: h * 0.64 });
      const color = pick([
        0x465636, 0x687138, 0x846f31, 0x9b5c27, 0x646531, 0x485a3c, 0x5e6832,
      ]);
      for (let n = -1; n <= 1; n++) {
        const side = n * rand(0.1, 0.2);
        if (n)
          add(
            "log",
            0x594535,
            x + side * h * 0.5,
            h * 0.51,
            z,
            r,
            0.36 * h,
            r,
            -side * 3,
          );
        add(
          "leaf",
          color,
          x + side * h,
          h * (n ? 0.71 : 0.9),
          z + rand(-1, 1),
          h * 0.46,
          h * 0.52,
          h * 0.47,
          rand(-1, 1),
        );
      }
      add("leaf", 0x514d2a, x, -0.062, z, h * 0.43, 0.142, h * 0.3);
    };
    const paint=terrain(parent,i,assets,tiles,!!planting?.crop);
    // Management uses its own placement stream so it never moves a tree
    // or changes existing sightlines elsewhere on the property.
    if(planting?.crop && assets.grass){
      const row=randomStream("sward/"+i);
      for(let n=0;n<330;n++){
        const x=(n%15-7)*(i===2?1.38:1.92)+row()*.42;
        const d=6+Math.floor(n/15)*(i===2?1.6:2.35)+row()*.8;
        if(cropStrip(i,x,d)<.5 || groves.some(([gx,gd])=>Math.hypot(x-gx,d-gd)<3))continue;
        const h=.18+.19*row();
        add("grass",0xffffff,x,h*.44,-d,1.12,h,1.18,0,row()*6.28,"forage");
      }
    }
    const shelter=[];
    if(planting?.cover!==undefined && assets.shrub){
      // Keep the thicket on the near bank, outside all travel lanes.
      for(let j=0;j<5;j++){
        const x=(i%2?-1:1)*((creek?5:9)+j*1.4);
        const z=-(creek?6:16)+.9*Math.sin(j*4);
        const h=1.9+.55*Math.cos(j*3);
        add("shrub",0xbbcd95,x,h*.43,z,3.4,h,3.3,0,j,"shelter");
        shelter.push({x,z,r:.88,h:h*.65});
      }
    }
    const water=creek?stream(parent,seasonalSurface(habitatTick(w)).water):null;
    const waterMesh=water?parent.children.at(-1):null;
    // Far ridge, broken hedgerows and a sheltered strip at each route end.
    // Keep the full active crossing clear of tree trunks.
    for(let n=0;n<128;n++){
      const x=rand(-295,295), d=far+rand(13,85)+22*(1+Math.sin(x*.047));
      tree(x,-d,rand(12,29));
    }
    for(const side of [-1,1]){
      for(let n=0;n<68;n++){
        const d=rand(-58,far+78);
        const margin=Math.max(half+2,cover+Math.sin(d*.07)*8);
        tree(side*(margin+rand(0,field?55:32)),-d,rand(8,21));
      }
      for(let n=0;n<(field?12:20);n++){
        const d=rand(21,far+14);
        tree(side*(half+rand(0,field?40:12)),-d,rand(7,16));
      }
      if(!field){
        for(let n=0;n<9;n++){
          const x=side*rand(10,half-3),d=rand(1,19);
          if(!creek || d<creekCenter(x)-creekWidth(x)-1.6)tree(x,-d,rand(9,17));
        }
      }
    }
    for(const [x,d] of groves){
      for(let n=0;n<7;n++){
        tree(x+rand(-4,4),-d+rand(-2,2),rand(9,18));
      }
      // Extend islands across alternating flanks, along the same reserved
      // strips that the route planner leaves clear of deer.
      const flank=-Math.sign(x)*half*.64;
      for(let j=0;j<5;j++)tree(flank+rand(-5,5),-d+rand(-1.7,1.7),rand(8,16));
      add("log",0x59452f,flank,.32,-d,.42,6,.46,1.52,.08);
      if(assets.shrub)add("shrub",0xdfe7ad,x,.88,-d+2,5,2.1,4,0,d);
    }
    for(let n=0;n<36;n++)tree(rand(-half-15,half+15),-far-rand(6,20),rand(8,18));
    if(field){
      // Gabled barn, silo and pasture fence across the stubble.
      const bx=i===4?128:-106,bz=i===4?-248:-89;
      const yard=(type,color,x,y,z,...rest)=>add(type,color,bx+x,
        y+ground(bx,bz)-ground(bx+x,bz+z),bz+z,...rest);
      yard("box",0x912f1e,0,3,0,14,6,12);
      for(const side of [-1,1]){
        yard("box",0x383a34,side*3.6,7.35,0,8.2,.36,13,-.41*side);
        yard("box",0xe1ca9d,side*2.2,2,6.2,.24,4,.25);
      }
      yard("box",0x542e21,0,2,6.1,4.2,4,.22);
      yard("box",0xe1ca9d,0,4,6.24,4.6,.24,.24);
      yard("log",0xaaa59a,10,6,-4,5,12,5);
      yard("leaf",0x777572,10,12,-4,4.7,3.6,4.7);
      for(const side of [-1,1])for(let j=0;j<24;j++){
        const x=side*(half-1),d=22+4*j;
        box(0x60432d,x,.69,-d,.14,1.4,.14);
        for(const y of [.52,1.03])box(0x906443,x,y,-d-2,.09,.11,4);
      }
      for(let j=0;j<24;j++)for(let n=0;n<22;n++){
        const x=j-11.5+rand(-.08,.08),d=n*.89,lean=rand(-.34,.34);
        // New plantings replace the old stubble. Consume the same layout
        // draws regardless of cultivation to keep neighboring scenery fixed.
        if(!planting?.crop || cropStrip(i,x,d)<.5)
          add("log",0xb58b39,x,.085,-d,.05,.17,.05,lean);
      }
    }
    if(i===5){
      // A pair of willow screens leave a gap over the shallow crossing.
      for(const side of [-1,1])for(let j=0;j<13;j++){
        const x=side*rand(7,22),z=-rand(4,9);
        if(assets.shrub)add("shrub",0x95ae68,x,.63,z,2.1,1.6,2.6,0,j);
        if(j%4===0)tree(x,z,rand(11,20));
      }
    }
    if (creek) {
      for(let n=0;n<40;n++){
        const x=rand(-16,16);
        const z=-creekCenter(x)+pick([-1,1])*(creekWidth(x)+rand(-.3,.4));
        const width=rand(.18,.91),height=rand(.11,.53);
        if(-z<creekCenter(x)){
          add(assets.stone?"stone":"leaf",0xcfbf99,x,.03,z,width,height,.48,0,n);
          // Derive an oriented ellipsoid from the same scaled mesh as
          // the visible stone. No additional placement or RNG draws.
          const geo=assets.stone?.geometry??shape.leaf;
          if(!geo.boundingBox)geo.computeBoundingBox();
          const bounds=geo.boundingBox,center=bounds.getCenter(new T.Vector3()).multiply(new T.Vector3(width,height,.48));
          center.applyAxisAngle(new T.Vector3(0,1,0),n);
          const size=bounds.getSize(new T.Vector3()).multiply(new T.Vector3(width,height,.48)).multiplyScalar(.5);
          stones.push({kind:"rock",x:x+center.x,y:ground(x,z)+.03+center.y,z:z+center.z,rx:Math.max(.035,size.x),ry:Math.max(.035,size.y),rz:Math.max(.035,size.z),r:Math.max(size.x,size.z,.035),yaw:n});
        }
      }
    }
    for (let n = 0; n < 1750; n++) {
      const x = rand(-21, 21),
        z = rand(-29, 0);
      if ((creek && Math.abs(z+creekCenter(x))<creekWidth(x)) || (trail && Math.abs(x-trailCenter(-z))<2))
        continue;
      const h =
        Math.abs(x) > 13 || (z < -21 && !field)
          ? rand(0.21, 0.86)
          : rand(0.045, 0.18);
      const color=pick(field ? [0xbd9b4c,0x937232] : [0x757c34,0x9e9046,0x465c21]);
      const lean=rand(-.36,.36);
      if (!assets.grass) {
        add("grass",color,x,h*.46,z,h*.51,h,h*.46,lean);
      } else if (n%4===0 || (z > -9 && Math.abs(x)<9)) {
        add("grass",field?0xffcc73:0xffefb2,x,h*.47,z,h*.98,h,h*.93,lean*.5,n);
      }
    }
    // Low ground cover and timber outside the shooting lanes. Separate
    // randomness avoids shifting deer, fixture or camera coordinates.
    const detail=randomStream("margin/"+i);
    for(const side of [-1,1]){
      if(!field && assets.stump)add("stump",0xffffff,side*10,.22,creek?-7:-14,1.4,.55,1.4,0,side);
      if(!field && assets.timber && side===(trail?1:-1))
        add("timber",0xffffff,side*7.6,.12,-19,4,.35,.36,0,side*.33);
      for(let n=0;n<10;n++){
        const x=side*(2+detail()*9), z=-(4+detail()*5);
        if(!field && assets.fern && Math.abs(x)>3)
          add("fern",0xffefba,x,.22,z,1.05,.46,1.06,0,n);
        if(assets.shrub && !field && n%2===0)
          add("shrub",0xffdb9c,side*(6+Math.abs(x)),.81,-19-detail()*2,2.7,1.8,2.4,0,n);
      }
    }
    // Old field boundaries and streamside thickets screen the last steps
    // into bedding cover. Keep their layout independent of the herd RNG.
    const margin=randomStream("thicket/"+i);
    const span=clearing[i];
    for(const side of [-1,1]){
      const edge=side*span;
      const start=creek?10:21;
      for(let d=start;d<far+3;){
        const stretch=field?1.26:1;
        const width=(5+margin()*3.5)*stretch;
        const x=edge-side*(1.15+margin()*1.4+.8*Math.sin(.09*d+side));
        const height=(2.45+margin()*1.6)*(i===4?1.25:1);
        const tint=margin()<.45?0xcfc78a:0xaebb82;
        if(assets.shrub && (!assets.tree || d<50 || (d<105 && Math.sin(.38*d)>.12))){
          add("shrub",tint,x,height*.39,-d,4.2,height,width,0,(margin()-.5)*.6);
        }
        if(assets.tree){
          // Sink just the leafy crown in a second, irregular layer.
          const h=height*(1.6+margin()*.85);
          const yaw=Math.atan2(-x,d);
          const breadth=width*Math.max(.5,1.36*Math.abs(Math.sin(yaw)));
          add("tree",tint,x,-h*.074,-d,breadth,h,1,0,yaw);
        }
        d+=width*.56;
      }
    }
    // Tall grass beds and brush outside active hoof paths.
    if(assets.grass)for(let n=0;n<270;n++){
      const bed=n<130;
      const x=bed?bedding[0]+rand(-4,4):pick([-1,1])*rand(half-2,half+7);
      const z=bed?bedding[1]+rand(-6,6):-rand(14,Math.min(far,90));
      const h=rand(.42,1.22);
      add("grass",bed?0xffc16d:0xf4da67,x,h*.47,z,h,h,h,0,n);
    }
    for(const source of ["corn","feeder"]){
      const [foodX,foodZ]=resources(i)[source];
      const tag=source==="corn"?"corn":"scatter";
      add("cone", 0xedad24, foodX, 0.134, foodZ, 1.1, 0.27, 1.1, 0, 0, tag);
      for (let j = 0; j < 58; j++)
        add(
          "leaf",
          0xffcc45,
          foodX + rand(-0.65, 0.65),
          0.034,
          foodZ + rand(-0.57, 0.57),
          0.063,
          0.06,
          0.07,
          0,
          0,
          tag,
        );
    }
    const feederZ = -20;
    add("log", 0x3e513d, 3, 1.66, feederZ, 0.94, 1.12, 0.94, 0, 0, "feeder");
    add("cone", 0x323b2a, 3, 2.31, feederZ, 1.03, 0.26, 1.03, 0, 0, "feeder");
    for (const k of [-1, 1])
      add(
        "log",
        0x4e4436,
        3 + 0.42 * k,
        0.69,
        feederZ,
        0.08,
        1.52,
        0.08,
        0.21 * k,
        0,
        "feeder",
      );
    box(0x584332, -4, 0.75, -8, 0.14, 1.5, 0.14, 0, 0, "camera");
    box(0x26362d, -4, 1.39, -7.92, 0.27, 0.37, 0.21, 0, 0, "camera");
    box(0xe5a655, -4, 1.45, -7.8, 0.075, 0.075, 0.02, 0, 0, "camera");
    for (const { tag, list, type } of batches.values()) {
      const asset=assets[type];
      if(type==="tree"){
        // All observation points are fixed at local XZ zero.
        const depth=([m])=>m.elements[12]**2+m.elements[14]**2;
        list.sort((a,b)=>depth(a)-depth(b));
      }
      const batch = new T.InstancedMesh(asset?.geometry ?? shape[type],
        type==="grass" && grass ? grass : asset?.material ?? mat, list.length);
      list.forEach(([matrix, color], n) => {
        batch.setMatrixAt(n, matrix);
        batch.setColorAt(n, color);
      });
      batch.userData.tag = tag;
      parent.add(batch);
    }
    scene.add(parent);
    const foliage=parent.children.filter(obj=>obj.userData.tag==="forage"||obj.userData.tag==="shelter");
    const bases=foliage.map(obj=>obj.instanceMatrix.array.slice());
    let lastMonth;
    function grow(){
      const tick=habitatTick(w);
      if(tick===lastMonth)return;
      lastMonth=tick;
      const surface=seasonalSurface(tick);
      if(waterMesh)waterMesh.position.y=surface.water;
      if(!planting){paint?.(null,0,surface.snow);return;}
      const effect=habitatEffect(plot,tick);
      const brassica=planting.crop==="brassica";
      const color=new T.Color(brassica?0xb4cf78:0x80c365);
      const progress=planting.crop ? (tick-planting.planted)/crops[planting.crop].establish:0;
      const growth=effect.cropReady ? .29+.71*effect.forage : .12+.26*progress;
      if(paint)paint(planting.crop?color:null,.16+.71*growth,surface.snow);
      // Ground each plant at its own elevation when resizing. Change
      // instance data once per simulated month, never on every frame.
      for(const [index,obj] of foliage.entries()){
        const crop=obj.userData.tag==="forage";
        const scale=crop?growth*(brassica?1.12:.78):Math.min(1,.22+.26*(tick-planting.cover));
        const data=obj.instanceMatrix.array,base=bases[index];
        for(let j=0;j<obj.count;j++){
          const k=j*16;
          data[k+5]=base[k+5]*scale;
          data[k+13]=base[k+13]+(data[k+5]-base[k+5])*(crop ? .44 : .43);
          if(crop)obj.setColorAt(j,color);
        }
        obj.instanceMatrix.needsUpdate=true;
        if(crop)obj.instanceColor.needsUpdate=true;
        obj.computeBoundingSphere();
        obj.visible=true;
      }
      for(const b of shelter)b.active=effect.coverReady;
    }
    return { parent, blocks, stones, water, ground,season,grow,shelter };
  }
  let current;
  function switchTo(i) {
    if (current) current.parent.visible = false;
    current = plots[i] ??= build(i);
    current.parent.visible = true;
    for (const obj of current.parent.children)
      if (obj.userData.tag && !["forage","shelter"].includes(obj.userData.tag))
        obj.visible = w.farm.plots[i][obj.userData.tag];
    current.grow();
    lastSky=-1;
  }
  const daylight=new T.Color(0xd1e0e8), warm=new T.Color(0xffce95),darkSky=new T.Color(0x142238),twilight=new T.Color(0x95716f);
  let lastSky=-1;
  function animate(t=0,herd,magnifying=false) {
    breeze.value=t*1.75;
    if(current.water)current.water.offset.x=-t*.062;
    const tick=(Math.floor(w.seconds*3)*habitats.length+w.farm.site)*2+Number(magnifying);
    if(lastSky===tick)return;
    current.grow();
    for(const obj of current.parent.children){
      const tag=obj.userData.tag;
      if(tag==="corn" || tag==="scatter")obj.visible=!!portions(
        w.farm.plots[w.farm.site],tag==="corn"?"corn":"feeder",w.seconds);
    }
    lastSky=tick;
    const {hour,weather,season,precipitation,solar,phase,night}=conditions(w);
    const noon=solar;
    const mist=weather==="Mist", clear=weather==="Clear";
    scene.fog.density=((mist ? .0036 : .00195)+(1-noon)*.00045)*(w.farm.site===4?.69:w.farm.site===5?2.15:1);
    if(precipitation)scene.fog.density*=precipitation==="Snow"?1.24:1.36;
    if(magnifying && isField(w.farm.site))scene.fog.density*=.72;
    scene.fog.color.copy(warm).lerp(daylight,clear?noon:.72);
    if(night)scene.fog.color.copy(darkSky);
    else if(phase==="Dawn"||phase==="Dusk")scene.fog.color.lerp(twilight,.55);
    if(dome){
      dome.material.color.copy(scene.fog.color).multiplyScalar(night?.75:clear?1.32:1.08);
      dome.rotation.y=2.68-w.farm.site*.64+(hour-12)*.08;
    }
    sun.intensity=(clear?2.45:1.55)*(night?.07:.38+.66*noon);
    sun.position.set(12-hour,2+noon*6,4);
    sky.intensity=[1.28,1.5,1.7,1.55][season]*(night?.28:.62+.38*noon);
  }
  switchTo(w.farm.site);
  return Object.assign(animate, {
    height: (x,z) => current.ground(x,z),
    water: (x, z) => isCreek(w.farm.site) && Math.abs(x)<48 && Math.abs(z+creekCenter(x))<creekWidth(x),
    switchTo,
    // Physical trunks from the original plot, never the active camera.
    ragdollObstacles:site=>plots[site]?[...plots[site].blocks,...plots[site].stones]:[],
    blocked({ ray }, distance) {
      const { x, y, z } = ray.direction;
      const blockers = current.blocks;
      // Only the dense inner band conceals a target. Leave gaps around the
      // outer leaves clear. Scope, shot and deer sight use this same ray.
      const site=w.farm.site;
      const edge=(clearing[site]-1.6)/Math.abs(x);
      if((assets.shrub || assets.tree) && edge<distance){
        const depth=-z*edge;
        if(depth>=(isCreek(site)?9:20) && depth<=habitats[site].far+3 &&
          ray.origin.y+y*edge < current.ground(x*edge,-depth)+(site===4?2.6:2))return true;
      }
      const plot = w.farm.plots[w.farm.site];
      const hit = ({ x: px, z: pz, r, h }) => {
        const t = (px * x + pz * z) / (x * x + z * z);
        return (
          t > 0 &&
          t < distance &&
          ray.origin.y + t * y < h + current.ground(px,pz) &&
          Math.hypot(px - t * x, pz - t * z) < r
        );
      };
      return (
        blockers.some(hit) || current.shelter.some(b=>b.active && hit(b)) ||
        (plot.feeder &&
          hit({ x: 3, z: -20, r: 0.46, h: 2.45 })) ||
        (plot.camera && hit({ x: -4, z: -8, r: 0.15, h: 1.6 }))
      );
    },
  });
}
