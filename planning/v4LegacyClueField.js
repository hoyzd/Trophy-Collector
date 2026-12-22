// Original staged environmental clues for the existing African contracts.
// A clue is a physical rendered artifact associated with authored field notes;
// it does NOT claim a scripted animal encounter or a photographic identification.
// No launch routes or rewards are granted here. Actual six-site runtime review
// is mandatory before any descriptor becomes a playable field.
import * as T from "../vendor/three.module.min.js";
const rows=[["serengeti.chipped-hoof",0,0,"Gazelle","chipped-hoof",0.3,-10.5],["serengeti.clay-grooves",0,1,"Warthog","silt-grooves",1.2,-11.2],["serengeti.red-strap",0,2,"Wildebeest","red-strap",-1,-10.7],["serengeti.lightning-mark",0,3,"Zebra","striped-fiber",1.5,-12],["serengeti.bell-buckle",0,4,"Lion","bell-buckle",-1.4,-11.5],["rift-valley.acrobatic-clue",1,0,"Impala","paired-hooves",-0.8,-11.1],["rift-valley.spiral-bark",1,1,"Kudu","spiral-bark",1.4,-12.2],["rift-valley.salt-clue",1,2,"Eland","salt-crystals",-1.5,-12],["rift-valley.branch-clue",1,3,"Leopard","branch-claw",1.1,-10.3],["rift-valley.toll-clue",1,4,"Buffalo","broken-rail",-1.3,-13.4],["okavango.dry-island",2,4,"Lechwe","landing-marker",1.7,-9.3],["okavango.rope-hair",2,0,"Waterbuck","rope-fiber",-1,-10.5],["okavango.ferry-wake",2,3,"Crocodile","wake-trace",1.5,-11.1],["okavango.damaged-hull",2,0,"Hippo","damaged-hull",2.1,-12.3],["okavango.old-migration",2,5,"Elephant","large-tracks",-1.1,-12.2],["kalahari.salt-lines",3,0,"Oryx","salt-lines",0.6,-11],["kalahari.fence-gap",3,2,"Springbok","fence-crossing",-1.2,-13.1],["kalahari.grille-feather",3,3,"Ostrich","feather",1,-9.8],["kalahari.released-collar",3,4,"Cheetah","released-collar",-1.7,-10.2],["kalahari.polished-stump",3,2,"Rhino","polished-stump",1.4,-13.4],["west-congo.fallen-fruit",4,0,"Duiker","fallen-fruit",0.5,-9.9],["west-congo.silt-grooves",4,1,"Bongo","silt-grooves",-0.8,-10.7],["west-congo.blocked-fork",4,2,"Okapi","striped-fiber",1.7,-12.1],["west-congo.root-crate",4,3,"Bushpig","root-crate",-1.4,-11.3],["west-congo.canopy-clue",4,4,"Leopard","canopy-fork",1.2,-12.6],["east-congo.reed-marker",5,0,"Sitatunga","splayed-hoof",-1,-10.1],["east-congo.lantern-mark",5,1,"Bushpig","chewed-root",1.4,-11.2],["east-congo.paired-bark",5,2,"Bongo","paired-bark",-1.3,-12.2],["east-congo.wire-fragment",5,5,"Bongo","wire-fragment",1.4,-9.5],["east-congo.rail-marks",5,3,"Buffalo","broken-rail",-1.4,-12.4],["east-congo.split-post",5,4,"Buffalo","split-post",1.7,-10.5],["east-congo.memory-turn",5,5,"Elephant","large-tracks",-1.5,-12.3]];
const originalDescriptions=Object.freeze(rows.map(([jobId,region,site,species,style,x,z])=>
 Object.freeze({kind:"field-record",id:jobId+".clue",jobId,region,site,species,style,x,z,revision:"legacy-clue-1"})));
// Exact authored Serengeti physical review: three positions improved
// beyond one clear ray to whole-prop sightlines. All five source art
// revisions remain immutable and previous placement records archive-only.
const previousOffsets=new Map([
 ["serengeti.red-strap",{x:-2,z:-10.5}],
 ["serengeti.bell-buckle",{x:-2,z:-11}]
]);
const currentOffsets=new Map([
 ["serengeti.chipped-hoof",{x:0,z:-10.5}],
 ["serengeti.red-strap",{x:-2.5,z:-10.5}],
 ["serengeti.bell-buckle",{x:-.5,z:-11.5}]
]);
const otherReviewedOffsets=new Map([
 ["okavango.rope-hair",{x:0,z:-10}],
 ["okavango.damaged-hull",{x:.5,z:-12}]
]);
const legacyHistory=Object.freeze([
 ...originalDescriptions.filter(d=>d.region===0||otherReviewedOffsets.has(d.jobId)),
 ...originalDescriptions.filter(d=>previousOffsets.has(d.jobId)).map(d=>Object.freeze({...d,...previousOffsets.get(d.jobId),revision:"legacy-clue-2"}))
]);
const descriptions=Object.freeze(originalDescriptions.map(d=>d.region===0?
 Object.freeze({...d,...(currentOffsets.get(d.jobId)??{}),revision:previousOffsets.has(d.jobId)?"legacy-clue-3":"legacy-clue-2"}):otherReviewedOffsets.has(d.jobId)?Object.freeze({...d,...otherReviewedOffsets.get(d.jobId),revision:"legacy-clue-2"}):d));
// Colorado physical record props reuse the same live ray/dwell witness.
// Coordinates are staged dry-ground candidates, not a reviewed runtime site.
const coloradoRows=[
 ["colorado.carved-tree",8,0,"Mule","aspen-carving",1.6,-20],
 ["colorado.late-call",8,1,"Elk","field-recorder",-1.7,-18.8],
 ["colorado.chipped-curl",8,1,"Bighorn sheep","horn-fragment",2.1,-22.3],
 ["colorado.coal-clue",8,3,"Black bear","berry-field-book",-1.2,-19.1],
 ["colorado.lookout-clue",8,4,"Mountain lion","lookout-sign",1.2,-21.4]
];
const coloradoDescriptions=Object.freeze(coloradoRows.map(([jobId,region,site,species,style,x,z])=>
 Object.freeze({kind:"field-record",id:jobId+".clue",jobId,region,site,species,style,x,z,revision:"colorado-clue-2"})));
export const coloradoClueDescriptors=()=>coloradoDescriptions.map(d=>({...d}));
const canonicalClueSpecies=(desc,label)=>desc.region===8&&label==="Mule deer"?"Mule":label;
// Six distinct required Florida physical clue props; two separate drainage
// clues support the fourth chapter. Static marks never stand in for a live
// animal identity, camera image or scripted introduction.
const floridaRows=[
 ["florida.crest-clue",9,0,"Green iguana","canal-crest-record",1.4,-18],
 ["florida.seedling-clue",9,3,"Feral hog","uprooted-seedling",-1.5,-19],
 ["florida.fan-clue",9,3,"Osceola turkey","fan-field-record",2.3,-19],
 ["florida.skin-mark",9,5,"Burmese python","shed-skin-record",-1.4,-17],
 ["florida.drainpipe-clue",9,5,"Burmese python","drainage-remnant",2,-24],
 ["florida.scar-clue",9,4,"American alligator","wetland-scar-record",-1.2,-18]
];
const floridaDescriptions=Object.freeze(floridaRows.map(([jobId,region,site,species,style,x,z])=>
 Object.freeze({kind:"field-record",id:jobId+".clue",jobId,region,site,species,style,x,z,revision:"florida-clue-1"})));
// Brazil's protected authored river interruption is deliberately ABSENT.
// These seven separate physical aftermath/field-record clues never claim
// a live wake, animal photo, or the completed scripted scene.
const brazilRows=[
 ["brazil.red-bank-clue",10,0,"Brocket deer","red-bank-print",1.3,-19],
 ["brazil.river-wake",10,3,"Green anaconda","brazil-wake-aftermath",-1.5,-18],
 ["brazil.pale-patch",10,3,"Capybara","river-patch-record",2.2,-20],
 ["brazil.broken-tusk",10,4,"Collared peccary","river-tusk-fragment",-1.4,-20],
 ["brazil.rosette-clue",10,5,"Jaguar","rosette-field-record",1.5,-19],
 ["brazil.river-trace",10,1,"Green anaconda","exposed-river-trace",-1.4,-18],
 ["brazil.devil-clue",10,3,"Green anaconda","river-debris-record",4,-22]
];
const brazilDescriptions=Object.freeze(brazilRows.map(([jobId,region,site,species,style,x,z])=>
 Object.freeze({kind:"field-record",id:jobId+".clue",jobId,region,site,species,style,x,z,revision:"brazil-clue-1"})));
const canadaRows=[
 ["canada.lantern-clue",11,4,"Caribou","boreal-lantern-record",1.3,-19],
 ["canada.willow-print",11,0,"Moose","willow-mud-print",-1.4,-15],
 ["canada.velvet-clue",11,1,"Canada lynx","spruce-ear-record",1.4,-20],
 ["canada.ashline-clue",11,5,"Gray wolf","cabin-muzzle-record",-1.3,-18],
 ["canada.keeper-clue",11,5,"Grizzly","cabin-supply-record",2,-21]
];
const texasRows=[
 ["texas.spotted-fork",12,3,"Axis deer","oak-fork-fragment",-1.4,-16],
 ["texas.spur-clue",12,3,"Rio Grande turkey","ranch-spur-record",2.3,-17],
 ["texas.fence-clue",12,5,"Whitetail","ranch-fence-scrape",1.4,-18],
 ["texas.dust-muzzle",12,5,"Coyote","ranch-camera-record",-1.6,-20],
 ["texas.bulldozer-clue",12,1,"Feral hog","overturned-sorghum",1.2,-18]
];
const authoredRows=(rows,revision)=>Object.freeze(rows.map(([jobId,region,site,species,style,x,z])=>
 Object.freeze({kind:"field-record",id:jobId+".clue",jobId,region,site,species,style,x,z,revision})));
const canadaDescriptions=authoredRows(canadaRows,"canada-clue-1"),texasDescriptions=authoredRows(texasRows,"texas-clue-1");
const alaskaRows=[
 ["alaska.ice-branch-clue",13,2,"Caribou","tundra-cairn-crown",1.4,-19],
 ["alaska.white-curl",13,3,"Dall sheep","pale-talus-curl",-1.3,-20],
 ["alaska.alder-palm",13,1,"Moose","alder-palm-fragment",1.2,-18],
 ["alaska.sleet-clue",13,3,"Gray wolf","moraine-muzzle-record",2.2,-22],
 ["alaska.tide-clue",13,0,"Kodiak bear","salmon-bank-record",-1.2,-18]
];
const outbackRows=[
 ["australian-outback.dust-feather-clue",14,0,"Emu","outback-plumage",1.2,-19],
 ["australian-outback.red-horn-clue",14,3,"Feral goat","rust-rock-horn",-1.3,-19],
 ["australian-outback.ear-clue",14,4,"Red kangaroo","shade-ear-record",1.4,-20],
 ["australian-outback.pale-tail",14,5,"Dingo","spinifex-pale-fibers",-1.5,-18],
 ["australian-outback.dam-route",14,1,"Feral camel","dry-dam-route",1.5,-19]
];
const alaskaDescriptions=authoredRows(alaskaRows,"alaska-clue-1"),outbackDescriptions=authoredRows(outbackRows,"outback-clue-1");
const montanaRows=[
 ["montana.blaze-clue",15,0,"Mule","pine-blaze-fork",1.3,-19],
 ["montana.bronze-call",15,1,"Elk","meadow-call-record",-1.4,-19],
 ["montana.broken-tip",15,4,"Mountain goat","shale-horn-tip",1.2,-20],
 ["montana.slate-clue",15,3,"Gray wolf","slate-coat-record",-1.3,-18],
 ["montana.claw-mark",15,5,"Grizzly","cabin-claw-board",1.5,-19]
];
const siberiaRows=[
 ["siberia.black-silk-clue",16,0,"Sable","taiga-fur-record",-1.3,-18],
 ["siberia.throat-clue",16,1,"Siberian musk deer","spruce-throat-record",1.4,-19],
 ["siberia.uneven-palms",16,2,"Moose","taiga-palm-record",-1.4,-20],
 ["siberia.ivory-clue",16,4,"Wild boar","taiga-root-tusk",1.4,-18],
 ["siberia.winter-route",16,2,"Brown bear","winter-route-post",2.2,-22]
];
const montanaDescriptions=authoredRows(montanaRows,"montana-clue-1"),siberiaDescriptions=authoredRows(siberiaRows,"siberia-clue-1");
const louisianaRows=[
 ["louisiana.chewed-bank",17,2,"Nutria","bayou-chewed-roots",-1.3,-19],
 ["louisiana.jewel-plume",17,0,"Wood duck","jewel-wing-feather",1.2,-18],
 ["louisiana.bent-marker",17,5,"Feral hog","bayou-bent-marker",-1.4,-20],
 ["louisiana.willow-flank",17,4,"Bobcat","willow-pattern-record",1.3,-19],
 ["louisiana.anchor-scar",17,0,"American alligator","bayou-float-record",3,-19]
];
const newZealandRows=[
 ["new-zealand.palm-clue",18,5,"Fallow deer","fallow-palm-fragment",1.4,-19],
 ["new-zealand.needle-clue",18,2,"Chamois","needle-horn-sign",-1.3,-20],
 ["new-zealand.mantle-clue",18,3,"Himalayan tahr","fern-mantle-record",1.4,-18],
 ["new-zealand.hook-clue",18,3,"Feral goat","saddle-hook-fragment",-1.5,-22],
 ["new-zealand.lodge-drawing",18,5,"Red deer","lodge-rack-drawing",-2.2,-22]
];
const himalayanRows=[
 ["himalayas.stone-clue",19,2,"Blue sheep","blue-sheep-stone",1.4,-19],
 ["himalayas.throat-record",19,0,"Musk deer","alpine-throat-record",-1.3,-18],
 ["himalayas.mane-record",19,5,"Himalayan tahr","alpine-mane-cloth",1.4,-19],
 ["himalayas.damaged-yak-horn",19,1,"Wild yak","yak-horn-sign",-1.4,-20],
 ["himalayas.phantom-prints",19,5,"Snow leopard","snowcat-paw-sign",-2.3,-22]
];
const louisianaDescriptions=authoredRows(louisianaRows,"louisiana-clue-1"),newZealandDescriptions=authoredRows(newZealandRows,"new-zealand-clue-1"),himalayanDescriptions=authoredRows(himalayanRows,"himalayas-clue-1");
export const expansionClueDescriptors=region=>[...coloradoDescriptions,...floridaDescriptions,...brazilDescriptions,...canadaDescriptions,...texasDescriptions,...alaskaDescriptions,...outbackDescriptions,...montanaDescriptions,...siberiaDescriptions,...louisianaDescriptions,...newZealandDescriptions,...himalayanDescriptions].filter(d=>d.region===region).map(d=>({...d}));
const byJob=new Map([...descriptions,...coloradoDescriptions,...floridaDescriptions,...brazilDescriptions,...canadaDescriptions,...texasDescriptions,...alaskaDescriptions,...outbackDescriptions,...montanaDescriptions,...siberiaDescriptions,...louisianaDescriptions,...newZealandDescriptions,...himalayanDescriptions].map(d=>[d.jobId,d]));
// Earlier artwork revisions are archive-only. They can validate an exact
// historic shipped review but never spawn an obsolete prop in live gameplay.
const coloradoHistory=Object.freeze(coloradoDescriptions.map(d=>Object.freeze({...d,revision:"colorado-clue-1"})));
const descriptorRevisions=new Map([...descriptions,...legacyHistory,...coloradoDescriptions,...coloradoHistory,...floridaDescriptions,...brazilDescriptions,...canadaDescriptions,...texasDescriptions,...alaskaDescriptions,...outbackDescriptions,...montanaDescriptions,...siberiaDescriptions,...louisianaDescriptions,...newZealandDescriptions,...himalayanDescriptions].map(d=>[d.jobId+"/"+d.revision,d]));
export const archivedClueDescriptor=(jobId,revision)=>{const d=descriptorRevisions.get(jobId+"/"+revision);return d?{...d}:null;};
const witnesses=new WeakMap();
const finite=n=>typeof n==="number"&&Number.isFinite(n);
const rev=s=>typeof s==="string"&&/^[a-z0-9.-]{1,80}$/.test(s);
function requirement(job,revision){
 const desc=revision===undefined?byJob.get(job?.id):descriptorRevisions.get(job?.id+"/"+revision);
 if(!desc||job.region!==desc.region||job.site!==desc.site||job.survey!==true||job.readiness!=="reviewed")return null;
 const matches=job.objective?.requirements?.filter(r=>r.kind==="evidence"&&r.count===1&&r.distinctBy==="evidenceId"&&
   r.where?.evidenceId===desc.id&&canonicalClueSpecies(desc,r.where.species)===desc.species&&r.where.site===desc.site);
 return matches?.length===1?desc:null;
}
const inBounds=(view,x,z)=>finite(x)&&finite(z)&&Math.abs(x)<=view.half-2&&z<=-2&&z>=-view.far+2;
const point=p=>finite(p?.x)&&finite(p?.z);
function observerFrame(view){
 if(view.pose!==undefined){
  const pose=view.pose;
  if(!point(pose)||!finite(pose.yaw)||pose.checkedSightline!==true||!rev(pose.id))return null;
  const fx=-Math.sin(pose.yaw),fz=-Math.cos(pose.yaw);
  return {anchor:{x:pose.x,z:pose.z},focus:{x:pose.x+fx*10,z:pose.z+fz*10}};
 }
 return point(view.anchor)&&point(view.focus)?{anchor:view.anchor,focus:view.focus}:null;
}
// Transform an authored observer-local offset against a fixed physical
// viewpoint pose. This creates a candidate, not a review or a launch grant.
// Camera lateral movement/aim must not move the artifact.
export function cluePlacementCandidate(desc,view,terrain){
 if(!desc||descriptorRevisions.get(desc.jobId+"/"+desc.revision)?.id!==desc.id||view?.region!==desc.region||view.site!==desc.site||
    !rev(view.revision)||!rev(view.poseRevision)||!observerFrame(view)||
    !finite(view.half)||!finite(view.far)||typeof terrain?.water!=="function"||typeof terrain?.height!=="function")return null;
 const canonical=descriptorRevisions.get(desc.jobId+"/"+desc.revision);
 if(["id","jobId","region","site","species","style","x","z","revision"].some(k=>desc[k]!==canonical[k]))return null;
 const {anchor,focus}=observerFrame(view),dx=focus.x-anchor.x,dz=focus.z-anchor.z,n=Math.hypot(dx,dz);
 if(n<1)return null;
 const fx=dx/n,fz=dz/n;
 const x=anchor.x-fz*desc.x-fx*desc.z,z=anchor.z+fx*desc.x-fz*desc.z;
 if(!inBounds(view,x,z)||terrain.water(x,z)||!finite(terrain.height(x,z)))return null;
 return Object.freeze({id:desc.id,region:desc.region,site:desc.site,localX:desc.x,localZ:desc.z,x,z,
   poseRevision:view.poseRevision,viewRevision:view.revision,clueRevision:desc.revision,reviewed:false});
}
function cluePosition(view,desc){
 if(view?.reviewed!==true||view.region!==desc.region||view.site!==desc.site||!rev(view.revision)||
   !finite(view.half)||view.half<=2||!finite(view.far)||view.far<8)return null;
 // Backward-compatible origin-frame reviewed views are only for existing
 // exact fixed-position registries. Any alternate pose requires an explicitly
 // reviewed immutable placement entry from the same physical site registry.
 const poseAware=view.pose!==undefined||view.anchor!==undefined||view.focus!==undefined||view.poseRevision!==undefined||view.cluePlacements!==undefined;
 if(!poseAware)return inBounds(view,desc.x,desc.z)&&desc.z<=-5?{x:desc.x,z:desc.z}:null;
 const entry=view.cluePlacements?.[desc.id];
 if(!entry||!point(entry)||entry.reviewed!==true||!rev(entry.placementRevision)||entry.viewRevision!==view.revision||
    entry.poseRevision!==view.poseRevision||entry.clueRevision!==desc.revision||
    entry.id!==desc.id||entry.region!==desc.region||entry.site!==desc.site||
    entry.localX!==desc.x||entry.localZ!==desc.z)return null;
 // Recompute geometry against the immutable registered pose. A changed
 // placement cannot be made authoritative by copying the old review flag.
 const c=cluePlacementCandidate(desc,view,{water:()=>false,height:()=>0});
 if(!c||Math.abs(c.x-entry.x)>1e-7||Math.abs(c.z-entry.z)>1e-7)return null;
 return {x:entry.x,z:entry.z,placementRevision:entry.placementRevision,poseRevision:view.poseRevision,localX:desc.x,localZ:desc.z};
}
const approvedView=(view,desc)=>!!cluePosition(view,desc);
export const legacyClueDescriptors=()=>descriptions.map(d=>({...d}));

// Small authored meshes instead of generic pins/placeholder text. Colors and
// silhouettes distinguish actual sign, damaged objects, and route markers.
// They stay static and cannot serve as proof of a dynamic scene.
function buildClue(style,region){
 const g=new T.Group(),mats=new Map();
 const material=(color,roughness=.92,metalness=0)=>{
  const key=[color,roughness,metalness].join("/");
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness,metalness}));
  return mats.get(key);
 };
 const mesh=(geo,color,x,y,z,rx=0,ry=0,rz=0,roughness=.92,metalness=0)=>{
  const m=new T.Mesh(geo,material(color,roughness,metalness));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m;
 };
 const wood=0x76513a,old=0x4e382a,dark=0x32291e,soil=0x99754b,clay=0xa35c39,steel=0x777775;
 const box=(x,y,z,w,h,d,color=wood,rx=0,ry=0,rz=0)=>mesh(new T.BoxGeometry(w,h,d),color,x,y,z,rx,ry,rz);
 const cylinder=(x,y,z,r1,r2,h,color=wood,rx=0,ry=0,rz=0,segments=10)=>mesh(new T.CylinderGeometry(r1,r2,h,segments),color,x,y,z,rx,ry,rz);
 const ball=(x,y,z,w,h,d,color)=>{const m=mesh(new T.SphereGeometry(1,12,8),color,x,y,z);m.scale.set(w,h,d);return m;};
 const ring=(x,y,z,r,t,color=steel,rx=0,ry=0,rz=0)=>mesh(new T.TorusGeometry(r,t,8,20),color,x,y,z,rx,ry,rz,.7,.6);
 const rod=(a,b,r,color=wood)=>{
  const from=new T.Vector3(...a),to=new T.Vector3(...b),v=new T.Vector3().subVectors(to,from);
  const mid=from.clone().addScaledVector(v,.5),m=cylinder(mid.x,mid.y,mid.z,r,r,v.length(),color);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
 };
 const base=(w=1.1,d=.86,color=soil)=>box(0,.025,0,w,.05,d,color);
 const organicPatch=(w,d,color)=>{
  const shape=new T.Shape();
  for(let i=0;i<30;i++){
   const a=i*Math.PI/15,r=1+.10*Math.sin(i*1.9)+.08*Math.cos(i*.47);
   const x=w*.5*Math.cos(a)*r,z=d*.5*Math.sin(a)*r;
   if(i===0)shape.moveTo(x,z);else shape.lineTo(x,z);
  }
  shape.closePath();return mesh(new T.ShapeGeometry(shape),color,0,.023,0,-Math.PI/2);
 };
 const ribbon=(color)=>{
  const vertices=[],indices=[],n=20;
  for(let i=0;i<=n;i++){
   const t=i/n,x=-.47+t*.94,y=.055+.025*Math.sin(t*Math.PI*2),z=.045*Math.sin(i*.37);
   const w=.063*(1-.10*Math.sin(i*2.1))*(i===n?.55:1);
   vertices.push(x,y,z-w,x,y+.008*Math.sin(i),z+w);
   if(i<n){let k=2*i;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
  const strip=mesh(geo,color,0,0,0);strip.material.side=T.DoubleSide;
  for(let i=0;i<5;i++)rod([.44,.063,-.043+i*.018],[.51+i*.012,.045,-.05+i*.022],.004,0x9b4f39);
 };
 const print=(x,z,scale=1,splay=0,color=dark)=>{
  for(const side of [-1,1]){
   const m=ball(x+side*.084*scale,.055,z,.066*scale,.014,.13*scale,color);
   m.rotation.y=side*splay;
  }
 };
 const hoofBed=(large=false,splay=0,chipped=false)=>{
  base(large?1.3:.95,large?1.25:1.03,soil);
  if(large){for(const [x,z] of [[-.22,-.19],[.22,.19]])ball(x,.055,z,.2,.018,.22,dark);}
  else{
   print(-.19,-.2,1,splay);
   print(.19,.22,.87,splay);
   if(chipped)box(-.13,.065,-.29,.033,.013,.06,soil,0,0,.2);
  }
 };
 const bark=(spiral=false)=>{
  cylinder(0,.31,0,.25,.29,.62,old);
  for(let i=0;i<7;i++)rod([Math.cos(i*.9)*.24,.05,Math.sin(i*.9)*.24],
   [Math.cos(i*.9)*.25,.59,Math.sin(i*.9)*.25],.022,wood);
  if(spiral){let prev;for(let i=0;i<=20;i++){const p=[Math.cos(i*.38)*.257,.1+i*.02,Math.sin(i*.38)*.257];if(prev)rod(prev,p,.016,0xc9ae7b);prev=p;}}
  else for(const x of [-.09,.09])rod([x,.09,.255],[x+.035,.48,.255],.015,0xb98c5c);
 };
 const fiber=(stripe=true)=>{
  rod([-.45,.05,-.14],[.48,.35,.13],.069,wood);
  for(let i=0;i<14;i++)rod([-.12+i*.019,.235,-.04],[.13+i*.016,.29+(i%4)*.028,.02+(i%3)*.045],.009,stripe?(i%2?0xe8e2d2:0x262220):0xe5dcc9);
 };
 const rail=(split=false)=>{
  for(const x of [-.33,.35])box(x,.25,0,.12,.5,.12,old,0,0,x<0?.12:-.45);
  box(-.14,.29,0,.64,.1,.1,wood,0,.1,-.35);
  box(.28,.13,.1,.32,.08,.08,wood,0,.3,-.28);
  for(let i=0;i<6;i++)rod([-.02,.29+i*.011,.05],[.16+i*.015,.2+i*.02,.03],.015,0xc8aa77);
  if(split)rod([.35,.17,.02],[.22,.56,.12],.034,0xb98c5c);
 };
 const rope=()=>{
  for(let i=0;i<18;i++){
   const a=i*.51,x=-.42+i*.047;
   ring(x,.075+Math.sin(a)*.018,.08+Math.cos(a)*.028,.042,.015,0xbba27a,0,Math.PI/2,a);
  }
  for(let i=0;i<8;i++)rod([.03+i*.02,.105,.1],[.05+i*.02,.23,.11+i*.007],.006,0xe9e1d2);
 };
 switch(style){
  case "chipped-hoof":
   if(region===0){
    organicPatch(1.0,1.08,0xb39965);
    print(-.19,-.2,1,.04,0x66533a);print(.19,.22,.87,.04,0x69543b);
    box(-.13,.062,-.29,.033,.013,.06,0xb39965,0,0,.2);
    for(let i=0;i<6;i++)ball(Math.sin(i*2.5)*.44,.026,Math.cos(i*2.5)*.42,.023,.008,.025,0x8b7750);
   }else hoofBed(false,.0,true);break;
  case "paired-hooves":hoofBed();break;
  case "splayed-hoof":hoofBed(false,.25);break;
  case "large-tracks":hoofBed(true);break;
  case "salt-lines":hoofBed();for(let i=0;i<10;i++)ball(-.42+i*.085,.06,.36,.038,.012,.03,0xe3dcc5);break;
  case "silt-grooves":
   if(region===0){
    organicPatch(1.18,.87,0xa97047);
    for(const x of [-.22,.22]){
     let prior;for(let i=0;i<=11;i++){const p=[x+Math.sin(i*.57)*.023,.036,-.34+i*.061];if(prior)rod(prior,p,.026,0x66442e);prior=p;}
     for(let i=0;i<7;i++)ball(x+.065,.030,-.26+i*.084,.024,.007,.037,0xb47c53);
    }
   }else {base(1.1,.85,clay);for(const x of [-.22,.22])box(x,.052,0,.073,.012,.69,dark,0,.14);}break;
  case "red-strap":
   if(region===0){ribbon(0x8b4733);ring(-.47,.071,0,.095,.017,0x81765d,Math.PI/2);}
   else {for(let i=0;i<7;i++)box(-.34+i*.1,.06+(i%3)*.025,.04*Math.sin(i),.12,.04,.14,0x923f2c,0,i*.025);ring(.37,.08,0,.096,.022,steel,Math.PI/2);}break;
  case "striped-fiber":
   fiber(true);
   if(region===0){rod([-.24,.10,-.14],[-.40,.22,.12],.024,old);rod([.23,.24,.08],[.37,.34,-.08],.027,old);
    for(let i=0;i<6;i++)rod([-.11+i*.025,.24,.06],[.02+i*.019,.28,.12+i*.008],.004,i%2?0xd7d2c5:0x3c3530);}
   break;
  case "bell-buckle":
   ring(0,.11,0,.22,.029,0x91764a,Math.PI/2);
   rod([-.18,.13,0],[.18,.13,0],.020,0x7b7662);
   if(region===0){box(.035,.067,-.13,.17,.025,.12,0x643e2d,0,.25);
    for(let i=0;i<5;i++)rod([-.04+i*.026,.070,-.18],[.02+i*.014,.055,-.24],.004,0x7f5034);}
   else box(.04,.09,-.13,.19,.04,.15,0x742c21,0,.25);break;
  case "spiral-bark":bark(true);break;
  case "paired-bark":bark(false);break;
  case "salt-crystals":
   base(1.1,.8,soil);
   for(let i=0;i<24;i++)mesh(new T.OctahedronGeometry(.035+(i%4)*.009),0xf2ead9,Math.sin(i*1.84)*.46,.065+(i%3)*.018,Math.cos(i*1.2)*.32,i*.19,.4,.2,.7);
   break;
  case "branch-claw":case "canopy-fork":
   rod([-.41,.025,-.09],[.29,.59,.04],.11,wood);rod([0,.3,0],[-.32,.67,.11],.072,old);
   for(let i=0;i<4;i++)rod([-.06+i*.047,.31,.108],[-.02+i*.047,.49,.11],.012,0xd3b58c);
   break;
  case "broken-rail":rail();break;
  case "split-post":rail(true);break;
  case "landing-marker":base(.8,.7,soil);cylinder(.06,.31,0,.038,.05,.59,old);box(.06,.52,0,.22,.06,.08,0xc6a470);print(-.22,.22,1,.25);break;
  case "rope-fiber":rope();break;
  case "wake-trace":
   // Shoreline aftermath only, not a claimed live animal or dynamic wake.
   base(1.1,.9,0x82795b);
   for(let i=0;i<13;i++)rod([-.46+i*.077,.05,-.12],[-.41+i*.077,.22,.16+Math.sin(i)*.05],.014,0x70804a);
   for(let i=0;i<3;i++)box(0,.055,-.32+i*.063,.72-i*.12,.012,.034,0x514b33);
   break;
  case "damaged-hull":
   for(let i=0;i<5;i++)box(-.5+i*.24,.14,.03,.24,.095,.77,0x72583a,0,0,(i-2)*.13);
   box(.27,.102,.1,.23,.019,.21,dark,.02);for(let i=0;i<5;i++)rod([.16,.15,-.09+i*.04],[.39,.22,.04+i*.04],.012,0xcfb492);
   break;
  case "fence-crossing":hoofBed();for(const x of [-.49,.49])box(x,.31,-.26,.065,.61,.07,old);
   for(const y of [.27,.48])rod([-.49,y,-.26],[.49,y,-.26],.012,steel);break;
  case "feather":
   rod([-.38,.055,0],[.42,.095,0],.018,0xc5b99c);
   for(let i=0;i<15;i++)for(const side of [-1,1])rod([-.29+i*.043,.065,0],[-.39+i*.059,.07,side*Math.sin((i+1)*Math.PI/17)*.23],.009,i%2?0x3c3a35:0xd0c5ac);
   break;
  case "released-collar":
   ring(0,.075,0,.26,.037,0x493b2f,Math.PI/2);box(.25,.095,0,.13,.09,.13,0x55564f);
   rod([-.12,.08,.23],[-.28,.1,.35],.014,0x898784);break;
  case "polished-stump":bark(false);cylinder(0,.32,0,.264,.266,.15,0xb99057);break;
  case "fallen-fruit":
   base(.78,.66,old);
   for(let i=0;i<5;i++)ball(-.3+i*.14,.115,Math.sin(i)*.19,.078,.077,.09,i%2?0x8e7731:0xa6562a);break;
  case "root-crate":
   base(.79,.63,wood);
   for(let i=0;i<3;i++){
    box(-.38+i*.38,.16,-.29,.24,.18,.055,old);box(-.38+i*.38,.16,.29,.24,.18,.055,old);
   }
   for(let i=0;i<5;i++)rod([-.31+i*.13,.11,-.2],[-.23+i*.12,.17,.22],.051,0x846040);
   break;
  case "chewed-root":
   base(.82,.76,soil);
   for(let i=0;i<4;i++)rod([-.34+i*.18,.11,-.29],[-.22+i*.15,.12,.26-(i%2)*.13],.063,0x84613a);
   for(let i=0;i<7;i++)ball(.02+i*.027,.07,.19,.025,.02,.025,0xe9d5ac);break;
  case "wire-fragment":
   rod([-.35,.06,-.08],[0,.32,0],.024,steel);rod([0,.32,0],[.23,.18,.22],.024,steel);rod([.23,.18,.22],[.4,.035,.09],.024,steel);
   rod([-.43,.035,.22],[.47,.24,-.14],.045,old);break;
  case "aspen-carving":{
   // Irregular tapered broken aspen, with pale bark, dark lenticels
   // and its carved trail motif; the actual specimen is not present.
   const rings=11,sides=19,vertices=[],indices=[];
   for(let i=0;i<=rings;i++)for(let j=0;j<sides;j++){
    const a=j*Math.PI*2/sides,t=i/rings;
    const radius=(.29-.10*t)*(1+.09*Math.sin(a*3+t*3)+.035*Math.cos(a*7+i))+(i===0?.09:0);
    vertices.push(Math.cos(a)*radius+.075*t*t,2.15*t-1.075+(i===rings?.09*Math.sin(a*5):0),Math.sin(a)*radius);
    if(i<rings){const k=i*sides+j,n=i*sides+(j+1)%sides;indices.push(k,k+sides,n,n,k+sides,n+sides);}
   }
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
   mesh(geo,0xd4cbb5,0,1.075,0);
   cylinder(.075,2.135,0,.175,.19,.055,0x99846c,0,0,0,17);
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    rod([Math.cos(a)*.16,.21,Math.sin(a)*.16],[Math.cos(a)*.47,.045,Math.sin(a)*.47],.065,0xbbad94);
   }
   rod([-.13,1.54,.02],[-.43,1.81,.05],.095,0xc2b9a4);ball(-.43,1.81,.05,.088,.085,.088,0x96816a);
   for(let i=0;i<26;i++){
    const y=.17+i*.066;
    const x=Math.sin(i*1.77)*.14,z=Math.sqrt(Math.max(.008,(.27-y*.035)**2-x*x))+.012;
    rod([x-.022,y,z],[x+.026,y+.009*Math.sin(i),z],.009,i%3?0x62594d:0x81705e);
   }
   for(const side of [-1,1]){
    rod([.01,.87,.267],[side*.12+.01,1.18,.226],.014,0x514433);
    rod([side*.065+.01,1.03,.255],[side*.16+.01,1.05,.212],.012,0x514433);
    rod([side*.088+.01,1.10,.244],[side*.145+.01,1.23,.219],.012,0x514433);
   }
   break;
  }
  case "field-recorder":{
   // A weathered, placed recorder on a low irregular slate, with notes.
   const stone=mesh(new T.IcosahedronGeometry(1,1),0x827c70,0,.07,0);stone.scale.set(.46,.10,.34);stone.rotation.y=.34;
   box(0,.23,0,.32,.25,.17,0x333a35);
   box(0,.28,.091,.22,.10,.014,0x929c89);
   box(0,.30,.10,.16,.009,.004,0x566556);
   for(const x of [-.085,0,.085])ball(x,.17,.094,.023,.019,.012,0xa7a699);
   rod([-.12,.35,0],[-.19,.66,-.015],.014,0x444b45);
   box(.26,.14,.04,.15,.026,.25,0xbca47a,0,.24,-.09);
   for(let i=0;i<4;i++)box(.26,.155,.01+i*.035,.094,.004,.008,0x77664d,0,.2);break;
  }
  case "horn-fragment":{
   // Curved tapered horn-sign fragment with continuous ridge geometry,
   // sitting among loose talus rather than a perfectly rectangular tray.
   const points=[],vertices=[],indices=[],rings=29,sides=14;
   for(let i=0;i<=rings;i++){
    const t=i/rings,a=.12+t*2.38;
    points.push(new T.Vector3(Math.cos(a)*.32,.11+Math.sin(a)*.33,Math.sin(t*3.1)*.13));
   }
   for(let i=0;i<=rings;i++){
    const t=i/rings,p=points[i],direction=points[Math.min(i+1,rings)].clone().sub(points[Math.max(i-1,0)]).normalize();
    const u=new T.Vector3(0,0,1).cross(direction).normalize(),v=direction.clone().cross(u);
    const radius=(.087*(1-t*.70))*(1+.09*Math.cos(i*1.5));
    for(let j=0;j<sides;j++){
     const a=j*Math.PI*2/sides,q=p.clone().addScaledVector(u,Math.cos(a)*radius).addScaledVector(v,Math.sin(a)*radius*.84);
     vertices.push(q.x,q.y,q.z);
     if(i<rings){const k=i*sides+j,n=i*sides+(j+1)%sides;indices.push(k,n,k+sides,n,n+sides,k+sides);}
    }
   }
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
   mesh(geo,0xa48965,0,0,0);
   for(const [i,r] of [[0,.076],[rings,.023]])ball(points[i].x,points[i].y,points[i].z,r,r,r*.7,0xb6a483);
   for(let i=0;i<7;i++){const rock=mesh(new T.IcosahedronGeometry(1,0),i%2?0x928b7d:0x827d72,Math.cos(i*2.3)*.4,.04,Math.sin(i*2.3)*.25);rock.scale.set(.065+(i%3)*.037,.045,.06);}
   break;
  }
  case "berry-field-book":{
   // Weatherproof field page and an organically branched berry plant.
   cylinder(0,.31,0,.035,.052,.62,old,0,0,.035);
   box(0,.53,0,.35,.27,.055,0x735138,0,0,.06);
   box(0,.55,.033,.29,.21,.01,0xe0cda0,0,0,.06);
   box(0,.65,.046,.10,.039,.015,steel,0,0,.06);
   for(let i=0;i<5;i++)box(-.035,.61-i*.028,.048,.13,.006,.006,0x625b52,0,0,.06);
   ball(.08,.535,.049,.046,.037,.008,0xb0a17f);
   rod([-.35,.015,.02],[-.39,.46,.13],.027,old);
   for(let i=0;i<7;i++){
    const y=.16+i*.037,x=-.38+Math.sin(i*2.1)*.15;
    rod([-.37,y-.04,.08],[x,y,.16],.012,0x7a6851);
    const leaf=ball(x,y,.16,.070,.012,.039,i%2?0x536842:0x637a4d);leaf.rotation.z=Math.sin(i)*.7;
    if(i%2===0)for(const off of [-.019,.01,.036])ball(x+off,y-.025,.19,.019,.022,.02,0x733745);
   }
   break;
  }
  case "lookout-sign":{
   // Broken lookout marker; irregular organic dust patch contains broad paw
   // impressions, not an artificial rectangular exhibit base.
   box(0,.43,-.15,.11,.86,.12,old,0,0,.04);
   box(0,.77,-.15,.45,.18,.09,wood,0,0,-.06);
   for(let i=0;i<3;i++)rod([-.13+i*.09,.77,-.09],[-.071+i*.09,.77+.01*(i%2),-.09],.008,0xd5c099);
   for(let i=0;i<5;i++)rod([-.04,.09+i*.12,-.083],[.01,.17+i*.10,-.08],.009,0x9a7a52);
   const outline=new T.Shape();
   for(let i=0;i<28;i++){const a=i*Math.PI/14,r=.38+.035*Math.sin(i*2.17)+.055*Math.cos(i*.8),x=r*Math.cos(a)*1.16,z=r*Math.sin(a);if(i===0)outline.moveTo(x,z);else outline.lineTo(x,z);}
   outline.closePath();mesh(new T.ShapeGeometry(outline),0x9b805f,0,.025,.03,-Math.PI/2);
   for(const [x,z] of [[-.19,-.12],[.20,.17]]){
    ball(x,.038,z,.095,.011,.074,0x5a4732);
    for(let i=0;i<4;i++)ball(x-.084+i*.055,.037,z+.094+Math.sin(i*Math.PI/3)*.038,.030,.009,.034,0x5a4732);
   }
   break;
  }
  case "canal-crest-record":{
   // Weathered restoration survey stake with a hand-authored crest sketch.
   cylinder(0,.35,0,.042,.055,.7,0x6e6650,0,0,-.04);
   box(0,.61,0,.37,.25,.05,0x6e6049,0,0,.05);
   box(0,.625,.031,.30,.19,.009,0xd9d0a4,0,0,.05);
   box(0,.70,.043,.12,.032,.012,0x68726b,0,0,.05);
   for(let i=0;i<7;i++){
    const x=-.12+i*.036,y=.605+Math.sin((i+1)*Math.PI/8)*.045;
    rod([x,.585,.045],[x+.022,y,.045],.009,i%3?0x6c8047:0xc08b47);
   }
   rod([-.12,.585,.043],[.13,.59,.043],.009,0x66724e);
   break;
  }
  case "uprooted-seedling":{
   organicPatch(1.35,1.05,0x625442);
   for(let i=0;i<9;i++){const a=i*2.11;ball(Math.cos(a)*.48,.045,Math.sin(a)*.36,.10,.034,.08,i%2?0x76634a:0x504438);}
   rod([-.29,.047,.04],[.36,.31,-.09],.035,0x8a6846);
   for(let i=0;i<6;i++){
    const a=i*1.1;
    rod([-.27,.08,.04],[-.30+Math.sin(a)*.23,.045,Math.cos(a)*.19],.012,0x7c573d);
   }
   for(let i=0;i<8;i++){
    const x=-.04+i*.052,y=.18+i*.025,z=-.065+Math.sin(i*1.2)*.12;
    rod([x-.06,y-.03,-.03],[x,y,z],.011,0x5c7041);
    const leaf=ball(x,y,z,.075,.013,.036,i%2?0x63794b:0x78955b);leaf.rotation.z=.25*Math.sin(i);
   }
   break;
  }
  case "fan-field-record":{
   // A restoration worker's pattern sketch, not a fabricated camera photo.
   box(0,.35,0,.08,.70,.08,0x665744,0,0,.04);
   box(0,.58,0,.38,.30,.05,0x8b7456,0,0,-.04);
   box(0,.60,.034,.31,.24,.012,0xd6c89c,0,0,-.04);
   for(let i=0;i<9;i++){const a=-1.0+i*.25;
    const x=Math.sin(a)*.125,y=.535+Math.cos(a)*.16;
    rod([0,.53,.046],[x,y,.046],.011,0x5e4938);
    ball(x,y,.046,.023,.025,.008,0xa28b71);
   }
   box(0,.705,.046,.105,.03,.013,steel);
   rod([.20,.035,.04],[.45,.085,.12],.009,0xb59b72);
   for(let i=0;i<7;i++)rod([.21+i*.03,.045,.048],[.24+i*.028,.04,.11],.004,i%2?0x6d5d49:0x9d886b);
   break;
  }
  case "shed-skin-record":{
   // Dry, torn, translucent folded scale pattern: evidence prop, never a
   // collected biological shed or substitute for a moving python model.
   const vertices=[],indices=[],n=34;
   for(let i=0;i<=n;i++){
    const t=i/n,x=-.52+1.04*t,y=.045+.042*Math.sin(t*Math.PI*2)+.018*Math.sin(i*.7),z=.155*Math.sin(t*Math.PI*2.2);
    const w=.052+.021*Math.sin(t*Math.PI);
    vertices.push(x,y,z-w,x,y+.014*Math.sin(i*.9),z+w);
    if(i<n){let k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
   }
   const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
   const strip=mesh(geo,0xc6bda1,0,0,0,.0,.0,.0,.88);strip.material.side=T.DoubleSide;
   for(let i=1;i<32;i+=2){
    const t=i/n,x=-.52+1.04*t,y=.055+.042*Math.sin(t*Math.PI*2)+.018*Math.sin(i*.7),z=.155*Math.sin(t*Math.PI*2.2);
    rod([x-.016,y,z-.041],[x+.018,y+.006,z],.003,0x9f977e);
    rod([x+.018,y+.006,z],[x-.012,y,z+.041],.003,0x9f977e);
   }
   break;
  }
  case "drainage-remnant":{
   organicPatch(1.4,1.12,0x736b55);
   const pipe=mesh(new T.CylinderGeometry(.23,.23,.55,16,1,true),0x8b8778,0,.24,-.12,Math.PI/2,0,0,.98);
   pipe.material.side=T.DoubleSide;
   ring(0,.24,.16,.23,.037,0x6f6e60);
   ring(0,.24,-.40,.23,.028,0x918a76);
   for(let i=0;i<7;i++){
    const a=i*1.9;ball(Math.cos(a)*.34,.06,Math.sin(a)*.32,.075,.045,.063,0x6f6853);
   }
   let prev;for(let i=0;i<=12;i++){const p=[.10+.09*Math.sin(i*.51),.031,.20+i*.046];if(prev)rod(prev,p,.019,0x514c3c);prev=p;}
   break;
  }
  case "wetland-scar-record":{
   // Protected observation field ledger on a weathered board; marks are
   // authored notation, not an invented photographic capture.
   cylinder(0,.39,0,.04,.058,.78,0x635a48,0,0,-.06);
   box(0,.68,0,.42,.29,.06,0x786c55,0,0,.08);
   box(0,.69,.035,.34,.23,.012,0xc8c3a4,0,0,.08);
   for(let i=0;i<4;i++)box(-.075,.76-i*.030,.045,.095,.006,.009,0x626b55,0,0,.08);
   rod([.01,.63,.047],[.12,.75,.047],.012,0x745d48);
   for(let i=0;i<4;i++)rod([.014+i*.021,.66+i*.021,.048],[.046+i*.021,.64+i*.021,.048],.005,0x8e795d);
   box(0,.80,.048,.13,.028,.013,steel);
   break;
  }
  case "red-bank-print":{
   organicPatch(1.14,.88,0x94543d);
   print(-.20,-.15,.9,.12,0x68412e);print(.19,.20,.87,.06,0x68412e);
   for(let i=0;i<7;i++){const a=i*1.63;ball(Math.cos(a)*.48,.028,Math.sin(a)*.31,.045,.010,.027,i%2?0xb96c45:0x6e4832);}
   break;
  }
  case "brazil-wake-aftermath":{
   // Actual flattened shoreline plants only; a static prop is never
   // evidence that a dynamic protected river interruption took place.
   organicPatch(1.45,.94,0x71644b);
   for(let i=0;i<19;i++){
    const x=-.58+i*.061,z=.1*Math.sin(i*.75);
    rod([x,.032,-.32+z],[x+.12,.095+(i%3)*.025,.26+z],.011,i%2?0x758555:0x9d9867);
    if(i%4===0)ball(x+.12,.09,.24+z,.035,.012,.069,0x8c935c);
   }
   for(let i=0;i<3;i++)rod([-.42,.029,-.26+i*.12],[.27,.034,-.17+i*.12],.012,0x534b39);
   break;
  }
  case "river-patch-record":{
   cylinder(0,.31,0,.035,.052,.62,0x716347,0,0,-.04);
   box(0,.52,0,.32,.24,.05,0x796d53,0,0,.06);
   box(0,.54,.029,.26,.18,.009,0xd0c2a0,0,0,.06);
   ball(.035,.555,.042,.092,.048,.008,0x886f56);
   ball(.054,.565,.049,.034,.022,.006,0xe1d3b5);
   for(let i=0;i<3;i++)box(-.068,.61-i*.035,.044,.073,.007,.007,0x655f4b);
   box(0,.64,.046,.10,.032,.011,steel);
   break;
  }
  case "river-tusk-fragment":{
   organicPatch(.92,.68,0x77604d);
   const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push([-.23+.44*t,.065+.20*Math.sin(t*Math.PI*.73),.03*Math.sin(t*4)]);}
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.042*(1-i/pts.length*.69),i%3?0xd7c4a0:0xbfae8f);
   ball(pts[0][0],pts[0][1],pts[0][2],.042,.035,.031,0xb9a68d);
   ball(pts.at(-1)[0],pts.at(-1)[1],pts.at(-1)[2],.014,.016,.014,0xe7d7b6);
   for(let i=0;i<5;i++)ball(Math.sin(i*1.8)*.37,.031,Math.cos(i*1.8)*.24,.029,.011,.034,0x91806c);
   break;
  }
  case "rosette-field-record":{
   // Hand-authored field sketch on a protected survey stake, not a photo.
   box(0,.36,0,.09,.72,.09,wood,0,0,-.05);
   box(0,.61,0,.39,.29,.058,0x776249,0,0,.03);
   box(0,.62,.034,.32,.23,.011,0xd9c59a,0,0,.03);
   for(let i=0;i<6;i++){
    const x=-.11+(i%3)*.108,y=.57+Math.floor(i/3)*.092;
    ring(x,y,.046,.028,.006,0x5c4836,0,0,.13*(i%4));
    if(i%2===0)ball(x,y,.052,.009,.010,.005,0x594431);
   }
   box(0,.74,.046,.11,.031,.013,steel);
   break;
  }
  case "exposed-river-trace":{
   // Exposed damp-bank trace and broken reeds, never a simulated moving
   // underwater animal or the dynamic protected event itself.
   organicPatch(1.50,.95,0x776953);
   let prior;for(let i=0;i<=20;i++){
    const p=[-.62+i*.062,.031,.10*Math.sin(i*.46)];
    if(prior)rod(prior,p,.043,0x504635);prior=p;
   }
   for(let i=0;i<7;i++){
    const x=-.43+i*.14;
    rod([x,.035,-.29],[x+.11,.22+.04*Math.sin(i),-.09],.016,i%2?0x7c8654:0x8d8c5e);
   }
   break;
  }
  case "river-debris-record":{
   // Weathered paddle fragment and rope deposited on the bank.
   rod([-.52,.058,-.12],[.34,.23,.11],.045,0x6b4b35);
   const blade=ball(.36,.20,.12,.20,.045,.095,0x96734f);blade.rotation.y=-.3;blade.rotation.z=.14;
   for(let i=0;i<9;i++)ring(-.27+i*.036,.08,.19+Math.sin(i*.7)*.021,.034,.012,0xa79777,0,Math.PI/2,i*.5);
   for(let i=0;i<4;i++)rod([-.47,.06+i*.012,-.14],[ -.58,.04+i*.014,-.16],.009,0xb89a72);
   break;
  }
  case "boreal-lantern-record":{
   // Weathered family trail lantern and hand-carved silhouette tag.
   cylinder(0,.09,0,.18,.19,.11,0x616d66);
   cylinder(0,.49,0,.15,.18,.07,0x62685f);
   cylinder(0,.30,0,.13,.15,.32,0xa0b0a1,0,0,0,12);
   for(let i=0;i<6;i++){const a=i*Math.PI/3;rod([Math.cos(a)*.15,.14,Math.sin(a)*.15],[Math.cos(a)*.13,.46,Math.sin(a)*.13],.015,0x505950);}
   ring(0,.58,0,.13,.016,0x6a7066);
   box(.24,.22,.05,.22,.19,.045,0xa28662,0,0,.13);
   for(const side of [-1,1]){
    rod([.24,.18,.08],[.24+side*.07,.28,.08],.008,0x5f5142);
    rod([.24+side*.039,.23,.08],[.24+side*.096,.25,.08],.007,0x5f5142);
   }
   break;
  }
  case "willow-mud-print":{
   organicPatch(1.45,1.15,0x665e4c);
   print(-.27,-.26,1.65,.21,0x41392c);print(.24,.24,1.55,.18,0x463c2f);
   for(let i=0;i<6;i++){
    const x=.44+i*.021;
    rod([x,.03,-.34],[x+.12*Math.sin(i),.32,.08+i*.04],.014,0x726b4e);
    ball(x+.12*Math.sin(i),.31,.08+i*.04,.056,.014,.032,0x657a4d);
   }
   break;
  }
  case "spruce-ear-record":{
   // Physical camera station and authored note; never claim a real camera image.
   cylinder(0,.39,0,.075,.09,.78,0x5b4a3b,0,0,.12);
   box(0,.59,.085,.23,.25,.12,0x465148);
   ball(0,.66,.15,.043,.043,.012,0x2a342e);
   box(0,.54,.15,.15,.06,.009,0x798375);
   box(.20,.47,.03,.22,.18,.037,0x86765d,0,0,-.13);
   box(.20,.48,.054,.18,.14,.007,0xd5c8a8,0,0,-.13);
   for(const side of [-1,1]){
    rod([.20,.45,.064],[.20+side*.058,.54,.064],.011,0x6e624e);
    rod([.20+side*.058,.54,.064],[.20+side*.067,.578,.064],.006,0x423d33);
   }
   break;
  }
  case "cabin-muzzle-record":{
   // Folded, pinned family observation notebook on a weathered cabin panel.
   for(let i=0;i<3;i++)box(-.20+i*.20,.33,0,.18,.65,.07,i%2?0x79634a:0x65523e,0,0,.035*i);
   box(0,.44,.046,.34,.23,.022,0xa69b7d);
   box(0,.44,.061,.28,.18,.008,0xd5cfaf);
   ball(0,.45,.070,.104,.045,.008,0x786f62);
   ball(.043,.445,.078,.061,.032,.005,0xe2d7bc);
   ball(.094,.451,.084,.018,.017,.008,0x4b4841);
   for(let i=0;i<3;i++)box(-.078,.50-i*.024,.069,.058,.006,.006,0x746d60);
   break;
  }
  case "cabin-supply-record":{
   // Torn corner of an actual weathered supply crate, authored inspection tag.
   for(let i=0;i<4;i++){
    box(-.32+i*.21,.18,-.23,.19,.34,.055,i%2?wood:old);
    if(i!==2)box(-.32+i*.21,.18,.23,.19,.34,.055,i%2?wood:old);
   }
   for(const x of [-.43,.43])box(x,.18,0,.06,.34,.49,old);
   box(0,.04,0,.89,.08,.51,0x726047);
   for(let i=0;i<5;i++)rod([.08,.12+i*.025,.25],[.19+i*.018,.31+i*.013,.24],.013,0xb39b73);
   box(-.18,.35,-.01,.22,.15,.015,0xc2b18b,0,.18,-.07);
   for(let i=0;i<4;i++)box(-.23,.365,-.05+i*.025,.10,.006,.008,0x6a6250);
   break;
  }
  case "oak-fork-fragment":{
   organicPatch(.89,.65,0x8d7951);
   rod([-.32,.055,-.05],[.30,.28,.10],.038,0xc7b99b);
   rod([-.02,.18,.035],[.07,.43,.13],.024,0xd9c9a9);
   rod([.15,.23,.07],[.32,.46,-.01],.021,0xcbbb9f);
   for(let i=0;i<7;i++){
    const a=i*1.6;const leaf=ball(Math.sin(a)*.35,.03,Math.cos(a)*.24,.075,.007,.039,i%2?0x816849:0x9a8358);leaf.rotation.y=a;
   }
   break;
  }
  case "ranch-spur-record":{
   // Distinct feather and small curved marked fragment in the ranch grass.
   organicPatch(.76,.58,0x9e885d);
   rod([-.32,.047,-.1],[.31,.095,.11],.012,0xcaaf81);
   for(let i=0;i<12;i++)for(const side of [-1,1])rod([-.27+i*.043,.055,-.07+i*.014],[-.32+i*.054,.062,-.07+i*.014+side*Math.sin((i+1)*Math.PI/14)*.12],.006,i%2?0x5e4b3a:0xa98f65);
   const pts=[[-.11,.045,.15],[-.04,.085,.18],[.04,.13,.20],[.08,.17,.195]];
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.026-i*.004,0xb6a58a);
   break;
  }
  case "ranch-fence-scrape":{
   // Aged ranch fence section, actual scrape on worn wood. No live animal.
   for(const x of [-.60,.59])box(x,.56,-.03,.13,1.12,.14,0x786149,0,0,x>0?.035:-.04);
   for(const y of [.37,.77]){rod([-.60,y,-.12],[.59,y-.07,-.07],.014,0x77796e);
    for(let i=0;i<7;i++){const x=-.49+i*.16;rod([x,y-.03,-.12],[x+.038,y+.025,-.10],.006,0x77796e);}}
   for(let i=0;i<4;i++)rod([.535,.42+i*.07,.047],[.59,.49+i*.07,.05],.010,0xc3a378);
   break;
  }
  case "ranch-camera-record":{
   // Trail station, with a separately marked survey tag instead of fake image.
   box(0,.45,0,.115,.90,.10,0x6b5841,0,0,-.04);
   box(0,.76,.072,.25,.26,.14,0x646b55,0,0,.035);
   ball(0,.81,.151,.048,.045,.016,0x2e342d);
   box(0,.71,.151,.16,.053,.009,0x929988);
   box(.18,.56,.04,.22,.17,.032,0xb49865,0,0,.12);
   ball(.19,.565,.061,.078,.034,.009,0x8e8069);
   ball(.22,.56,.070,.048,.024,.006,0xd0c7ad);
   break;
  }
  case "overturned-sorghum":{
   organicPatch(1.45,1.1,0x68533d);
   for(let i=0;i<9;i++){const a=i*1.93;ball(Math.sin(a)*.57,.056,Math.cos(a)*.41,.11,.046,.073,i%2?0x756248:0x524435);}
   print(-.28,-.17,1.1,.08,0x433a2d);print(.26,.20,1.2,.13,0x433a2d);
   for(let i=0;i<6;i++){
    const x=-.53+i*.20,z=-.31+Math.sin(i*1.3)*.17;
    rod([x,.04,z],[x+.20,.14,z+.38],.020,0xaaa05c);
    for(let j=0;j<3;j++){const leaf=ball(x+.11+j*.038,.10+j*.014,z+.16+j*.061,.075,.013,.039,0x7f894d);leaf.rotation.y=.45+j*.4;}
    for(let j=0;j<3;j++)ball(x+.20,.15+j*.017,z+.38,.036,.022,.032,0x98734e);
   }
   break;
  }
  case "tundra-cairn-crown":{
   // Wind-weathered cairn with a carved observation marker, not a live trophy.
   for(let i=0;i<6;i++){const a=i*2.33,rock=mesh(new T.IcosahedronGeometry(1,1),i%2?0x96968c:0x777a75,Math.sin(a)*.15,.055+i*.065,Math.cos(a)*.13);rock.scale.set(.17-i*.014,.075,.13-i*.01);}
   box(.19,.39,.03,.28,.22,.035,0xb6b19b,0,0,-.17);
   for(const side of [-1,1]){
    rod([.19,.33,.054],[.19+side*.105,.46,.054],.008,0x666657);
    for(let i=1;i<=3;i++)rod([.19+side*.029*i,.34+i*.035,.055],[.19+side*(.035*i+.025),.37+i*.037,.055],.006,0x666657);
   }
   break;
  }
  case "pale-talus-curl":{
   // Pale chipped horn-sign fragment against moraine stones.
   const q=[];for(let i=0;i<=18;i++){const a=.12+i*.145;q.push([Math.cos(a)*.30,.09+Math.sin(a)*.26,Math.sin(i*.16)*.06]);}
   for(let i=1;i<q.length;i++)rod(q[i-1],q[i],.071*(1-i/q.length*.6),i%3?0xddd6bd:0xc7bca3);
   ball(q.at(-1)[0],q.at(-1)[1],q.at(-1)[2],.025,.023,.018,0xe3decd);
   for(let i=0;i<8;i++){const a=i*1.81,r=mesh(new T.IcosahedronGeometry(1,0),i%2?0x949b9c:0x747f83,Math.cos(a)*.40,.043,Math.sin(a)*.31);r.scale.set(.065+.021*(i%3),.045,.07);}
   break;
  }
  case "alder-palm-fragment":{
   // Broad palm-shaped environmental antler sign and alder roots, not a saved shed.
   organicPatch(1.10,.79,0x786d56);
   rod([-.37,.058,-.14],[.11,.22,.09],.037,0xbba98a);
   const palm=mesh(new T.SphereGeometry(1,13,8),0xcbbd9e,.23,.25,.10);palm.scale.set(.25,.045,.17);palm.rotation.z=.21;
   for(let i=0;i<6;i++)rod([.10+i*.047,.25,.16],[.04+i*.067,.35+.035*Math.sin(i),.23+.03*Math.sin(i)],.017,0xd6c7ac);
   rod([-.41,.03,.24],[-.18,.15,.35],.029,0x80704e);
   break;
  }
  case "moraine-muzzle-record":{
   // Wind-tied cloth and field sketch, not an invented photograph.
   rod([-.20,.02,-.02],[-.24,.70,.02],.039,0x746b58);rod([.20,.03,.02],[.23,.64,.03],.035,0x7b715f);
   const cloth=mesh(new T.PlaneGeometry(.36,.23,8,4),0xbcbaa4,0,.55,.07);cloth.material.side=T.DoubleSide;
   const pos=cloth.geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,.014*Math.sin(pos.getX(i)*27+pos.getY(i)*12));pos.needsUpdate=true;cloth.geometry.computeVertexNormals();
   ball(-.02,.56,.093,.095,.040,.007,0x746f65);
   ball(.035,.555,.099,.058,.028,.006,0xdcd7c4);
   ball(.092,.557,.104,.017,.013,.008,0x494945);
   break;
  }
  case "salmon-bank-record":{
   // Marked protected observation notebook on a weathered stream stone.
   const rock=mesh(new T.IcosahedronGeometry(1,1),0x828889,0,.12,0);rock.scale.set(.43,.17,.35);
   box(.05,.27,0,.31,.035,.22,0x766448,0,.16,-.10);
   box(.04,.292,.03,.27,.009,.18,0xd4cdb7,0,.16,-.1);
   rod([-.04,.30,-.018],[.13,.306,.10],.009,0x8a6e59);
   for(let i=0;i<4;i++)rod([-.02+i*.035,.309,.025+i*.02],[.01+i*.035,.31,.005+i*.02],.005,0x756a5c);
   for(let i=0;i<6;i++)ball(-.25+i*.018,.047,.20+Math.sin(i)*.026,.025,.009,.019,0xaab1ad);
   break;
  }
  case "outback-plumage":{
   // Emu's lank paired filament clue, not a substituted bird or a record-book sample.
   rod([-.41,.041,-.07],[.34,.075,.18],.013,0xbda98a);
   for(let i=0;i<17;i++)for(const side of [-1,1]){
    const x=-.35+i*.039,z=-.05+i*.014,w=Math.sin((i+1)*Math.PI/19)*.17;
    rod([x,.05,z],[x+.12,.035,z+side*w],.006,i%3?0x766d5a:0xaca18b);
   }
   rod([-.29,.043,.19],[.25,.069,.28],.009,0x8e8773);
   break;
  }
  case "rust-rock-horn":{
   const rock=mesh(new T.IcosahedronGeometry(1,1),0xa26743,-.11,.10,.04);rock.scale.set(.38,.13,.28);
   const pts=[];for(let i=0;i<=17;i++){const t=i/17;pts.push([-.21+.54*t,.13+.26*Math.sin(t*Math.PI*.80),.09+.06*Math.sin(t*5)]);}
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.063*(1-i/pts.length*.69),i%3?0xa49276:0x897963);
   ball(pts.at(-1)[0],pts.at(-1)[1],pts.at(-1)[2],.018,.022,.016,0xc9b59b);
   break;
  }
  case "shade-ear-record":{
   // Dusty ranger's tag tied to a fallen branch; hand-drawn ear observation.
   rod([-.40,.04,-.08],[.32,.35,.10],.053,0x71543c);
   rod([-.05,.17,.02],[-.24,.45,.13],.027,0x94704d);
   box(.07,.27,.14,.26,.19,.027,0xa3916b,0,0,-.16);
   box(.07,.28,.158,.22,.15,.009,0xcdbb90,0,0,-.16);
   rod([.02,.23,.166],[.04,.35,.166],.014,0x7b6251);rod([.04,.35,.166],[.12,.27,.166],.014,0x7b6251);
   rod([.04,.32,.168],[.084,.32,.168],.007,0xa67b5f);
   break;
  }
  case "spinifex-pale-fibers":{
   // Pale guard-hair trace on spinifex, not a live dingo or animal photo.
   for(let i=0;i<16;i++){
    const a=i*2.4;
    rod([0,.035,0],[Math.cos(a)*.34,.19+Math.sin(i)*.09,Math.sin(a)*.34],.011,i%3?0x8b8551:0xa1a069);
   }
   rod([-.28,.045,-.15],[.20,.24,.13],.032,0x8a6948);
   for(let i=0;i<12;i++)rod([-.03+i*.015,.16,.06],[.08+i*.009,.22,.12+Math.sin(i)*.03],.005,i%2?0xe2d6bc:0xc6b798);
   break;
  }
  case "dry-dam-route":{
   // Old water-level post with route tag beside the dry bank.
   cylinder(0,.51,0,.037,.055,1.02,0x80664c,0,0,-.065);
   for(let i=0;i<7;i++)box(.015,.16+i*.105,.06,.12,.013,.02,i%2?0xe3c59e:0x825438,0,0,-.06);
   box(.16,.84,.04,.28,.19,.04,0x79634b,0,0,-.06);
   box(.16,.845,.065,.24,.14,.008,0xb7ac8c,0,0,-.06);
   rod([.07,.81,.075],[.15,.87,.075],.008,0x675b47);rod([.15,.87,.075],[.24,.83,.075],.008,0x675b47);
   for(let i=0;i<5;i++){const a=i*1.94,r=mesh(new T.IcosahedronGeometry(1,0),0xa48b65,Math.sin(a)*.25,.032,Math.cos(a)*.22);r.scale.set(.052,.035,.046);}
   break;
  }
  case "pine-blaze-fork":{
   // Weathered pine blaze and naturally irregular carved twin-fork motif.
   cylinder(0,.69,0,.20,.27,1.38,0x70604c,0,0,0,13);
   for(let i=0;i<11;i++){const a=i*2.1;rod([Math.sin(a)*.23,.09,Math.cos(a)*.23],[Math.sin(a+.1)*.19,1.31,Math.cos(a+.1)*.19],.015,0x544838);}
   box(0,.72,.22,.25,.36,.025,0xb99f78);
   for(const side of [-1,1]){
    rod([0,.60,.24],[side*.095,.83,.23],.012,0x6c5740);
    rod([side*.067,.76,.24],[side*.13,.80,.21],.008,0x6c5740);
    rod([side*.067,.76,.24],[side*.084,.88,.21],.008,0x6c5740);
   }
   break;
  }
  case "meadow-call-record":{
   // Field recorder on a weathered pack, no invented animal audio.
   const pack=ball(0,.15,0,.28,.15,.22,0x70745b);
   box(0,.29,.03,.23,.15,.13,0x4f5246,0,0,.1);
   box(0,.32,.101,.16,.065,.009,0x929b82,0,0,.1);
   rod([-.08,.365,0],[-.14,.57,-.02],.012,0x464d43);
   for(let i=0;i<4;i++)ball(-.07+i*.043,.25,.104,.015,.013,.009,0xabb29c);
   ring(.19,.15,.03,.09,.014,0x77715e);
   break;
  }
  case "shale-horn-tip":{
   const rocks=[];
   for(let i=0;i<6;i++){const a=i*2.2,r=mesh(new T.IcosahedronGeometry(1,0),i%2?0x8b948e:0x6f7975,Math.sin(a)*.32,.045,Math.cos(a)*.25);r.scale.set(.13,.045,.10);rocks.push(r);}
   const pts=[[-.28,.075,.06],[-.15,.14,.04],[.02,.19,.02],[.17,.22,-.015],[.29,.28,-.045]];
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.046-i*.005,i%2?0x6d685b:0x8a816d);
   ball(.29,.28,-.045,.018,.018,.016,0xb0a68c);
   break;
  }
  case "slate-coat-record":{
   // Slate-backed protected observation note; no manufactured photograph.
   const r=mesh(new T.IcosahedronGeometry(1,1),0x777e79,0,.14,0);r.scale.set(.32,.17,.24);
   box(0,.29,.035,.29,.16,.025,0xbeb39b,0,0,-.10);
   ball(-.02,.29,.054,.11,.036,.006,0x8c877b);ball(-.045,.313,.058,.070,.020,.005,0x504e46);
   for(let i=0;i<3;i++)box(.05,.35-i*.025,.056,.057,.005,.005,0x6a665c);
   break;
  }
  case "cabin-claw-board":{
   // Actual weathered timber with marked gouges, no identity assertion.
   for(let i=0;i<3;i++)box(-.18+i*.18,.38,0,.17,.76,.08,i%2?0x92795a:0x766249,0,0,.025*i);
   for(let i=0;i<4;i++){
    const x=-.12+i*.072;
    rod([x,.25,.048],[x+.09,.59,.048],.014,0xc2ac85);
    for(let j=0;j<3;j++)rod([x+.012*j,.28+j*.07,.053],[x+.035+j*.011,.34+j*.065,.064],.004,0xd0b994);
   }
   break;
  }
  case "taiga-fur-record":{
   // Hand-authored dark-coat sketch and loose fibers on a field ledger.
   box(0,.12,0,.40,.10,.28,0x6d5743,0,.22);
   box(0,.18,.03,.33,.018,.22,0xd1c7ad,0,.22);
   ball(-.03,.191,.02,.10,.009,.055,0x40382f);
   for(let i=0;i<13;i++)rod([-.10+i*.014,.19,.04],[i*.012,.20,.10+Math.sin(i)*.012],.004,i%2?0x302a25:0x554a3f);
   break;
  }
  case "spruce-throat-record":{
   cylinder(0,.34,0,.07,.08,.68,0x6f5d46,0,0,.10);
   box(0,.54,0,.33,.24,.048,0x88755a,0,0,-.09);
   box(0,.55,.029,.28,.19,.010,0xd0c5a9,0,0,-.09);
   ball(0,.57,.045,.060,.071,.007,0x8e7660);
   ball(-.012,.535,.054,.026,.040,.007,0xdcd1b5);ball(.012,.535,.054,.024,.040,.007,0xd4c8ad);
   box(0,.65,.045,.09,.028,.013,steel);
   break;
  }
  case "taiga-palm-record":{
   organicPatch(1.20,.85,0x756e61);
   rod([-.42,.065,-.10],[.03,.23,.07],.047,0xb8ac91);
   const palm=ball(.18,.235,.10,.26,.052,.18,0xc9bba0);palm.rotation.z=.30;
   for(let i=0;i<6;i++)rod([.02+i*.052,.23,.17],[.01+i*.068,.31+.057*Math.sin(i*.9),.24+Math.sin(i)*.028],.018,0xd4c9b0);
   rod([.10,.24,.035],[.16,.37,-.05],.023,0xc1b59b);
   break;
  }
  case "taiga-root-tusk":{
   organicPatch(1.25,.88,0x645340);
   for(let i=0;i<7;i++){const a=i*1.9;ball(Math.sin(a)*.50,.045,Math.cos(a)*.32,.105,.037,.079,i%2?0x71614b:0x4e4336);}
   const pts=[[-.20,.065,.10],[-.08,.10,.09],[.05,.14,.07],[.17,.22,.05]];
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.041-i*.006,0xc9b99b);
   print(.30,-.18,1.1,.09,0x4c4033);
   rod([-.48,.05,-.11],[-.10,.12,-.03],.045,0x7a5b42);
   break;
  }
  case "winter-route-post":{
   // Weathered forest survey marker with a pale drift around its base.
   organicPatch(.95,.8,0xb9b9ad);
   box(0,.51,0,.095,1.02,.10,0x77684e,0,0,.04);
   box(0,.83,0,.32,.17,.065,0x9f9073,0,0,-.04);
   for(let i=0;i<4;i++)box(-.11+i*.065,.83,.045,.048,.014,.008,i%2?0x6f6658:0xc7b999);
   for(const [x,z] of [[-.18,-.10],[.22,.15]]){ball(x,.035,z,.11,.011,.10,0x77776b);for(let i=0;i<4;i++)ball(x-.09+i*.057,.034,z+.108,.026,.010,.032,0x77776b);}
   break;
  }
  case "bayou-chewed-roots":{
   organicPatch(1.24,.90,0x695844);
   for(let i=0;i<6;i++){
    const x=-.40+i*.16,z=-.24+Math.sin(i*1.8)*.11;
    rod([x,.055,z],[x+.16,.24,z+.25],.043,0x7e6545);
    ball(x+.16,.24,z+.25,.037,.034,.032,0xc7ab7a);
   }
   for(let i=0;i<8;i++)rod([-.49+i*.12,.031,.20],[-.37+i*.109,.19,.31],.011,0x7c8554);
   break;
  }
  case "jewel-wing-feather":{
   rod([-.35,.045,-.06],[.37,.082,.13],.013,0xbdb19b);
   for(let i=0;i<15;i++)for(const side of [-1,1]){
    const x=-.3+i*.043,z=-.04+i*.01,w=Math.sin((i+1)*Math.PI/17)*.145;
    const c=i<5?0x574c41:i<10?0x3f675c:0x45616b;
    rod([x,.052,z],[x+.064,.059,z+side*w],.009,c);
    if(i>7)rod([x+.032,.058,z+side*w*.6],[x+.069,.06,z+side*w],.005,0x8d9f94);
   }
   break;
  }
  case "bayou-bent-marker":{
   organicPatch(.88,.7,0x73614d);
   box(0,.30,0,.085,.62,.09,0x756148,0,0,.51);
   box(-.14,.51,0,.27,.16,.057,0xb6a37c,0,0,.37);
   for(let i=0;i<5;i++)rod([-.07,.16+i*.06,.048],[.02,.23+i*.055,.05],.010,0xd1b88c);
   for(const [x,z] of [[-.24,.23],[.19,-.17]])print(x,z,1.1,.15,0x4e4032);
   break;
  }
  case "willow-pattern-record":{
   rod([-.17,.03,-.025],[-.23,.68,.06],.043,0x7f7354);
   rod([-.23,.42,.04],[.14,.69,.05],.032,0x8d7d56);
   box(.02,.47,.11,.30,.22,.035,0x9b8e6b,0,0,-.12);
   box(.02,.48,.132,.25,.18,.009,0xd6c9a3,0,0,-.12);
   for(let i=0;i<11;i++)ball(-.075+(i%4)*.062,.438+Math.floor(i/4)*.039,.144,.012,.015,.005,0x79614c);
   for(let i=0;i<8;i++){const leaf=ball(-.22+i*.056,.52+Math.sin(i*.82)*.095,.093,.066,.009,.026,0x718550);leaf.rotation.z=i*.35;}
   break;
  }
  case "bayou-float-record":{
   ring(-.20,.15,.02,.17,.039,0x9c8c6b,Math.PI/2);
   rod([-.20,.15,.02],[.13,.12,.16],.019,0x82785d);
   for(let i=0;i<8;i++)ring(.13+i*.026,.07,.16+Math.sin(i*.64)*.021,.028,.010,0xa2926d,0,Math.PI/2,i*.4);
   box(.12,.20,-.14,.29,.035,.22,0x72614b,0,.17,-.08);
   box(.12,.224,-.14,.24,.009,.17,0xcbbda0,0,.17,-.08);
   rod([.05,.233,-.18],[.18,.234,-.09],.009,0x71604c);
   for(let i=0;i<3;i++)rod([.08+i*.035,.236,-.16+i*.017],[.12+i*.035,.236,-.19+i*.017],.005,0x7b6b57);
   break;
  }
  case "fallow-palm-fragment":{
   organicPatch(.86,.72,0x827258);
   rod([-.39,.055,-.12],[-.05,.18,.01],.032,0xb6a487);
   const palm=ball(.12,.20,.08,.21,.044,.14,0xc7b596);palm.rotation.z=.31;
   for(let i=0;i<5;i++)rod([.02+i*.053,.20+.011*i,.15],[-.02+i*.072,.27+.041*Math.sin(i),.23+.03*Math.cos(i)],.013,0xd7c7aa);
   for(let i=0;i<4;i++)ball(Math.cos(i*1.7)*.30,.035,Math.sin(i*1.7)*.23,.032,.008,.043,0x6d7e50);
   break;
  }
  case "needle-horn-sign":{
   const r=mesh(new T.IcosahedronGeometry(1,1),0x7c8580,0,.10,0);r.scale.set(.32,.13,.24);
   const pts=[[-.13,.16,-.05],[-.06,.28,-.02],[.02,.42,.02],[.10,.48,.07],[.19,.43,.10]];
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.031-i*.004,i%2?0x605849:0x817360);
   ball(.19,.43,.10,.013,.016,.012,0x9c8d74);
   break;
  }
  case "fern-mantle-record":{
   organicPatch(.9,.7,0x756950);
   for(let i=0;i<7;i++){
    const a=i*1.2;rod([-.28,.027,.11],[-.28+Math.cos(a)*.35,.17, .11+Math.sin(a)*.31],.009,0x6a8754);
    for(let j=1;j<5;j++){const t=j/5;ball(-.28+Math.cos(a)*.35*t,.075+.09*t,.11+Math.sin(a)*.31*t,.045,.008,.027,0x6e8a4e);}
   }
   box(.06,.04,-.12,.32,.024,.22,0xa49272,0,.14);
   ball(.07,.058,-.12,.115,.008,.064,0x51463a);
   for(let i=0;i<9;i++)rod([-.02+i*.021,.061,-.15],[.03+i*.019,.062,-.065],.004,i%2?0x65513e:0x443b32);
   break;
  }
  case "saddle-hook-fragment":{
   for(let i=0;i<5;i++){const a=i*2.1,r=mesh(new T.IcosahedronGeometry(1,0),0x84867c,Math.cos(a)*.28,.05,Math.sin(a)*.24);r.scale.set(.10,.06,.085);}
   const pts=[];for(let i=0;i<=14;i++){const a=.25+i*.17;pts.push([Math.cos(a)*.25,.10+Math.sin(a)*.24,.06*Math.sin(i*.35)]);}
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.050*(1-i/pts.length*.57),i%2?0xa19377:0x877b65);
   ball(pts.at(-1)[0],pts.at(-1)[1],pts.at(-1)[2],.021,.023,.018,0xc5b69b);
   break;
  }
  case "lodge-rack-drawing":{
   for(let i=0;i<4;i++)box(-.22+i*.145,.35,0,.14,.70,.085,i%2?0x8a7155:0x6b5944,0,0,.025*i);
   box(0,.43,.052,.42,.32,.024,0xb2a181);
   box(0,.44,.068,.39,.28,.009,0xd9c9a8);
   for(const side of [-1,1]){
    rod([0,.33,.081],[side*.14,.55,.081],.009,0x71614b);
    for(let i=1;i<4;i++)rod([side*.035*i,.36+i*.055,.081],[side*(.048*i+.028),.40+i*.056,.081],.006,0x71614b);
   }
   rod([-.10,.49,.084],[-.13,.43,.084],.008,0x71614b);
   break;
  }
  case "blue-sheep-stone":{
   const rock=mesh(new T.IcosahedronGeometry(1,1),0x7f878a,0,.095,0);rock.scale.set(.43,.16,.31);
   const pts=[];for(let i=0;i<=19;i++){const a=.08+i*.12;pts.push([Math.cos(a)*.31,.19+Math.sin(a)*.24,.06*Math.sin(i*.2)]);}
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.055*(1-i/pts.length*.62),i%2?0xb3a487:0x958975);
   break;
  }
  case "alpine-throat-record":{
   const stone=mesh(new T.IcosahedronGeometry(1,1),0x777f78,0,.12,0);stone.scale.set(.32,.16,.23);
   box(.025,.27,0,.31,.024,.24,0x85775c,0,.18,-.08);
   box(.025,.286,0,.26,.010,.20,0xd6c8aa,0,.18,-.08);
   ball(0,.295,0,.055,.006,.083,0x8c755c);
   ball(-.009,.303,.025,.028,.007,.035,0xded1b6);
   for(let i=0;i<4;i++)box(.07,.30,-.06+i*.031,.049,.005,.009,0x6e6658);
   break;
  }
  case "alpine-mane-cloth":{
   rod([-.17,.03,-.05],[-.20,.57,.01],.039,0x726d5d);
   rod([.18,.025,.01],[.20,.54,.02],.033,0x8a8271);
   const cloth=mesh(new T.PlaneGeometry(.35,.22,7,5),0xc3bba3,0,.43,.058);
   cloth.material.side=T.DoubleSide;const pos=cloth.geometry.attributes.position;
   for(let i=0;i<pos.count;i++)pos.setZ(i,.018*Math.sin(pos.getX(i)*29+pos.getY(i)*9));pos.needsUpdate=true;cloth.geometry.computeVertexNormals();
   ball(0,.43,.085,.09,.075,.008,0x695844);
   for(let i=0;i<10;i++)rod([-.08+i*.017,.47,.093],[-.045+i*.013,.37,.097],.005,i%2?0x4f4638:0x6b5843);
   break;
  }
  case "yak-horn-sign":{
   organicPatch(1.05,.76,0x77756a);
   const pts=[];for(let i=0;i<=18;i++){const t=i/18;pts.push([-.40+.80*t,.085+.24*Math.sin(t*Math.PI*.91),.065*Math.sin(t*4.1)]);}
   for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],.085*(1-i/pts.length*.71),i%3?0x9a8b73:0x7c7362);
   ball(pts.at(-1)[0],pts.at(-1)[1],pts.at(-1)[2],.024,.026,.021,0xb8aa90);
   for(let i=0;i<6;i++){const a=i*2.22,r=mesh(new T.IcosahedronGeometry(1,0),0x8b8d83,Math.sin(a)*.45,.035,Math.cos(a)*.30);r.scale.set(.065,.035,.052);}
   break;
  }
  case "snowcat-paw-sign":{
   organicPatch(1.18,.93,0xb7bcb7);
   for(const [x,z] of [[-.24,-.17],[.22,.24]]){
    ball(x,.033,z,.115,.009,.095,0x898e89);
    for(let i=0;i<4;i++)ball(x-.095+i*.065,.032,z+.12+Math.sin(i*Math.PI/3)*.036,.035,.010,.038,0x8c908b);
   }
   for(let i=0;i<6;i++)ball(Math.cos(i*2.3)*.52,.027,Math.sin(i*2.3)*.39,.030,.008,.024,0x929790);
   break;
  }
  default:return null;
 }
 return g;
}

function proofMatches(proof,job,reviewedSite){
 const desc=proof&&typeof proof.revision==="string"?requirement(job,proof.revision):null;
 if(!desc||!proof||proof.kind!==desc.kind||proof.id!==desc.id||proof.jobId!==desc.jobId||
    proof.region!==desc.region||proof.site!==desc.site||proof.species!==desc.species||proof.style!==desc.style||
    proof.revision!==desc.revision||
    !finite(proof.distanceM)||proof.distanceM<=0||!finite(proof.witnessFrom)||proof.witnessFrom<0||
    !finite(proof.witnessTo)||proof.witnessTo-proof.witnessFrom<.65)return false;
 const view=reviewedSite(desc.region,desc.site,proof.viewRevision,proof.placementRevision,proof.revision);
 const placement=cluePosition(view,desc);
 return !!placement&&proof.viewRevision===view.revision&&Object.entries(placement).every(([key,value])=>proof[key]===value)&&
  (!placement.placementRevision?proof.placementRevision===undefined&&proof.poseRevision===undefined:true);
}
// For stored evidence replay, use the exact shipped reviewed-view registry;
// never pass a view built from the saved proof itself.
export function createLegacyClueValidator(reviewedSite){
 if(typeof reviewedSite!=="function")return null;
 return (_state,job,proof)=>proofMatches(proof,job,reviewedSite);
}
// Live use is stricter: only a witness issued by the rendered ray observer
// may enter a field session, once. Cloning/pasting a descriptor fails.
export function consumeLegacyClueWitness(proof,job){
 const witness=witnesses.get(proof),desc=requirement(job);
 if(!witness||!desc||witness!==desc)return false;
 witnesses.delete(proof);return true;
}

// Spawn under a reviewed physical site, not from an editable objective or
// save request. The scene owns the mesh; no unseen clue can produce a witness.
export function legacyClueField({job,view,scene,terrain,readView}={}){
 const desc=requirement(job),placement=desc?cluePosition(view,desc):null;
 if(!desc||!placement||!scene?.isScene||typeof readView!=="function"||
    typeof terrain?.height!=="function"||typeof terrain.water!=="function"||typeof terrain.blocked!=="function"||
    terrain.water(placement.x,placement.z))return null;
 const height=terrain.height(placement.x,placement.z),boundViewRevision=view.revision;if(!finite(height))return null;
 const root=buildClue(desc.style,desc.region);if(!root||!root.children.length)return null;
 root.position.set(placement.x,height+.015,placement.z);scene.add(root);root.updateMatrixWorld(true);
 const ray=new T.Raycaster(),screen=new T.Vector2();
 let since,last,closed=false,witnessed=false;
 function reset(){since=last=undefined;}
 function dispose(){
  closed=true;root.removeFromParent();const materials=new Set();
  root.traverse(o=>{o.geometry?.dispose();if(o.material)materials.add(o.material);});
  for(const m of materials)m.dispose();reset();
 }
 return Object.freeze({
  reset,
  scan(camera,now,{glass=false}={}){
   const current=readView(),currentPlacement=cluePosition(current,desc);
   if(closed||witnessed||!currentPlacement||current.revision!==boundViewRevision||JSON.stringify(currentPlacement)!==JSON.stringify(placement)||
      !glass||!camera?.isCamera||!finite(now)||now<0||root.parent!==scene||!root.visible||
      root.position.x!==placement.x||root.position.z!==placement.z||Math.abs(root.position.y-height-.015)>.01){reset();return null;}
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   ray.setFromCamera(screen,camera);
   const hit=ray.intersectObject(root,true).find(h=>h.object.isMesh&&h.object.visible&&h.distance>0);
   if(!hit||terrain.blocked(ray,Math.max(0,hit.distance-.01))){reset();return null;}
   if(since===undefined||now<last||now-last>.45)since=now;
   last=now;if(now-since<.65)return null;
   const proof=Object.freeze({...desc,...placement,viewRevision:boundViewRevision,distanceM:hit.distance,witnessFrom:since,witnessTo:now});
   witnesses.set(proof,desc);witnessed=true;return proof;
  },
  dispose
 });
}

// Adapter for the existing shared expansion evidence recorder. Runtime must
// provide the shipped reviewed-view registry and retain the returned proof
// alongside its evidence event for strict archive replay. A detached receipt
// cannot be issued by this module; only the live mesh witness can be consumed.
export function recordExpansionClueWitness({session,proof,job,reviewedSite,recordEvidence}={}){
 const d=requirement(job);
 if(!d||d.region<8||typeof reviewedSite!=="function"||typeof recordEvidence!=="function"||
   !job.objective.requirements.some(r=>r.kind==="evidence"&&r.where.species===d.species&&r.where.evidenceId===d.id)||
   !proofMatches(proof,job,reviewedSite)||!consumeLegacyClueWitness(proof,job))return null;
 if(recordEvidence(session,proof,{region:d.region,site:d.site})!==true)return null;
 return Object.freeze({...proof});
}

// Existing Colorado callers retain the same narrow compatibility export.
export function recordColoradoClueWitness(args={}){return args.job?.region===8?recordExpansionClueWitness(args):null;}
