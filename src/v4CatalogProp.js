import * as T from "../vendor/three.module.min.js";
import {workshopPalette} from "./v4WeaponArt.js";

// Original decorative 3-D game props. All coordinates are arbitrary scene-art
// units; these closed silhouettes do not represent functional mechanisms.
const designs=Object.freeze({
 heritage:{wood:0x76513a,metal:0x4a5154,accent:0xb99b62,outline:[[-.72,.025],[-.44,.05],[-.22,-.01],[.08,.01],[.4,.015],[.41,-.065],[-.14,-.08],[-.34,-.13],[-.61,-.21],[-.72,-.22]],overlay:[[-.22,.055],[.69,.055],[.69,.015],[-.22,.015]],motion:"sweep",long:true},
 compact:{wood:0x3d4b49,metal:0x555d61,accent:0x9bafaa,outline:[[-.28,.015],[.07,.025],[.08,-.065],[-.1,-.08],[-.19,-.31],[-.31,-.27],[-.26,-.09]],overlay:[[-.28,.085],[.32,.085],[.32,-.02],[-.28,-.02]],motion:"glide",long:false},
 wheel:{wood:0x815840,metal:0x70787a,accent:0xb8a080,outline:[[-.25,.025],[.09,.03],[.12,-.09],[-.13,-.09],[-.22,-.29],[-.36,-.26],[-.32,-.13]],overlay:[[-.11,.085],[.42,.075],[.42,.015],[.08,.015],[.07,-.07],[-.11,-.07]],motion:"turn",long:false},
 air:{wood:0x55675b,metal:0x4e595e,accent:0x8f9c8a,outline:[[-.68,.04],[-.42,.035],[-.21,-.015],[.27,.015],[.42,-.06],[-.12,-.09],[-.22,-.22],[-.35,-.18],[-.39,-.10],[-.68,-.19]],overlay:[[-.21,.095],[.62,.095],[.62,.025],[-.21,.025]],motion:"glide",long:true},
 straight:{wood:0x73594c,metal:0x586167,accent:0x9caaa8,outline:[[-.68,.065],[-.39,.05],[-.2,-.01],[.44,.025],[.46,-.06],[-.1,-.11],[-.26,-.21],[-.39,-.14],[-.68,-.19]],overlay:[[-.2,.09],[.65,.09],[.65,.03],[-.20,.03]],motion:"glide",long:true},
 block:{wood:0x83563b,metal:0x6e7774,accent:0xb6a37f,outline:[[-.65,.02],[-.39,.035],[-.23,-.02],[.3,.005],[.35,-.065],[-.17,-.1],[-.31,-.16],[-.61,-.21],[-.65,-.19]],overlay:[[-.20,.085],[.64,.085],[.64,.025],[-.20,.025]],motion:"sweep",long:true},
 sport:{wood:0x3a4645,metal:0x49545b,accent:0x82968e,outline:[[-.64,.04],[-.38,.04],[-.29,-.025],[-.08,-.015],[.43,.02],[.44,-.09],[.06,-.085],[-.04,-.22],[-.15,-.23],[-.22,-.08],[-.38,-.12],[-.64,-.17]],overlay:[[-.22,.10],[.56,.10],[.56,.04],[-.22,.04]],motion:"glide",long:true},
 reed:{"wood":8873286,"metal":5462619,"accent":8886670,"outline":[[-0.73,0.035],[-0.48,0.045],[-0.29,-0.02],[0.22,0.025],[0.32,-0.035],[0.18,-0.09],[-0.21,-0.08],[-0.43,-0.14],[-0.69,-0.22],[-0.73,-0.19]],"overlay":[[-0.21,0.095],[0.78,0.095],[0.78,0.032],[0.37,0.032],[0.33,-0.025],[-0.21,-0.025]],"motion":"glide","long":true},
 upland:{"wood":9792847,"metal":7831168,"accent":12100211,"outline":[[-0.76,0.055],[-0.47,0.055],[-0.27,0.005],[0.3,0.02],[0.39,-0.025],[0.28,-0.065],[-0.22,-0.065],[-0.4,-0.15],[-0.73,-0.19],[-0.76,-0.16]],"overlay":[[-0.18,0.135],[0.82,0.135],[0.82,0.015],[0.24,0.015],[0.15,-0.035],[-0.18,-0.035]],"motion":"sweep","long":true},
 solo:{"wood":6576459,"metal":6778482,"accent":10659233,"outline":[[-0.34,0.075],[-0.12,0.08],[0.16,0.015],[0.14,-0.06],[-0.08,-0.09],[-0.19,-0.34],[-0.33,-0.29],[-0.28,-0.12],[-0.34,-0.055]],"overlay":[[-0.18,0.11],[0.52,0.11],[0.52,0.025],[0.05,0.025],[-0.05,-0.04],[-0.18,-0.035]],"motion":"sweep","long":false},
 marshguard:{"wood":4742480,"metal":5067349,"accent":9018766,"outline":[[-0.81,0.04],[-0.57,0.06],[-0.31,-0.015],[0.11,0.035],[0.45,-0.015],[0.39,-0.08],[-0.16,-0.1],[-0.37,-0.21],[-0.65,-0.25],[-0.81,-0.2]],"overlay":[[-0.31,0.105],[0.91,0.105],[0.91,0.052],[0.41,0.035],[-0.31,0.025]],"motion":"glide","long":true},
 ridgeair:{"wood":6841415,"metal":5793389,"accent":11182200,"outline":[[-0.62,0.065],[-0.32,0.09],[-0.17,0.02],[0.42,0.04],[0.47,-0.095],[0.02,-0.14],[-0.16,-0.17],[-0.36,-0.1],[-0.62,-0.14]],"overlay":[[-0.18,0.13],[0.73,0.13],[0.73,0.07],[0.35,0.01],[-0.18,0.02]],"motion":"sweep","long":true},
 ridgecompact:{"wood":4347472,"metal":7830653,"accent":10201249,"outline":[[-0.33,0.06],[-0.08,0.055],[0.22,0.015],[0.19,-0.1],[-0.02,-0.12],[-0.11,-0.34],[-0.28,-0.35],[-0.37,-0.16]],"overlay":[[-0.3,0.12],[0.34,0.12],[0.37,0.045],[0.23,0.02],[-0.3,0.02]],"motion":"glide","long":false},
 summit:{"wood":6712424,"metal":4279637,"accent":12760225,"outline":[[-0.73,0.09],[-0.56,0.1],[-0.39,0.045],[-0.22,-0.06],[0.4,0.025],[0.43,-0.075],[0.13,-0.105],[-0.12,-0.08],[-0.31,-0.23],[-0.52,-0.19],[-0.73,-0.22]],"overlay":[[-0.22,0.105],[0.84,0.105],[0.84,0.055],[0.41,0.055],[0.22,0.018],[-0.22,0.018]],"motion":"glide","long":true},
 prairie:{"wood":7693127,"metal":4608599,"accent":10458747,"outline":[[-0.7,0.015],[-0.56,0.035],[-0.41,-0.025],[-0.16,0.025],[0.49,0.035],[0.45,-0.08],[0.15,-0.12],[-0.02,-0.23],[-0.16,-0.22],[-0.27,-0.105],[-0.49,-0.11],[-0.7,-0.14]],"overlay":[[-0.24,0.125],[0.67,0.125],[0.67,0.07],[0.47,0.07],[0.27,0.025],[-0.24,0.025]],"motion":"glide","long":true},
 willowfen:{"wood":9136453,"metal":5462619,"accent":8886670,"outline":[[-0.74095,0.03045],[-0.4742,0.03915],[-0.29435,-0.0094],[0.2233,0.02175],[0.3378,-0.03045],[0.1827,-0.0783],[-0.21315,-0.0616],[-0.42345,-0.1218],[-0.70035,-0.1914],[-0.74095,-0.1653]],"overlay":[[-0.21315,0.08265],[0.8047,0.08265],[0.7917,0.03584],[0.37555,0.02784],[0.34795,-0.02175],[-0.21315,-0.02175]],"motion":"glide","long":true},
 highmoor:{"wood":7690052,"metal":7831168,"accent":12100211,"outline":[[-0.78128,0.049],[-0.45716,0.049],[-0.27756,0.02046],[0.3084,0.01782],[0.42692,-0.02228],[0.28784,-0.05792],[-0.22616,-0.04192],[-0.3852,-0.13365],[-0.75044,-0.16929],[-0.78128,-0.14256]],"overlay":[[-0.18504,0.12029],[0.86896,0.12029],[0.84296,0.02937],[0.24672,0.01337],[0.1802,-0.03119],[-0.18504,-0.03119]],"motion":"sweep","long":true},
 tide:{"wood":5137504,"metal":5067349,"accent":9018766,"outline":[[-0.84321,0.03648],[-0.55437,0.05472],[-0.32271,0.01032],[0.11451,0.03192],[0.50745,-0.01368],[0.40599,-0.07296],[-0.16656,-0.0672],[-0.34617,-0.19152],[-0.67665,-0.228],[-0.84321,-0.1824]],"overlay":[[-0.32271,0.09576],[0.98631,0.09576],[0.94731,0.07142],[0.42681,0.03192],[-0.28371,0.0228]],"motion":"glide","long":true},
 horizon:{"wood":6773069,"metal":5594465,"accent":10203050,"outline":[[-0.29512,0.014],[0.12578,0.02333],[0.08432,-0.02865],[-0.1054,-0.07464],[-0.14826,-0.28923],[-0.32674,-0.25191],[-0.27404,-0.05197]],"overlay":[[-0.29512,0.07931],[0.38928,0.07931],[0.33728,0.01334],[-0.29512,-0.01866]],"motion":"glide","long":false},
 canyon:{"wood":7951421,"metal":7370874,"accent":12099712,"outline":[[-0.26675,0.02385],[0.10903,0.02862],[0.12804,-0.04586],[-0.13871,-0.08586],[-0.22174,-0.27666],[-0.38412,-0.24804],[-0.34144,-0.08402]],"overlay":[[-0.11737,0.08109],[0.46114,0.07155],[0.44814,0.05431],[0.08536,0.01431],[0.08769,-0.06678],[-0.11737,-0.06678]],"motion":"turn","long":false},
 pathfinder:{"wood":5462355,"metal":7370874,"accent":12099712,"outline":[[-0.27,0.02438],[0.1232,0.02925],[0.1296,-0.07975],[-0.1404,-0.08775],[-0.2116,-0.28275],[-0.3888,-0.2535],[-0.3456,-0.11875]],"overlay":[[-0.1188,0.08288],[0.4796,0.07312],[0.4536,0.02262],[0.0864,0.01462],[0.1016,-0.06825],[-0.1188,-0.06825]],"motion":"turn","long":false},
 lookout:{"wood":9727819,"metal":6778482,"accent":10659233,"outline":[[-0.37162,0.0747],[-0.09216,0.07968],[0.17488,0.03094],[0.15302,-0.05976],[-0.04844,-0.08964],[-0.20767,-0.33864],[-0.36069,-0.27284],[-0.26704,-0.11952],[-0.37162,-0.05478]],"overlay":[[-0.19674,0.10956],[0.60736,0.10956],[0.56836,0.0409],[0.05465,0.0249],[-0.01565,-0.03984],[-0.19674,-0.03486]],"motion":"sweep","long":false},
 mist:{"wood":6189912,"metal":5134686,"accent":9411722,"outline":[[-0.75208,0.04068],[-0.41252,0.0356],[-0.23226,0.00875],[0.29862,0.01525],[0.51652,-0.06102],[-0.13272,-0.09153],[-0.24332,-0.19974],[-0.3351,-0.18306],[-0.43134,-0.1017],[-0.75208,-0.19323]],"overlay":[[-0.23226,0.09661],[0.73772,0.09661],[0.68572,0.04942],[-0.23226,0.02542]],"motion":"glide","long":true},
 meadow:{"wood":9140067,"metal":5793389,"accent":11182200,"outline":[[-0.69378,0.06747],[-0.34508,0.09342],[-0.19023,0.05276],[0.46998,0.04152],[0.53893,-0.09861],[0.02238,-0.14532],[-0.17904,-0.14446],[-0.38984,-0.1038],[-0.69378,-0.14532]],"overlay":[[-0.20142,0.13494],[0.82987,0.13494],[0.81687,0.10466],[0.39165,0.01038],[-0.18842,0.02076]],"motion":"sweep","long":true},
 pioneer:{"wood":9724989,"metal":4870484,"accent":12163938,"outline":[[-0.81504,0.02175],[-0.47208,0.0435],[-0.24904,0.0313],[0.09056,0.0087],[0.4788,0.01305],[0.46412,-0.05655],[-0.15848,-0.0296],[-0.35888,-0.1131],[-0.69052,-0.1827],[-0.81504,-0.1914]],"overlay":[[-0.24904,0.04785],[0.80708,0.04785],[0.78108,0.05305],[-0.24904,0.01305]],"motion":"sweep","long":true},
 oldridge:{"wood":5850680,"metal":4870484,"accent":12163938,"outline":[[-0.8244,0.02228],[-0.4648,0.04455],[-0.2519,-0.00091],[0.0916,0.00891],[0.497,0.01337],[0.46945,-0.05792],[-0.1603,-0.06328],[-0.3503,-0.11583],[-0.69845,-0.18711],[-0.8244,-0.19602]],"overlay":[[-0.2519,0.049],[0.82905,0.049],[0.79005,0.02137],[-0.2519,0.01337]],"motion":"sweep","long":true},
 glacier:{"wood":6321793,"metal":4279637,"accent":12760225,"outline":[[-0.84534,0.08208],[-0.59648,0.0912],[-0.45162,0.05704],[-0.25476,-0.05472],[0.5152,0.0228],[0.49794,-0.0684],[0.15054,-0.07976],[-0.08696,-0.07296],[-0.35898,-0.20976],[-0.60216,-0.17328],[-0.79334,-0.18464]],"overlay":[[-0.25476,0.09576],[1.02472,0.09576],[0.97272,0.06616],[0.47478,0.05016],[0.30676,0.01642],[-0.25476,0.01642]],"motion":"glide","long":true},
 lowland:{"wood":7172698,"metal":5792103,"accent":10267304,"outline":[[-0.79628,0.06065],[-0.44369,0.04665],[-0.2342,0.01467],[0.51524,0.02333],[0.55166,-0.05598],[-0.1171,-0.10263],[-0.30446,-0.17193],[-0.44369,-0.13062],[-0.79628,-0.17727]],"overlay":[[-0.2342,0.08397],[0.77415,0.08397],[0.76115,0.05199],[-0.2342,0.02799]],"motion":"glide","long":true},
 foundry:{"wood":6899767,"metal":7239540,"accent":11969407,"outline":[[-0.7696,0.01908],[-0.43576,0.03339],[-0.27232,0.01292],[0.3552,0.00477],[0.4404,-0.06201],[-0.20128,-0.0954],[-0.36704,-0.12064],[-0.69624,-0.20034],[-0.7696,-0.18126]],"overlay":[[-0.2368,0.08109],[0.78376,0.08109],[0.75776,0.05585],[-0.2368,0.02385]],"motion":"sweep","long":true},
 timberline:{"wood":9990989,"metal":7239540,"accent":11969407,"outline":[[-0.77805,0.0195],[-0.42783,0.03413],[-0.27531,0.0205],[0.3591,0.00487],[0.45795,-0.06338],[-0.20349,-0.0975],[-0.37107,-0.116],[-0.69117,-0.20475],[-0.77805,-0.18525]],"overlay":[[-0.2394,0.08288],[0.80508,0.08288],[0.76608,0.06438],[-0.2394,0.02438]],"motion":"sweep","long":true},
 grassland:{"wood":6714457,"metal":4805723,"accent":8558222,"outline":[[-0.7744,0.03984],[-0.4078,0.03984],[-0.3509,-0.0169],[-0.0968,-0.01494],[0.5723,0.01992],[0.5324,-0.08964],[0.0726,-0.07666],[0.0036,-0.21912],[-0.1815,-0.22908],[-0.2662,-0.07968],[-0.4078,-0.11152],[-0.7744,-0.16932]],"overlay":[[-0.2662,0.0996],[0.7296,0.0996],[0.6776,0.04784],[-0.2662,0.03984]],"motion":"glide","long":true},
 outpost:{"wood":4147792,"metal":4608599,"accent":10458747,"outline":[[-0.8561,0.01525],[-0.67188,0.0356],[-0.50143,-0.00942],[-0.19568,0.02542],[0.61227,0.0356],[0.55035,-0.08136],[0.18345,-0.10604],[-0.01146,-0.23391],[-0.19568,-0.22374],[-0.33021,-0.10678],[-0.58627,-0.09587],[-0.8561,-0.14238]],"overlay":[[-0.29352,0.12712],[0.83241,0.12712],[0.81941,0.08719],[0.57481,0.07119],[0.34321,0.02542],[-0.29352,0.02542]],"motion":"glide","long":true},
 drift:{"wood":10125916,"metal":4608599,"accent":10458747,"outline":[[-0.8652,0.01557],[-0.66616,0.03633],[-0.50676,-0.00195],[-0.19776,0.02595],[0.63164,0.03633],[0.5562,-0.08304],[0.1854,-0.10056],[0.00128,-0.23874],[-0.19776,-0.22836],[-0.33372,-0.10899],[-0.57964,-0.09018],[-0.8652,-0.14532]],"overlay":[[-0.29664,0.12975],[0.85412,0.12975],[0.82812,0.09666],[0.58092,0.07266],[0.35972,0.02595],[-0.29664,0.02595]],"motion":"glide","long":true},
 copper:{"wood":9529163,"metal":7370874,"accent":12099712,"outline":[[-0.31225,0.02175],[0.15141,0.0261],[0.14988,-0.0463],[-0.16237,-0.0783],[-0.23578,-0.2523],[-0.44964,-0.2262],[-0.39968,-0.0811]],"overlay":[[-0.13739,0.07395],[0.56358,0.06525],[0.52458,0.04505],[0.09992,0.01305],[0.12643,-0.0609],[-0.13739,-0.0609]],"motion":"turn","long":false},
 crest:{"wood":6903880,"metal":7831168,"accent":12100211,"outline":[[-0.95912,0.049],[-0.54114,0.049],[-0.34074,0.04446],[0.3786,0.01782],[0.54418,-0.02228],[0.35336,-0.05792],[-0.27764,-0.01792],[-0.4528,-0.13365],[-0.92126,-0.16929],[-0.95912,-0.14256]],"overlay":[[-0.22716,0.12029],[1.08684,0.12029],[1.03484,0.05337],[0.30288,0.01337],[0.2413,-0.03119],[-0.22716,-0.03119]],"motion":"sweep","long":true}
});
export const catalogPropStyles=Object.freeze(Object.keys(designs));
// Small deterministic decorative surface maps, shared by preview and field.
// These are original game-art patterns, not physical part geometry. Neutral
// luminance preserves the equipped palette instead of painting over it.
const surfaceMaps=new Map();
function decorativeMap(style,kind){
 const key=style+":"+kind;
 if(surfaceMaps.has(key))return surfaceMaps.get(key);
 const size=64,pixels=new Uint8Array(size*size*4);
 let seed=2166136261;
 for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const offset=(seed%4096)/4096*Math.PI*2;
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size*Math.PI*2,v=y/size*Math.PI*2;
  const wave=kind==="warm"?Math.sin(v*7+Math.sin(u*2+offset)*1.5+offset)*8:
    kind==="neutral"?Math.sin(u*8+offset)*2+Math.cos(v*8)*2:Math.sin(v*12+offset)*2;
  const value=Math.round(Math.max(0,Math.min(255,(kind==="metal"?214:239)+wave+(noise()-.5)*(kind==="warm"?10:14))));
  const i=(y*size+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=value;pixels[i+3]=255;
 }
 const texture=new T.DataTexture(pixels,size,size);
 texture.name="catalog-art:"+key;
 texture.wrapS=texture.wrapT=T.RepeatWrapping;
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;
 texture.generateMipmaps=true;texture.needsUpdate=true;
 surfaceMaps.set(key,texture);
 return texture;
}
export function catalogProp(style,preview=false,custom=null,frost=false){
 const d=designs[style];if(!Object.hasOwn(designs,style))throw Error("Unknown game prop style");
 const root=new T.Group(),body=new T.Group(),detail=new T.Group(),fx=new T.Group();root.add(body);body.add(detail,fx);
 const warm=((d.wood>>16)&255)>((d.wood>>8)&255)+8;
 const surface=new T.MeshStandardMaterial({color:custom?.stock??(frost?0xaeb9b4:d.wood),roughness:warm?.58:.72,map:decorativeMap(style,warm?"warm":"neutral")});
 const metal=new T.MeshStandardMaterial({color:custom?.metal??d.metal,roughness:.49,metalness:.35,roughnessMap:decorativeMap(style,"metal")});
 const accent=new T.MeshStandardMaterial({color:d.accent,roughness:.46,metalness:.25});
 const dark=new T.MeshStandardMaterial({color:0x242d2c,roughness:.77});
 function silhouette(group,points,depth,material){
  const shape=new T.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.015,bevelThickness:.012,bevelSegments:3});
  const mesh=new T.Mesh(geometry,material);mesh.position.z=-depth/2;group.add(mesh);return mesh;
 }
 silhouette(body,d.outline,.11,surface);
 silhouette(detail,d.overlay,.095,metal);
 const cx=d.long?-.18:-.12,cy=d.long?-.035:-.055;
 for(const z of [-.068,.068]){
  const ornament=new T.Mesh(new T.SphereGeometry(.035,16,10),accent);ornament.position.set(cx,cy,z);ornament.scale.set(.8,.92,.13);body.add(ornament);
  const badge=new T.Mesh(new T.SphereGeometry(.025,12,8),dark);badge.position.set(cx-.085,cy-.015,z);badge.scale.set(1.1,.6,.14);body.add(badge);
 }
 if(style==="wheel"){
  const emblem=new T.Mesh(new T.SphereGeometry(.094,24,16),metal);emblem.position.set(-.025,.005,0);emblem.scale.set(1,.86,.75);detail.add(emblem);
 }
 fx.position.set(Math.max(...d.overlay.map(p=>p[0])),.08,0);
 body.position.set(preview?0:(d.long?.12:.16),preview?.06:-.07,0);
 if(preview)root.scale.setScalar(2.63);root.rotation.order="YXZ";
 root.userData.catalogStyle=style;
 const initial=surface.color.clone();
 function cycle(open=0,pull=0,_press=0,reload=0){
  detail.position.x=detail.rotation.z=detail.rotation.x=0;
  const activity=Math.max(0,Math.min(1,Number.isFinite(reload)?reload:0));
  if(d.motion==="sweep")detail.rotation.z=-.22*Math.sin(Math.PI*activity);
  else if(d.motion==="turn")detail.rotation.x=.40*Math.sin(Math.PI*activity);
  else detail.position.x=-.035*Math.max(0,Math.min(1,Number.isFinite(pull)?pull:0));
 }
 function setWorkshopLook(look={}){
  surface.color.copy(initial);const palette=workshopPalette(look);
  if(Number.isInteger(palette))surface.color.setHex(palette);
  return {optic:"",palette:Number.isInteger(palette)};
 }
 return {root,detail,fx,cycle,setWorkshopLook};
}
