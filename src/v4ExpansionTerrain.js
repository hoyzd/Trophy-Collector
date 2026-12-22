import {regionId} from "./v4RegionSlots.js";
import {expansionView} from "./v4FieldScale.js";
// Expansion field terrain, separate from legacy numeric indices and save state.
// This module does not register or unlock maps. Distances are local game metres.
const data=[
  {
    "id": "colorado",
    "sites": [
      [
        "Aspen draw",
        "valley",
        0.65,
        1.4,
        0,
        1
      ],
      [
        "Talus bowl",
        "ridge",
        1.25,
        0.3,
        0,
        0.85
      ],
      [
        "Alpine meadow",
        "rolling",
        0.65,
        0.35,
        0,
        1.15
      ],
      [
        "Timber edge",
        "forest",
        0.55,
        1.65,
        0,
        0.75
      ],
      [
        "Canyon shelf",
        "ridge",
        1.15,
        0.3,
        0,
        1
      ],
      [
        "Snow pass",
        "ridge",
        1.35,
        0.15,
        0,
        0.9
      ]
    ],
    "profile": [
      "#8c825f",
      11192280,
      5009801,
      4348978,
      10723685,
      7829365,
      18,
      0.014,
      66,
      48,
      1.1,
      0,
      "ridge"
    ]
  },
  {
    "id": "florida",
    "sites": [
      [
        "Canal wall",
        "wetland",
        0.5,
        0.35,
        1,
        1
      ],
      [
        "Cypress dome",
        "wetland",
        0.8,
        1.65,
        1,
        0.75
      ],
      [
        "Sawgrass edge",
        "wetland",
        0.5,
        0.2,
        1,
        1.2
      ],
      [
        "Hammock",
        "forest",
        1.3,
        1.5,
        0,
        0.75
      ],
      [
        "Mangrove creek",
        "wetland",
        0.5,
        1.2,
        1,
        0.8
      ],
      [
        "Drainage pond",
        "wetland",
        0.6,
        0.4,
        1,
        1
      ]
    ],
    "profile": [
      "#777d4c",
      11851467,
      5475987,
      3561006,
      7966015,
      6777681,
      1.6,
      0.023,
      52,
      44,
      1.3,
      1,
      "wetland"
    ]
  },
  {
    "id": "brazil",
    "sites": [
      [
        "Forest trail",
        "forest",
        1,
        1.5,
        0,
        0.8
      ],
      [
        "Flooded grove",
        "wetland",
        0.5,
        1.35,
        1,
        0.85
      ],
      [
        "Sandbar",
        "valley",
        0.3,
        0.25,
        1,
        1.2
      ],
      [
        "Ox-bow lake",
        "wetland",
        0.6,
        1,
        1,
        1
      ],
      [
        "Palm clearing",
        "rolling",
        0.8,
        0.65,
        0,
        1
      ],
      [
        "River bluff",
        "ridge",
        1.6,
        1.3,
        0,
        0.85
      ]
    ],
    "profile": [
      "#655d43",
      11716533,
      4815987,
      2444842,
      5731383,
      5986888,
      4,
      0.031,
      44,
      36,
      1.55,
      1,
      "forest"
    ]
  },
  {
    "id": "canada",
    "sites": [
      [
        "Boreal lake",
        "valley",
        0.6,
        0.6,
        1,
        1.1
      ],
      [
        "Spruce cut",
        "forest",
        0.7,
        1.5,
        0,
        0.8
      ],
      [
        "Muskeg",
        "wetland",
        0.4,
        0.4,
        1,
        0.9
      ],
      [
        "Gravel bar",
        "valley",
        0.6,
        0.3,
        1,
        1.1
      ],
      [
        "Alpine shelf",
        "ridge",
        1.7,
        0.4,
        0,
        1
      ],
      [
        "Old cabin",
        "rolling",
        0.6,
        1.25,
        0,
        0.8
      ]
    ],
    "profile": [
      "#77705b",
      11913943,
      5668504,
      3362614,
      9015385,
      7829355,
      7,
      0.018,
      63,
      48,
      1.25,
      1,
      "rolling"
    ]
  },
  {
    "id": "texas",
    "sites": [
      [
        "Mesquite flat",
        "rolling",
        0.7,
        0.85,
        0,
        1
      ],
      [
        "Sorghum field",
        "valley",
        0.4,
        0.1,
        0,
        1.15
      ],
      [
        "Ranch pond",
        "valley",
        0.6,
        0.5,
        1,
        1
      ],
      [
        "Oak mott",
        "forest",
        0.7,
        1.6,
        0,
        0.7
      ],
      [
        "Dry creek",
        "valley",
        1.1,
        0.6,
        0,
        1
      ],
      [
        "Blind ridge",
        "ridge",
        1.4,
        0.5,
        0,
        1.15
      ]
    ],
    "profile": [
      "#b08e56",
      15782309,
      7051968,
      6910267,
      12559455,
      9335638,
      2.8,
      0.012,
      76,
      55,
      0.75,
      0,
      "rolling"
    ]
  },
  {
    "id": "alaska",
    "sites": [
      [
        "Salmon stream",
        "valley",
        0.65,
        0.6,
        1,
        1
      ],
      [
        "Alder slope",
        "ridge",
        1.2,
        1,
        0,
        0.85
      ],
      [
        "Tundra bench",
        "rolling",
        0.7,
        0.1,
        0,
        1.15
      ],
      [
        "Glacier moraine",
        "ridge",
        1.5,
        0.05,
        0,
        1
      ],
      [
        "Spruce edge",
        "forest",
        0.6,
        1.65,
        0,
        0.8
      ],
      [
        "Coastal bluff",
        "ridge",
        1.3,
        0.2,
        1,
        1
      ]
    ],
    "profile": [
      "#a0a49d",
      13098213,
      6588065,
      4282947,
      9475710,
      8752786,
      14,
      0.016,
      75,
      50,
      0.8,
      1,
      "ridge"
    ]
  },
  {
    "id": "australian-outback",
    "sites": [
      [
        "Red dunes",
        "dune",
        1.2,
        0.1,
        0,
        1.1
      ],
      [
        "Station dam",
        "valley",
        0.5,
        0.5,
        1,
        1
      ],
      [
        "Mulga scrub",
        "rolling",
        0.65,
        1.5,
        0,
        0.85
      ],
      [
        "Rocky escarpment",
        "ridge",
        1.8,
        0.2,
        0,
        0.9
      ],
      [
        "Spinifex flats",
        "dune",
        0.6,
        0.15,
        0,
        1.15
      ],
      [
        "Dry creek",
        "valley",
        0.8,
        0.6,
        0,
        1
      ]
    ],
    "profile": [
      "#c37c48",
      15844250,
      7314356,
      7634503,
      12230484,
      10381383,
      5.5,
      0.009,
      83,
      58,
      0.45,
      0,
      "dune"
    ]
  },
  {
    "id": "montana",
    "sites": [
      [
        "Lodgepole forest",
        "forest",
        0.8,
        1.6,
        0,
        0.75
      ],
      [
        "Elk meadow",
        "valley",
        0.45,
        0.3,
        0,
        1.1
      ],
      [
        "Rocky saddle",
        "ridge",
        1.5,
        0.4,
        0,
        1
      ],
      [
        "Creek bend",
        "valley",
        0.6,
        1,
        1,
        0.95
      ],
      [
        "High ledge",
        "ridge",
        1.45,
        0.2,
        0,
        0.9
      ],
      [
        "Old ranch",
        "rolling",
        0.5,
        0.6,
        0,
        1.1
      ]
    ],
    "profile": [
      "#897956",
      11979734,
      6524325,
      3494971,
      10132309,
      7761240,
      12,
      0.015,
      72,
      49,
      1.3,
      0,
      "ridge"
    ]
  },
  {
    "id": "siberia",
    "sites": [
      [
        "Pine corridor",
        "forest",
        0.8,
        1.65,
        0,
        0.75
      ],
      [
        "Birch marsh",
        "wetland",
        0.35,
        0.9,
        1,
        0.85
      ],
      [
        "Frozen river",
        "valley",
        0.5,
        0.3,
        1,
        1.15
      ],
      [
        "Berry slope",
        "rolling",
        0.9,
        1.2,
        0,
        0.9
      ],
      [
        "Logging cut",
        "rolling",
        0.5,
        0.4,
        0,
        1.15
      ],
      [
        "Snow ridge",
        "ridge",
        1.8,
        0.6,
        0,
        1
      ]
    ],
    "profile": [
      "#9a9a91",
      13162206,
      7836584,
      3953474,
      8752498,
      7634304,
      4.8,
      0.024,
      55,
      46,
      1.45,
      1,
      "rolling"
    ]
  },
  {
    "id": "louisiana",
    "sites": [
      [
        "Cypress channel",
        "wetland",
        0.5,
        1.5,
        1,
        0.8
      ],
      [
        "Marsh blind",
        "wetland",
        0.4,
        0.3,
        1,
        1
      ],
      [
        "Levee",
        "ridge",
        1.7,
        0.15,
        1,
        1.1
      ],
      [
        "Floating grass",
        "wetland",
        0.25,
        0.1,
        1,
        1
      ],
      [
        "Willow island",
        "wetland",
        0.6,
        1.3,
        1,
        0.8
      ],
      [
        "Rice edge",
        "valley",
        0.3,
        0.2,
        0,
        1.15
      ]
    ],
    "profile": [
      "#77744b",
      12176822,
      6327953,
      4678971,
      8557901,
      7828568,
      1.1,
      0.024,
      49,
      40,
      1.15,
      1,
      "wetland"
    ]
  },
  {
    "id": "new-zealand",
    "sites": [
      [
        "Tussock basin",
        "valley",
        0.7,
        0.15,
        0,
        1.15
      ],
      [
        "Beech gully",
        "forest",
        0.75,
        1.6,
        0,
        0.75
      ],
      [
        "Alpine tarn",
        "ridge",
        1.25,
        0.1,
        1,
        1
      ],
      [
        "Scree slope",
        "ridge",
        1.45,
        0.05,
        0,
        0.9
      ],
      [
        "River terrace",
        "valley",
        0.55,
        0.4,
        1,
        1.1
      ],
      [
        "Fern saddle",
        "rolling",
        1,
        0.65,
        0,
        0.9
      ]
    ],
    "profile": [
      "#9c8e66",
      11717593,
      6983844,
      4745538,
      11969389,
      9142903,
      16,
      0.013,
      74,
      50,
      0.65,
      1,
      "ridge"
    ]
  },
  {
    "id": "himalayas",
    "sites": [
      [
        "Juniper slope",
        "ridge",
        1,
        0.55,
        0,
        0.9
      ],
      [
        "Glacial moraine",
        "ridge",
        1.35,
        0.05,
        0,
        1.1
      ],
      [
        "Rock ledge",
        "ridge",
        1.4,
        0.05,
        0,
        0.85
      ],
      [
        "Alpine grass",
        "rolling",
        0.75,
        0.05,
        0,
        1.15
      ],
      [
        "River notch",
        "valley",
        0.65,
        0.15,
        1,
        0.9
      ],
      [
        "High saddle",
        "ridge",
        1.5,
        0.05,
        0,
        1
      ]
    ],
    "profile": [
      "#a19b8e",
      13294054,
      7441833,
      6582348,
      10328442,
      9144707,
      22,
      0.012,
      79,
      54,
      0.25,
      0,
      "ridge"
    ]
  }
];
const byId=new Map(data.map(d=>[d.id,d]));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Distinct regional vegetation architecture, not simply different colors.
// These keys select instanced tree silhouettes and undergrowth dimensions in world().
const vegetation=Object.freeze({
 colorado:["conifer",9,.85],florida:["cypress",11,1.4],
 brazil:["tropical",15,1.7],canada:["conifer",11,1.15],
 texas:["scrub",5,1.05],alaska:["conifer",7,.8],
 "australian-outback":["eucalypt",7,.72],montana:["conifer",10,.9],
 siberia:["conifer",10,1.15],louisiana:["cypress",12,1.45],
 "new-zealand":["beech",8,1.05],himalayas:["alpine",4,.35]
});
const waterProfiles=Object.freeze({
 florida:[16,10],brazil:[22,13],canada:[16,10],texas:[11,7],
 alaska:[18,6],"australian-outback":[10,7],montana:[13,5],
 siberia:[20,7],louisiana:[24,11],"new-zealand":[14,7],himalayas:[14,5]
});
// Physically distinct water features share one continuous metric with
// the visible shoreline, cover placement, movement and terrain height.
const channels=Object.freeze({
 florida:{0:[6,30,0],4:[6,24,8]},brazil:{2:[9,32,9],3:[10,27,9]},
 canada:{3:[8,30,7]},alaska:{0:[6,32,10]},montana:{3:[6,27,9]},
 siberia:{2:[11,32,5]},louisiana:{0:[8,32,11],2:[7,28,2]},
 "new-zealand":{4:[7,30,7]},himalayas:{4:[6,28,6]}
});
const marshes=Object.freeze({florida:[1,2],brazil:[1],canada:[2],siberia:[1],louisiana:[1,3,4,5]});
function waterMetric(w,x,z){
 const v=(z-w.z)/w.rz;
 const u=(x-w.x-(w.kind==="channel"?w.bend*Math.sin(Math.PI*v):0))/w.rx;
 const phi=Math.atan2(v,u),r=w.kind==="marsh"?1+.13*Math.sin(3*phi+w.phase)+.08*Math.cos(5*phi-w.phase):1;
 return (u*u+v*v)/(r*r);
}
export function expansionWaterBoundary(p,segments=96){
 const w=p?.water;
 if(!w||!Number.isInteger(segments)||segments<16||segments>512)return [];
 return Array.from({length:segments},(_,i)=>{
  const a=i*Math.PI*2/segments,r=w.kind==="marsh"?1+.13*Math.sin(3*a+w.phase)+.08*Math.cos(5*a-w.phase):1;
  const v=Math.sin(a)*r,u=Math.cos(a)*r;
  return [w.x+w.rx*u+(w.kind==="channel"?w.bend*Math.sin(Math.PI*v):0),w.z+w.rz*v];
 });
}
export const expansionRegionIds=Object.freeze(data.map(d=>d.id));
export function expansionSite(id,site){
 const d=byId.get(id);
 if(!d||!Number.isSafeInteger(site)||site<0||site>=d.sites.length)return null;
 const [name,shape,reliefFactor,treeFactor,water,rangeFactor]=d.sites[site];
 const [ground,sky,horizon,foliage,grass,rock,relief,fog,far,half,treeDensity]=d.profile;
 const key=id+"/"+site;
 let seed=2166136261;
 for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const phase=seed/4294967296*Math.PI*2;
 const view=expansionView(id,shape,rangeFactor,treeFactor);
 const [defaultTree,baseHeight,brushDensity]=vegetation[id];
 const treeKind=id==="florida"?(site===1?"cypress":site===4?"mangrove":site===0||site===3?"palm":"scrub"):
  id==="brazil"&&(site===2||site===4)?"palm":defaultTree;
 const treeHeight=treeKind==="mangrove"?baseHeight*.55:treeKind==="scrub"?baseHeight*.65:baseHeight;
 const dimensions=waterProfiles[id]??[12,7];
 const channel=channels[id]?.[site],marsh=marshes[id]?.includes(site),waterZ=-Math.round(27+view.far*.055+site*1.3);
 const atlasBasin=id==="colorado"&&site===0;
 // First atlas benchmark: an asymmetric alpine tarn occupies the right-hand
 // valley floor. Keep the central dry approach and existing viewpoint identity.
 const pool=atlasBasin?{x:16,z:-29,rx:10,rz:13,kind:"lake",bend:0,phase}:water?{x:Math.round(Math.sin(phase)*Math.min(14,view.half*.25)),
  z:waterZ,rx:channel?channel[0]:dimensions[0]*(shape==="wetland"?1:.75),
  rz:channel?Math.min(channel[1],-waterZ-14):dimensions[1],kind:channel?"channel":marsh?"marsh":"lake",
  bend:channel?.[2]??0,phase}:null;
 const count=Math.round(72*treeDensity*treeFactor);
 // Actual cover islands at multiple depths; most distant entries remain behind structure.
 const groves=[0,1,2].flatMap(band=>[-1,1].map((side,i)=>({
  x:side*view.half*(.58+.16*Math.sin(phase+band+i)),
  z:-view.far*(.22+.32*band),r:Math.max(3,Math.min(9,treeHeight*.58+treeFactor))
 }))).filter(g=>!pool||waterMetric(pool,g.x,g.z)>2.25);
 const foreground=count>=12?[-1,1].map((side,i)=>({
  x:side*(12+i*5+Math.sin(phase)*2),z:-Math.min(38,view.far*.24),r:Math.max(3,treeHeight*.35)
 })).filter(g=>!pool||waterMetric(pool,g.x,g.z)>2.1025):[];
 const atlasGroves=atlasBasin?[{x:-12,z:-19,r:3.2},{x:-24,z:-34,r:6.3},{x:-36,z:-59,r:8},{x:37,z:-46,r:5.5},{x:-46,z:-95,r:9}]:[];
 return {id,site,key,name,shape,ground:atlasBasin?"#69764e":ground,sky,horizon,foliage,grass,rock,phase,
  ...view,near:12,relief:relief*reliefFactor,treeFactor,treeKind,treeHeight,brushDensity,
  treeCount:count,water:pool,groves:count>=12?[...foreground,...groves,...atlasGroves]:[]};
}
export function expansionWater(p,x,z){
 const w=p.water;
 return !!w&&waterMetric(w,x,z)<=1;
}
export function expansionHeight(p,x,z){
 const d=-z,q=p.phase;
 // Keep the observer lane level, then build local rolling structure and
 // taller distant terrain gradually. Mountain heights close to the eye
 // used to consume the entire view; lateral ridges now frame a real pass.
 const reveal=clamp((d-7)/45,0,1),deep=clamp((d/p.far-.14)/.75,0,1);
 const rise=deep*deep*(3-2*deep),wave=.5+.24*Math.sin(x*.083+d*.092+q)+.22*Math.cos(d*.12-x*.067-q);
 const amp=p.relief*(.18+.82*rise),side=clamp((Math.abs(x)-5)/(p.half*.55),0,1);
 let y=amp*reveal*wave;
 if(p.shape==="ridge")y+=p.relief*.5*reveal*(.25+.75*rise)*side*Math.pow(Math.sin(x*.045+d*.042+q),2);
 if(p.shape==="valley")y*=.40+.60*clamp(Math.abs(x)/p.half,0,1);
 if(p.shape==="dune")y=amp*reveal*(.5+.45*Math.sin(x*.075+d*.065+q));
 if(p.shape==="wetland")y*=.45;
 if(p.shape==="forest")y*=.8;
 if(p.id==="colorado"&&p.site===0){
  // A real enclosing valley, not a background picture: relief grows on
  // either side of an open, winding valley floor. The near observer remains
  // level; the same elevation function drives meshes, movement and visibility.
  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  const center=-5*Math.sin(d*.023+q);
  const width=12+14*smooth((d-20)/115);
  const offset=x-center;
  const flank=smooth((Math.abs(offset)-width)/(offset<0?30:40));
  const approach=smooth((d-7)/43);
  const shoulder=.74+.16*Math.cos(d*.029+q+(offset<0?0:1.3))
    +.10*Math.sin(d*.071+offset*.055+q);
  const midBasin=.8+.2*smooth((d-50)/140);
  const sideRelief=p.relief*1.05*flank*approach*shoulder*midBasin;
  const valleyFloor=p.relief*.09*approach*(.65+.35*Math.sin(d*.054+q));
  y=Math.min(p.relief*1.55,y*.66+sideRelief+valleyFloor);
  // Open the near shore toward the real observer: taper the ground down
  // along the sight corridor, without flattening the enclosing hills.
  const targetX=p.water.x*clamp(d/-p.water.z,0,1);
  const across=Math.abs(x-targetX);
  const approachCut=(1-smooth((across-6)/9))*(1-smooth((d-33)/18))*smooth((d-5)/7);
  y*=1-.92*approachCut;
 }
 if(p.water){const r=waterMetric(p.water,x,z);
  y*=clamp((r-1)/.55,0,1);}
 return Math.max(0,y);
}

// Only called after a higher-level campaign/field gate has approved entry.
export function expansionSiteForSlot(slot,site){return expansionSite(regionId(slot),site);}
