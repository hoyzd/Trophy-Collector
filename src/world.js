import {expansionWaterSurface} from "./v4ExpansionWaterSurface.js";
import {cypressKnees,kapokButtressRoots} from "./v4ForestTreeGeometry.js";
import {sabalPalmCrown,mangrovePropRoots} from "./v4WetlandTreeGeometry.js";
import {skylineRidges} from "./v4ExpansionSkyline.js";
import {expansionSite,expansionHeight,expansionWater,expansionWaterBoundary} from "./v4ExpansionTerrain.js";
import {fieldView,fieldCoordinate} from "./v4FieldScale.js";
import {fieldSurface,terrainOccludes} from "./v4TerrainSightline.js";
import * as T from "../vendor/three.module.min.js";
import {randomStream} from "./dna.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorTerrainCandidate,visitorUnderstory,visitorForeground,visitorGrassTufts,visitorAtlasShore} from "./v4Habitat.js";

export function light(scene) {
  scene.add(new T.HemisphereLight(0xfff5df, 0xb59886, 1.65));
  let sun = new T.DirectionalLight(0xffe1ad, 2.24);
  sun.position.set(-6, 9, 4);
  scene.add(sun);
}
// Irregular radial needle boughs avoid smooth stacked cone silhouettes.
// Normalized geometry is instanced at each actual tree height, no new texture download.
function needleCrown(layers=10,sides=18){
 const xyz=[];
 const point=(ring,i)=>{
  const a=2*Math.PI*i/sides,level=ring/layers;
  const radius=(.30*(1-level)+.018)*(ring%2?.65:1)*(i%2?.71:1.16);
  return [Math.cos(a)*radius,.34+.66*level+(i%3===0?.018:0),Math.sin(a)*radius];
 };
 for(let r=0;r<layers;r++)for(let i=0;i<sides;i++){
  const a=point(r,i),b=point(r,(i+1)%sides),c=point(r+1,i),d=point(r+1,(i+1)%sides);
  xyz.push(...a,...c,...b,...b,...c,...d);
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals();
 return g;
}
// Derive a neutral rock-detail map from the existing, credited CC0 stone
// albedo. Mirrored wrapping avoids hard seams. Never mutate the cached prop
// map; a missing optional source falls back to vertex-colored mountain rock.
function atlasRockDetail(source){
 if(!source?.image)return null;
 const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
 const ctx=canvas.getContext("2d",{willReadFrequently:true});
 if(!ctx)return null;
 try{
  ctx.drawImage(source.image,0,0,256,256);
  const pixels=ctx.getImageData(0,0,256,256);
  for(let i=0;i<pixels.data.length;i+=4){
   const v=.2126*pixels.data[i]+.7152*pixels.data[i+1]+.0722*pixels.data[i+2];
   const gray=Math.round(140+v*.45);
   pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=gray;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;
  tex.anisotropy=4;return tex;
 }catch{return null;}
}
function distantRidges(scene,profile,scenery){
 const atlasSite=profile.id==="colorado"&&profile.site===0;
 const detail=atlasSite?atlasRockDetail(scenery?.stone?.material?.map):null;
 for(const {rows,band,color} of skylineRidges(profile)){
  const atlas=profile.id==="colorado"&&profile.site===0;
  const positions=[],colors=[],uvs=[],base=new T.Color(atlas?0x8c8577:color).lerp(new T.Color(profile.sky),atlas?.12+band*.22:.26+band*.15);
  const snow=new T.Color(0xe0e7ec).lerp(new T.Color(profile.sky),band*.12);
  const add=(p,light)=>{
   positions.push(p.x,p.y,p.z);
   const c=base.clone().multiplyScalar(p.shade*light).lerp(snow,p.snow*.79);
   colors.push(c.r,c.g,c.b);
   if(detail)uvs.push(p.x/31+(p.z+profile.far)*.012,(p.y-.28*p.z)/24);
  };
  const sunDir=new T.Vector3(-.45,.74,.49).normalize();
  const triangle=(a,b,c)=>{const n=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z).cross(new T.Vector3(c.x-a.x,c.y-a.y,c.z-a.z)).normalize();if(n.y<0)n.negate();const light=atlas?.62+.61*Math.max(0,n.dot(sunDir)):.82+.33*Math.max(0,n.dot(sunDir));add(a,light);add(b,light);add(c,light);};
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<rows[j].length-1;i++){
   const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i],d=rows[j+1][i+1];
   triangle(a,c,b);triangle(b,c,d);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  if(detail)g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,map:detail}));
  if(atlas)mesh.name="atlas-colorado-rock-ridge-"+band;
  scene.add(mesh);
 }
}
export function world(scene, c, mission, clearChannel=false, scenery, expanded=false, field=null) {
  const extra=field===null?null:expansionSite(field.id,field.site);
  if(field===null&&c>=8)throw Error("Expansion field requires a site");
  if(field!==null&&(!extra||visitorHabitat(c,field.site)?.key!==extra.key))throw Error("Unknown expansion field");
  const habitat=extra??(expanded?visitorHabitat(c):null);
  light(scene);
  let forest = extra?extra.shape==="forest"||extra.treeCount>=80:c>3,
    wet = extra?!!extra.water:c===2||forest,
    sky = extra?.sky??(forest ? 0xb4cdbe : c === 3 ? 0xfad4a1 : 0xf9dcad);
  const dusk = mission % 3 === 2;
  if (dusk) {
    sky = forest ? 0xb99683 : 0xf6ad7e;
    scene.children[1].color.set(0xffaa71);
    scene.children[1].position.set(7, 4, 2);
    scene.children[0].color.set(0xd2d3f2);
  }
  scene.fog = new T.FogExp2(sky, habitat?.fog??(forest ? 0.029 : 0.017));
  scene.background = new T.Color(sky);
  const rand = habitat ? randomStream("regional-habitat/"+(extra?.key??c)) : Math.random;
  let dome = new T.SphereGeometry(extra?fieldView.skyRadius:habitat?165:145, 32, 28),
    colors = [];
  for (let i = 0; i < dome.attributes.position.count; i++) {
    new T.Color(sky)
      .lerp(
        new T.Color(dusk ? 0x514466 : extra?.horizon??(forest ? 0x528582 : 0x5091be)),
        Math.min(1, Math.max(0, dome.attributes.position.getY(i) / (extra?fieldView.skyRadius*.48:69))),
      )
      .toArray(colors, i * 3);
  }
  // Reuse the already credited CC0 Poly Haven panorama. Its source is an
  // upper-hemisphere crop, so map only the upper dome and keep the horizon
  // blended toward the site's atmospheric color. No external runtime fetch.
  const atlasClouds=extra?.id==="colorado"&&extra.site===0&&scenery?.sky;
  if(atlasClouds){
    const uv=dome.attributes.uv, pos=dome.attributes.position,skyColor=new T.Color(sky);
    for(let i=0;i<uv.count;i++){
      uv.setY(i,T.MathUtils.clamp((uv.getY(i)-.5)*2,0,1));
      const blend=T.MathUtils.smoothstep(pos.getY(i)/fieldView.skyRadius,0,.20);
      skyColor.clone().lerp(new T.Color(0xffffff),blend).toArray(colors,i*3);
    }
  }
  dome.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  scene.add(
    new T.Mesh(
      dome,
      new T.MeshBasicMaterial({
        side: T.BackSide,
        depthWrite: !extra,
        map: atlasClouds||null,
        vertexColors: true,
        fog: false,
      }),
    ),
  );
  let canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  let ctx = canvas.getContext("2d");
  ctx.fillStyle = extra?.ground??[
    "#b19550",
    "#958747",
    "#798652",
    "#ce915e",
    "#52613a",
    "#5d6034",
    "#847851",
  ][c];
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 50000; i++) {
    ctx.fillStyle = i % 2 ? "#462c1240" : "#ffe4ab38";
    ctx.fillRect(rand() * 512, rand() * 512, rand() * 5, rand() * 3);
  }
  if(extra&&scenery?.litter?.image){
    ctx.globalCompositeOperation="soft-light";ctx.globalAlpha=.67;
    ctx.drawImage(scenery.litter.image,0,0,512,512);
    ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  }
  let map = new T.CanvasTexture(canvas);
  if(habitat)map.colorSpace=T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(extra?fieldView.groundHalf*2/8:25, extra?fieldView.groundHalf*2/8:25);
  map.anisotropy = 4;
  const rawHeight=(x,z)=>extra?expansionHeight(extra,x,z):habitat?visitorTerrain(habitat,c,x,z):c===6?.105*Math.sin(.51*x)*Math.cos(.4*z)*T.MathUtils.clamp((z+17)/3,0,1):0;
  const height=extra?fieldSurface(rawHeight):rawHeight;
  const obstacles=[];
  let ground = new T.Mesh(
    new T.PlaneGeometry(extra?240:habitat?280:200, extra?240:habitat?280:200,extra?240:habitat?180:c===6?160:1,extra?240:habitat?180:c===6?160:1),
    new T.MeshStandardMaterial({ map,vertexColors:!!extra }),
  );
  if(habitat||c===6){
    const pos=ground.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      if(extra){
        const x=fieldCoordinate(pos.getX(i)),y=fieldCoordinate(pos.getY(i));
        pos.setXYZ(i,x,y,rawHeight(x,-y));
        ground.geometry.attributes.uv.setXY(i,(x+fieldView.groundHalf)/(2*fieldView.groundHalf),(y+fieldView.groundHalf)/(2*fieldView.groundHalf));
      }else pos.setZ(i,height(pos.getX(i),-pos.getY(i)));
    }
    if(extra){
      ground.geometry.computeBoundingSphere();
      // Broad terrain patches are world-space, not repeating texture tiles.
      // These visible changes correspond to actual elevation, water margins
      // and region-specific ground cover.
      const shade=[],base=new T.Color(0xffffff),moss=new T.Color(extra.grass),rockTone=new T.Color(extra.rock);
      const snowSite=(extra.id==="alaska"&&extra.site===3)||(extra.id==="colorado"&&extra.site===5)||
        extra.id==="himalayas"&&(extra.site===1||extra.site===5)||extra.id==="new-zealand"&&extra.site===3;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),z=-pos.getY(i),y=pos.getZ(i),q=extra.phase;
        const patches=.5+.24*Math.sin(x*.13+z*.07+q)+.18*Math.cos(z*.19-x*.09)+.07*Math.sin(x*.53+z*.43);
        const v=base.clone().multiplyScalar(.72+.28*patches);
        if(extra.treeKind==="cypress"||extra.shape==="forest")v.lerp(moss,.16+.13*patches);
        if(extra.shape==="ridge"||extra.shape==="dune")v.lerp(rockTone,.13*patches);
        if(extra.id==="colorado"&&extra.site===0){
          // Blend color according to the same terrain and shoreline used by
          // the physical field, with gradual transitions instead of a flat tint.
          const slope=Math.hypot((rawHeight(x+1,z)-rawHeight(x-1,z))*.5,(rawHeight(x,z+1)-rawHeight(x,z-1))*.5);
          const w=extra.water;
          const shore=Math.abs(Math.hypot((x-w.x)/w.rx,(z-w.z)/w.rz)-1);
          const wetEdge=(1-T.MathUtils.smoothstep(shore,.04,.30))*(1-T.MathUtils.smoothstep(slope,.25,.65));
          const scree=T.MathUtils.smoothstep(slope,.22,.68);
          v.lerp(new T.Color(0x81906a),(.23+.21*patches)*(1-scree));
          v.lerp(new T.Color(0xb9ad99),scree*.62);
          v.lerp(new T.Color(0x93856a),wetEdge*.38);
        }
        if(snowSite&&y>extra.relief*.12)v.lerp(new T.Color(0xfcffff),Math.min(.72,y/Math.max(1,extra.relief))*(.5+.5*patches));
        shade.push(v.r,v.g,v.b);
      }
      ground.geometry.setAttribute("color",new T.Float32BufferAttribute(shade,3));
    }
    ground.geometry.computeVertexNormals();
  }
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  // Offset patches keep the reflected highlights inexpensive on mobile.
  const boundary=extra?expansionWaterBoundary(extra):[];
  const surfaceGeometry=boundary.length?new T.ShapeGeometry(new T.Shape(boundary.map(([x,z])=>new T.Vector2(x,-z)))):new T.CircleGeometry(1,64);
  const waterFX=extra?expansionWaterSurface(extra):null;
  let pool = new T.Mesh(
    surfaceGeometry,
    waterFX?.material??new T.MeshStandardMaterial({
      color: wet ? 0x628d84 : 0x958e68,
      roughness: 0.24,
    }),
  );
  if(boundary.length){pool.position.set(0,.012,0);}
  else{
    pool.position.set(extra?.water?.x??0, 0.012, extra?.water?.z??-(wet ? 24 : 26));
    pool.scale.set(extra?.water?.rx??(wet ? 24 : 10), extra?.water?.rz??7, 1);
  }
  if(extra&&!extra.water)pool.visible=false;
  pool.rotation.x = -Math.PI / 2;
  scene.add(pool);
  const dummy = new T.Object3D();
  function batch(geo, n, generate, material) {
    let mesh = new T.InstancedMesh(
      geo,
      material??new T.MeshStandardMaterial({ flatShading: true }),
      n,
    );
    for (let i = 0; i < n; i++) {
      let [x, y, z, w, h, d, color, angle = 0] = generate(i);
      dummy.position.set(x, y+height(x,z), z);
      dummy.rotation.set(0, angle ? 0 : rand() * 6, angle);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(
        i,
        new T.Color(color).multiplyScalar(0.62 + rand() * 0.6),
      );
    }
    scene.add(mesh);
    return mesh;
  }
  if(extra)distantRidges(scene,extra,scenery);
  batch(new T.IcosahedronGeometry(1, 1), 66, () => [
    (rand() - 0.5) * (extra?Math.max(175,extra.half*3.8):175),
    -2,
    -(habitat?habitat.far+29:54) - rand() * 25,
    12 + rand() * 22,
    4 + rand() * (extra?Math.max(4,extra.relief*1.5):c === 1 ? 26 : 10),
    12,
    extra?.rock??0x746856,
  ]);
  const solidWater=(x,z)=>extra?expansionWater(extra,x,z):(x/(wet?24:10))**2+((z+(wet?24:26))/7)**2<=1.12;
  let trees = Array.from({ length: extra?.treeCount??(forest ? 155 : 38) }, (_, i) => [
    (rand() - 0.5) * (habitat?habitat.half*2+10:99),
    extra?extra.treeHeight*(.58+rand()*.75):2 + rand() * (forest ? 11 : 5),
    habitat?-(20+rand()*(habitat.far-17)):-29-rand()*31,
  ]).filter(([x,h,z])=>!habitat||!solidWater(x,z));
  if(habitat)for(const t of visitorCover(habitat))if(!solidWater(t.x,t.z))trees.push([t.x,extra?Math.min(t.h,extra.treeHeight*1.15):t.h,t.z]);
  if(!extra)trees.push([-10, 5, -15], [13, 6, -17]);
  // Physical sapling placements are deterministic and identical even
  // without their optional alpha textures. Do not scale a sapling source
  // into a mature tree: use it for natural understory/young growth only.
  if(extra&&(extra.treeKind==="conifer"||extra.treeKind==="alpine")){
    trees=trees.map(([x,h,z],i)=>i%3===0?[x,Math.min(h*.56,4.2),z,1+(i*7+extra.site)%3]:[x,h,z,4+((i+extra.site)%2)]);
  }

  if(extra?.treeKind==="palm"&&extra.id==="florida")trees=trees.map(([x,h,z])=>[x,h,z,6]);
  if(extra?.treeKind==="mangrove")trees=trees.map(([x,h,z])=>[x,h,z,7]);
  if(extra?.treeKind==="cypress")trees=trees.map(([x,h,z])=>[x,h,z,8]);
  if(extra?.treeKind==="tropical")trees=trees.map(([x,h,z])=>[x,h,z,9]);
  const juvenile=card=>card>=1&&card<=3;
  const cardKey=card=>juvenile(card)?"pine-card-"+card:card===6?"sabal-palm-card":card===7?"red-mangrove-card":card===8?"bald-cypress-card":card===9?"amazon-kapok-card":"mature-pine-"+(card-3);
  for(const [x,h,z,card] of trees)if(z>-(habitat?.far??31)-1)obstacles.push({x,z,r:h*(extra?.treeKind==="mangrove"||extra?.treeKind==="tropical"?.17:extra?.treeKind==="cypress"?.09:juvenile(card)?.022:.057),tree:true});
  const bark=extra?.treeKind==="cypress"?scenery?.["cypress-bark"]:extra?.treeKind==="tropical"?scenery?.["kapok-bark"]:null;
  const trunks=batch(new T.CylinderGeometry(0.48,1,1,bark?12:7), trees.length, (i) => {
    let [x, h, z, card] = trees[i];
    const texturedTree=card&&scenery?.[cardKey(card)],mature=card===4||card===5,coastal=card>=6&&texturedTree;
    const trunkH=coastal?h*(card===6?.66:card===8?.65:card===9?.52:.57):mature&&texturedTree?h*.73:h;
    const r=h*(juvenile(card)?.022:mature&&texturedTree?.014:card===6&&texturedTree?.035:card>=7&&texturedTree?.045:.056);return [x,trunkH/2,z,r,trunkH,r,bark?0xded8cd:card===6?0x827663:0x543c28];
  },bark?new T.MeshStandardMaterial({map:bark,roughness:.96}):undefined);
  if(!["conifer","alpine","palm","mangrove"].includes(extra?.treeKind)&&!(extra?.treeKind==="cypress"&&scenery?.["bald-cypress-card"])&&!(extra?.treeKind==="tropical"&&scenery?.["amazon-kapok-card"]))batch(new T.CylinderGeometry(0.36, 1, 1, 6), trees.length * 4, (i) => {
    let [x, h, z] = trees[i >> 2];
    let dir = ((i % 4) - 1.5) * 0.46;
    return [
      x + dir * h * (extra?.23:.31),
      h * (extra?.68:.85),
      z,
      h * (extra?.017:.028),
      h * (extra?.40:.83),
      h * (extra?.017:.028),
      0x533b25,
      -dir * 1.1,
    ];
  });
  const saplingMaterials=[];
  const textured=extra?trees.filter(([, , ,card])=>card&&scenery?.[cardKey(card)]):[];
  for(let card=1;card<=9;card++){
    const asset=scenery?.[cardKey(card)],set=textured.filter(t=>t[3]===card);
    if(!asset||!set.length)continue;
    const mesh=new T.InstancedMesh(asset.geometry,asset.material.clone(),set.length);
    set.forEach(([x,h,z],i)=>{
      dummy.position.set(x,height(x,z)+h*.5,z);dummy.rotation.set(0,Math.atan2(-x,-z)+(card>=6&&(i+extra.site)%2===1?Math.PI:0),0);
      dummy.scale.set(h*asset.width,h,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      mesh.setColorAt(i,new T.Color(0xf2f0df));
    });
    scene.add(mesh);saplingMaterials.push(mesh.material);
  }
  const modeled=extra?trees.filter(t=>!t[3]||!scenery?.[cardKey(t[3])]):trees;
  const closeTree=extra?modeled.filter(([x,h,z])=>Math.abs(x)<45&&z>-75):modeled;
  const farTree=extra?modeled.filter(([x,h,z])=>Math.abs(x)>=45||z<=-75):[];
  const rootMeshes=[];
  if(extra?.treeKind==="palm"){
    for(const [tier,detail] of [[closeTree,16],[farTree,8]])for(const variant of [0,1]){
      const set=tier.filter((_,i)=>i%2===variant);
      if(set.length)batch(sabalPalmCrown(variant+(extra.id==="brazil"?2:0),detail),set.length,i=>{
        const [x,h,z]=set[i];return [x,0,z,h*.85,h,h*.85,extra.foliage];
      },new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}));
    }
  }else if(extra?.treeKind==="conifer"||extra?.treeKind==="alpine"){
    for(const [set,layers,sides] of [[closeTree,10,18],[farTree,6,10]])if(set.length)
      batch(needleCrown(layers,sides),set.length,i=>{
        const [x,h,z]=set[i],spread=.87+.28*rand();
        return [x,0,z,h*spread,h,h*spread,extra.foliage];
      });
  }else if(extra){
    const broad=extra.treeKind==="tropical"||extra.treeKind==="cypress";
    const scrub=extra.treeKind==="scrub"||extra.treeKind==="eucalypt";
    for(const [set,parts,detail] of [[closeTree,18,1],[farTree,8,0]])if(set.length)
      batch(new T.IcosahedronGeometry(1,detail),set.length*parts,i=>{
      const [x,h,z]=set[Math.floor(i/parts)],angle=i%parts*2.399963,r=h*(broad?.27:.19)*(i%3?.8:1);
      const tint=new T.Color(extra.foliage).multiplyScalar(.82+.24*rand());
      return [x+Math.cos(angle)*r,h*(.73+.25*(i%5)/4),z+Math.sin(angle)*r,
        h*(scrub?.15:.19),h*(broad?.17:.12),h*(scrub?.13:.18),tint];
    });
    if(extra.treeKind==="mangrove")for(const variant of [0,1]){
      const set=trees.filter((_,i)=>i%2===variant);
      if(set.length)rootMeshes.push(batch(mangrovePropRoots(variant),set.length,i=>{
       const [x,h,z]=set[i];return [x,0,z,h,h,h,0x78614a];
      },new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
    }
    if(extra.treeKind==="cypress"||extra.treeKind==="tropical")for(const variant of [0,1]){
      const set=trees.filter((_,i)=>i%2===variant);
      const geo=extra.treeKind==="cypress"?cypressKnees(T,variant):kapokButtressRoots(T,variant);
      if(set.length)rootMeshes.push(batch(geo,set.length,i=>{
        const [x,h,z]=set[i];return [x,0,z,h,h,h,bark?0xe3dbce:extra.treeKind==="cypress"?0x746755:0x78634c];
      },new T.MeshStandardMaterial({map:bark??null,vertexColors:true,side:T.DoubleSide,roughness:.98})));
    }
  }else{
  batch(new T.DodecahedronGeometry(1, 0), trees.length * 14, (i) => {
    let [x, h, z] = trees[Math.floor(i / 14)];
    return [
      x + (rand() - 0.5) * h,
      h * (1 + rand() * 0.21),
      z + (rand() - 0.5) * h,
      h * 0.34,
      h * (forest ? 0.37 : 0.12),
      h * 0.37,
      forest ? 0x305526 : 0x626226,
    ];
  });
  }
  for (let [x, h, z] of trees.slice(-2)) {
    let shade = shadow(scene);
    shade.position.set(x + h * 0.4, 0.017, z);
    shade.scale.set(h, h * 0.47, 1);
    shade.material.opacity = 0.19;
  }
  let tufts = habitat?visitorGrassTufts(habitat,c):Array.from({ length: 2900 }, () => [
    (rand() - 0.5) * (habitat?habitat.half*2+12:57),
    rand() * -(habitat?habitat.far+8:37),
    0.08 + rand() * 0.32,
  ]);
  const importedGrass=extra?scenery?.grass:null,grassCopies=importedGrass?1:4;
  const atlasMeadow=extra?.id==="colorado"&&extra.site===0;
  const grass=batch(importedGrass?.geometry??new T.ConeGeometry(1, 1, 3), tufts.length * grassCopies, (i) => {
    let [x, z, h] = tufts[Math.floor(i/grassCopies)];
    if (extra?expansionWater(extra,x,z):!habitat && z < -16 && z > -31 && Math.abs(x) < (wet ? 22 : 9)) h = 0.001;
    if (z > -16 && Math.abs(x) < 10) h *= 0.48;
    const spread=atlasMeadow?1.32:1;
    const tint=atlasMeadow?new T.Color(0x879c58).lerp(new T.Color(0xc4aa70),.35+.25*Math.sin(x*.43+z*.31)):null;
    return [
      x + rand() * 0.16,
      h * 0.46,
      z,
      importedGrass?h*(extra&&z>-18?1.03:.78)*spread:extra?.055:habitat?.045:0.027,
      h,
      importedGrass?h*(extra&&z>-18?.98:.72)*spread:extra?.052:habitat?.036:0.026,
      importedGrass?tint??new T.Color(extra.grass).lerp(new T.Color(0xffffff),z>-18?.42:.62):extra?.grass??(habitat?(forest?0x647f39:c===2?0x839d49:c===3?0xb5a365:0xc2b05b):(wet ? 0x798437 : 0xd1ae55)),
      rand() - 0.5,
    ];
  },importedGrass?.material?.clone());
  const solid=habitat?visitorLandscapeProps(habitat,c):null;
  if(solid){solid.push(...visitorUnderstory(habitat,c,solid));if(extra){solid.push(...visitorForeground(habitat,c,solid));solid.push(...visitorAtlasShore(habitat,solid));}}
  const rockProps=solid?.filter(o=>o.kind==="rock");
  const importedRock=extra?scenery?.stone:null;
  let rocks;
  const rockMeshes=[];
  if(extra&&rockProps){
    const near=rockProps.filter(p=>Math.abs(p.x)<55&&p.z>-85),far=rockProps.filter(p=>Math.abs(p.x)>=55||p.z<=-85);
    for(const [set,asset] of [[near,importedRock],[far,null]])if(set.length){
      const mesh=batch(asset?.geometry??new T.IcosahedronGeometry(1),set.length,i=>{
        const {x,z,r,h}=set[i];obstacles.push({x,z,r:r*.8});
        return [x,asset?h*.45:h*.18,z,asset?r*1.7:r,h,asset?r*1.7:r,asset?0xffffff:extra.rock];
      },asset?.material?.clone());
      rockMeshes.push(mesh);
    }
  }else{
  rocks=batch(importedRock?.geometry??new T.IcosahedronGeometry(1), rockProps?.length??150, i => {
    if(rockProps){
      const {x,z,r,h}=rockProps[i];
      obstacles.push({x,z,r:r*.8});
      return [x,importedRock?h*.45:h*.18,z,importedRock?r*1.7:r,h,importedRock?r*1.7:r,importedRock?0xffffff:extra?.rock??0x68604e];
    }
    const rock=[
    (rand() - 0.5) * 52,
    0,
    -18 - rand() * 18,
    0.9,
    rand() * 0.78,
    0.76,
    0x68604e,
  ];
  if(clearChannel&&Math.abs(rock[0])<8&&rock[2]>-26)rock[2]-=12;
  if(rock[4]>.33&&rock[2]>-(habitat?.far??26))obstacles.push({x:rock[0],z:rock[2],r:.76});return rock},importedRock?.material?.clone());
  rockMeshes.push(rocks);
  }
  const cover=[];
  if(solid){
    const brushProps=solid.filter(o=>o.kind==="brush");
    // One central solid shrub plus irregular overlapping leafy lobes.
    // The smaller lobes stay inside the same conservative footprint.
    const importedBrush=extra?scenery?.shrub:null;
    if(extra){
      const close=brushProps.filter(p=>Math.abs(p.x)<50&&p.z>-75),distant=brushProps.filter(p=>Math.abs(p.x)>=50||p.z<=-75);
      for(const [set,asset,parts] of [[close,importedBrush,3],[distant,null,2]])if(set.length){
        const brush=batch(asset?.geometry??new T.IcosahedronGeometry(1,1),set.length*parts,i=>{
          const {x,z,r,h}=set[Math.floor(i/parts)],part=i%parts;
          if(!part)obstacles.push({x,z,r:r*.78});
          const angle=Math.floor(i/parts)*2.399963+part*2.1,offset=part?r*.4:0,k=part?.59:1;
          return [x+Math.cos(angle)*offset,h*(part?.27:.38),z+Math.sin(angle)*offset,r*k*(asset?1.7:1),h*(part?.44:.62)*(asset?1.5:1),r*k*(asset?1.7:1),asset?new T.Color(extra.foliage).lerp(new T.Color(0xffffff),.6):extra.foliage];
        },asset?.material?.clone());
        cover.push(brush);
      }
    }else{
    const brush=batch(importedBrush?.geometry??new T.IcosahedronGeometry(1,1),brushProps.length*3,i=>{
      const {x,z,r,h}=brushProps[Math.floor(i/3)],part=i%3;
      if(!part)obstacles.push({x,z,r:r*.78});
      const angle=Math.floor(i/3)*2.399963+part*2.1;
      const offset=part?r*.4:0,k=part?.59:1;
      return [x+Math.cos(angle)*offset,h*(part?.27:.38),z+Math.sin(angle)*offset,r*k*(importedBrush?1.7:1),h*(part?.44:.62)*(importedBrush?1.5:1),r*k*(importedBrush?1.7:1),importedBrush?new T.Color(extra.foliage).lerp(new T.Color(0xffffff),.6):extra?.foliage??(forest?0x40562a:c===3?0x817047:0x696d36)];
    },importedBrush?.material?.clone());
    cover.push(brush);
    }
  }
  function prop(asset,x,z,width,h,depth,yaw){
    if(!asset)return;
    const m=new T.Mesh(asset.geometry,asset.material);
    m.position.set(x,height(x,z)+h/2,z);
    m.scale.set(width,h,depth);
    m.rotation.y=yaw;
    scene.add(m);
    cover.push(m);
  }
  if(scenery&&!extra){
    if(mission===0)prop(scenery.timber,-.62,-9.25,1.18,.28,.36,-.23);
    for(const side of [-1,1]){
      prop(scenery.stone,side*5.7,-10.8,1.44,.88,1.17,side*.31);
      prop(scenery.fern,side*4.8,-9.1,.88,.48,.78,side*.48);
      prop(scenery.fern,side*7.1,-14.1,1.36,.65,.91,side*.23);
    }
  }
  let water = new T.Group();
  scene.add(water);
  if(extra&&!extra.water)water.visible=false;
  const ripple = new T.MeshBasicMaterial({
    color: 0xffe5b8,
    transparent: true,
    opacity: 0.35,
  });
  const strip = new T.PlaneGeometry(1, 0.06);
  for (let i = 0; i < 32; i++) {
    let o = new T.Mesh(strip, ripple);
    o.rotation.x = -Math.PI / 2;
    o.position.set(
      (extra?.water?.x??0)+(rand() - 0.5) * (extra?.water?extra.water.rx*1.2:wet ? 32 : 13),
      0.016,
      (extra?.water?.z??-(wet ? 24 : 26)) + rand() * (extra?.water?extra.water.rz:9) - (extra?.water?extra.water.rz*.5:4),
    );
    o.scale.x = rand() * 1.2;
    if(!extra||expansionWater(extra,o.position.x,o.position.z))water.add(o);
    else{o.geometry.dispose();o.material.dispose();}
  }
  let dust = new T.BufferGeometry();
  dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 600 }, (_, i) =>
        i % 3 === 0
          ? rand() * 40 - 20
          : i % 3 === 1
            ? rand() * 7
            : -rand() * 24,
      ),
      3,
    ),
  );
  let motes = new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.023, color: 0xffe6aa }),
  );
  scene.add(motes);
  // Sparse nearby updates on the existing instanced grass. Keep original
  // transforms so bent blades recover after an animal moves past.
  const blades=grass.instanceMatrix,rest=blades.array.slice();
  const bins=new Map();
  for(let i=0;i<tufts.length;i++){
    const [x,z]=tufts[i],key=Math.floor(x)+","+Math.floor(z);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(i);
  }
  const bent=new Set();
  let nextGrass=0,skyTarget=null;
  const sunIntensity=scene.children[1].intensity,ambientIntensity=scene.children[0].intensity;
  const baseFog=scene.fog.density,baseSky=new T.Color(sky),nightSky=new T.Color(0x142239),twilightSky=new T.Color(0xa17f69),skyTint=new T.Color(),groundTint=new T.Color();
  const domeMesh=scene.children.find(o=>o.geometry===dome);
  let lastWeatherFrame=0;
  const animate=(t,herd=[]) => {
    if(habitat&&skyTarget){
      const dt=Math.max(0,Math.min(.2,t-lastWeatherFrame));
      const blend=1-Math.exp(-1.7*dt);
      scene.fog.density=T.MathUtils.lerp(scene.fog.density,baseFog*skyTarget.fog,blend);
      scene.children[1].intensity=T.MathUtils.lerp(scene.children[1].intensity,sunIntensity*skyTarget.light,blend);
      scene.children[0].intensity=T.MathUtils.lerp(scene.children[0].intensity,ambientIntensity*(.25+.75*skyTarget.light),blend);
      const twilight=skyTarget.phase==="Dawn"||skyTarget.phase==="Dusk";
      skyTint.copy(skyTarget.night?nightSky:twilight?twilightSky:baseSky);
      scene.fog.color.lerp(skyTint,blend);scene.background.lerp(skyTint,blend);
      domeMesh?.material.color.lerp(groundTint.set(skyTarget.night?0x334666:twilight?0xd9ad87:0xffffff),blend);
      for(const material of saplingMaterials)material.color.lerp(groundTint.set(skyTarget.night?0x353c52:twilight?0xc5a18b:0xffffff).multiplyScalar(Math.min(1,Math.max(.2,skyTarget.light))),blend);
      ground.material.color.lerp(groundTint.set(skyTarget.season==="Winter"?0xe4eaf0:skyTarget.season==="Autumn"||skyTarget.season==="Dry season"?0xbca681:skyTarget.season==="Spring"||skyTarget.season==="Wet season"?0xbad19f:0xffffff),blend);
    }
    lastWeatherFrame=t;
    if(t>=nextGrass){
      nextGrass=t+.18;
      const changed=bent.size;
      for(const i of bent){
        blades.array[i]=rest[i];
        blades.addUpdateRange(i,1);
      }
      bent.clear();
      for(const a of herd){
        const {x,z}=a.root.position;
        for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++)for(let v=Math.floor(z)-1;v<=Math.floor(z)+1;v++){
          for(const index of bins.get(u+","+v)||[]){
            const [bx,bz]=tufts[index],d=Math.hypot(bx-x,bz-z);
            if(d>.9)continue;
            for(let k=0;k<grassCopies;k++){
              const i=(index*grassCopies+k)*16+4;
              blades.array[i]=rest[i]+Math.sign(bx-x)*(.9-d)*tufts[index][2];
              blades.addUpdateRange(i,1);
              bent.add(i);
            }
          }
        }
      }
      if(changed||bent.size)blades.needsUpdate=true;
    }
    water.position.x = Math.sin(t * 0.7) * 0.39;
    motes.position.x = Math.sin(t * 0.24) * 2;
    if(waterFX)waterFX.update(t,skyTarget);else pool.material.roughness = 0.25 + Math.sin(t) * 0.07;
  };
  return Object.assign(animate,{height,obstacles,habitat,texturedSaplings:textured.filter(t=>juvenile(t[3])).length,texturedMaturePines:textured.filter(t=>t[3]===4||t[3]===5).length,texturedCoastalTrees:textured.filter(t=>t[3]===6||t[3]===7).length,texturedForestTrees:textured.filter(t=>t[3]>=8).length,setWeather(sky){if(habitat)skyTarget=sky;},
    blocked(ray,distance){
      const old=ray.far;
      ray.far=distance;
      const hit=ray.intersectObjects([trunks,...rootMeshes,...rockMeshes,...cover],false).length>0;
      // Ridges must conceal real animals, not just look like raised scenery.
      // Avoid the expensive ground-mesh raycast unless a bounded height
      // sample suggests an intersection before the target.
      const terrain=habitat&&!hit&&(extra?terrainOccludes(height,ray.ray.origin,ray.ray.direction,distance):visitorTerrainCandidate(ray.ray.origin,ray.ray.direction,distance,height))&&
        ray.intersectObject(ground,false).some(o=>o.distance<distance-.08);
      ray.far=old;
      return hit||!!terrain;
    },
    water:(x,z)=>extra?expansionWater(extra,x,z):(x/pool.scale.x)**2+((z-pool.position.z)/7)**2<=1});
}
export function shadow(scene) {
  let o = new T.Mesh(
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({
      color: 0x201505,
      transparent: true,
      opacity: 0.37,
    }),
  );
  o.rotation.x = -Math.PI / 2;
  scene.add(o);
  return o;
}
