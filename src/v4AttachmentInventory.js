// Fictional game inventory foundation. Not a real equipment fitment guide.
// Catalog values are provisional abstract game balance points, not physical
// performance or engineering specifications. No UI is exposed until the
// corresponding visual assets and game effects are implemented and tested.
const define=(id,slot,label,models,price,xp,delta)=>Object.freeze({
 id,slot,label,models:Object.freeze(models),price,xp,delta:Object.freeze(delta)
});
const attachmentRows=[
 define("scout-field-stock","stock","Frontier field", [0],320,0,{focus:3,agility:-2}),
 define("meridian-trail-stock","stock","Meridian trail", [1,5],380,250,{focus:-2,agility:3}),
 define("woodland-grip","grip","Woodland signature", [9],240,0,{comfort:3,agility:-2}),
 define("timber-grip","grip","Timber signature", [10],280,350,{comfort:2,agility:-1}),
 define("field-grip","grip","Field series", [0,1],180,0,{comfort:2,focus:-1}),
 define("woodland-string","string","Woodland alternate", [9],260,100,{agility:2,comfort:-2}),
 define("timber-string","string","Timber alternate", [10],320,350,{agility:-2,comfort:3}),
 define("scout-travel-stock","stock","Frontier travel", [0],280,0,{focus:-2,agility:3}),
 define("meridian-field-stock","stock","Meridian field", [1,5],460,500,{focus:3,agility:-2}),
 define("woodland-soft-grip","grip","Woodland soft touch", [9],200,0,{comfort:2,focus:-1}),
 define("timber-trail-grip","grip","Timber trail", [10],230,350,{comfort:-1,agility:2}),
 define("woodland-field-string","string","Woodland field", [9],340,200,{agility:-2,comfort:3}),
 define("timber-field-string","string","Timber field", [10],390,500,{agility:3,comfort:-2}),
 define("woodland-field-arrow","arrow","Woodland field arrow", [9],190,0,{focus:2,agility:-1}),
 define("woodland-trail-arrow","arrow","Woodland trail arrow", [9],240,100,{agility:2,focus:-1}),
 define("timber-field-bolt","bolt","Timber field bolt", [10],210,350,{focus:2,comfort:-1}),
 define("timber-trail-bolt","bolt","Timber trail bolt", [10],280,500,{comfort:2,focus:-1}),
 define("willow-field-grip","grip","Willow field", [11],210,0,{comfort:2,focus:-1}),
 define("willow-trail-grip","grip","Willow trail", [11],250,100,{agility:2,comfort:-1}),
 define("heritage-field-grip","grip","Heritage field", [12],260,200,{focus:2,agility:-1}),
 define("heritage-trail-grip","grip","Heritage trail", [12],300,300,{comfort:2,focus:-1}),
 define("willow-string","string","Willow series", [11],220,0,{comfort:2,agility:-1}),
 define("heritage-string","string","Heritage series", [12],260,200,{agility:2,comfort:-1}),
 define("traditional-field-arrow","arrow","Traditional field arrow", [11,12],180,0,{focus:2,agility:-1}),
 define("traditional-trail-arrow","arrow","Traditional trail arrow", [11,12],240,250,{agility:2,focus:-1})
,
 define("expedition-field-stock","stock","Expedition field",[2],430,1200,{"focus":3,"agility":-2}),
 define("expedition-trail-stock","stock","Expedition trail",[2],380,1200,{"focus":-2,"agility":3}),
 define("expedition-grip","grip","Expedition comfort",[2],270,1200,{"comfort":3,"focus":-1})
,
 define("phantom-field-stock","stock","Phantom field",[3],580,2200,{"focus":3,"comfort":-2}),
 define("phantom-trail-stock","stock","Phantom trail",[3],470,2200,{"agility":3,"focus":-2}),
 define("phantom-grip","grip","Phantom comfort",[3],350,2200,{"comfort":3,"agility":-2})
,
 define("sovereign-field-stock","stock","Sovereign field",[4],760,3600,{"focus":4,"agility":-3}),
 define("sovereign-trail-stock","stock","Sovereign trail",[4],630,3600,{"agility":3,"focus":-2}),
 define("sovereign-grip","grip","Sovereign comfort",[4],420,3600,{"comfort":3,"focus":-2})
,
 define("ranch-field-stock","stock","Ranch field",[13],390,650,{"focus":3,"agility":-2}),
 define("heritage-trail-stock","stock","Heritage trail",[5,13],450,650,{"agility":3,"comfort":-2}),
 define("heritage-lever-grip","grip","Heritage sporting grip",[5,13],260,650,{"comfort":3,"focus":-1}),
 define("apex-twin-walnut","stock","Apex walnut",[14],510,1200,{focus:3,agility:-2}),
 define("apex-twin-slate","stock","Apex slate",[14],430,1200,{agility:3,focus:-2}),
 define("apex-twin-grip","grip","Apex comfort",[14],310,1200,{comfort:3,focus:-1})
,
 define("alder-field-stock","stock","Alder field",[6],260,270,{"focus":2,"agility":-1}),
 define("alder-trail-grip","grip","Alder trail",[6],190,270,{"agility":2,"comfort":-1}),
 define("bastion-field-stock","stock","Bastion field",[7],480,1800,{"focus":3,"agility":-2}),
 define("bastion-comfort-grip","grip","Bastion comfort",[7],340,1800,{"comfort":3,"focus":-2}),
 define("heritage-portrait","stock","Heritage timber",[15],200,450,{focus:2,agility:-1}),
 define("heritage-forest","stock","Heritage forest",[15],260,450,{comfort:3,focus:-1}),
 define("compact-umber","grip","Compact umber",[16],200,450,{focus:2,agility:-1}),
 define("compact-slate","grip","Compact slate",[16],260,450,{comfort:3,focus:-1}),
 define("trail-russet","grip","Trail russet",[17],200,450,{focus:2,agility:-1}),
 define("trail-graphite","grip","Trail graphite",[17],260,450,{comfort:3,focus:-1}),
 define("whisper-moss","stock","Whisper moss",[18],200,450,{focus:2,agility:-1}),
 define("whisper-ash","stock","Whisper ash",[18],260,450,{comfort:3,focus:-1}),
 define("traverse-copper","stock","Traverse copper",[19],200,1200,{focus:2,agility:-1}),
 define("traverse-stone","stock","Traverse stone",[19],260,1200,{comfort:3,focus:-1}),
 define("block-amber","stock","Block amber",[20],200,1200,{focus:2,agility:-1}),
 define("block-cedar","stock","Block cedar",[20],260,1200,{comfort:3,focus:-1}),
 define("sport-slate","stock","Sport slate",[21],200,1200,{focus:2,agility:-1}),
 define("sport-woodland","stock","Sport woodland",[21],260,1200,{comfort:3,focus:-1}),
 define("reed-field","stock","Reed field",[22],210,800,{focus:3,agility:-2}),
 define("reed-travel","stock","Reed travel",[22],270,800,{agility:3,focus:-2}),
 define("upland-field","stock","Upland field",[23],210,1100,{focus:3,agility:-2}),
 define("upland-travel","stock","Upland travel",[23],270,1100,{agility:3,focus:-2}),
 define("solo-field","grip","Solo field",[24],210,500,{focus:3,agility:-2}),
 define("solo-travel","grip","Solo travel",[24],270,500,{agility:3,focus:-2}),
 define("marshguard-field","stock","Field balance",[25],260,1400,{focus:3,agility:-2}),
 define("marshguard-travel","stock","Travel balance",[25],320,1400,{agility:3,focus:-2}),
 define("ridgeair-field","stock","Field balance",[26],262,850,{focus:3,agility:-2}),
 define("ridgeair-travel","stock","Travel balance",[26],322,850,{agility:3,focus:-2}),
 define("ridgecompact-field","grip","Field balance",[27],264,1000,{focus:3,agility:-2}),
 define("ridgecompact-travel","grip","Travel balance",[27],324,1000,{agility:3,focus:-2}),
 define("summit-field","stock","Field balance",[28],266,2000,{focus:3,agility:-2}),
 define("summit-travel","stock","Travel balance",[28],326,2000,{agility:3,focus:-2}),
 define("prairie-field","stock","Field balance",[29],268,1750,{focus:3,agility:-2}),
 define("prairie-travel","stock","Travel balance",[29],328,1750,{agility:3,focus:-2}),
 define("willowfen-field","stock","Field balance",[30],270,850,{focus:3,agility:-2}),
 define("willowfen-travel","stock","Travel balance",[30],330,850,{agility:3,focus:-2}),
 define("highmoor-field","stock","Field balance",[31],272,1600,{focus:3,agility:-2}),
 define("highmoor-travel","stock","Travel balance",[31],332,1600,{agility:3,focus:-2}),
 define("tide-field","stock","Field balance",[32],274,1850,{focus:3,agility:-2}),
 define("tide-travel","stock","Travel balance",[32],334,1850,{agility:3,focus:-2}),
 define("horizon-field","grip","Field balance",[33],276,1200,{focus:3,agility:-2}),
 define("horizon-travel","grip","Travel balance",[33],336,1200,{agility:3,focus:-2}),
 define("canyon-field","grip","Field balance",[34],278,1450,{focus:3,agility:-2}),
 define("canyon-travel","grip","Travel balance",[34],338,1450,{agility:3,focus:-2}),
 define("pathfinder-field","grip","Field balance",[35],280,850,{focus:3,agility:-2}),
 define("pathfinder-travel","grip","Travel balance",[35],340,850,{agility:3,focus:-2}),
 define("lookout-field","grip","Field balance",[36],282,1550,{focus:3,agility:-2}),
 define("lookout-travel","grip","Travel balance",[36],342,1550,{agility:3,focus:-2}),
 define("mist-field","stock","Field balance",[37],284,600,{focus:3,agility:-2}),
 define("mist-travel","stock","Travel balance",[37],344,600,{agility:3,focus:-2}),
 define("meadow-field","stock","Field balance",[38],286,1250,{focus:3,agility:-2}),
 define("meadow-travel","stock","Travel balance",[38],346,1250,{agility:3,focus:-2}),
 define("pioneer-field","stock","Field balance",[39],288,900,{focus:3,agility:-2}),
 define("pioneer-travel","stock","Travel balance",[39],348,900,{agility:3,focus:-2}),
 define("oldridge-field","stock","Field balance",[40],290,1650,{focus:3,agility:-2}),
 define("oldridge-travel","stock","Travel balance",[40],350,1650,{agility:3,focus:-2}),
 define("glacier-field","stock","Field balance",[41],292,2250,{focus:3,agility:-2}),
 define("glacier-travel","stock","Travel balance",[41],352,2250,{agility:3,focus:-2}),
 define("lowland-field","stock","Field balance",[42],294,1000,{focus:3,agility:-2}),
 define("lowland-travel","stock","Travel balance",[42],354,1000,{agility:3,focus:-2}),
 define("foundry-field","stock","Field balance",[43],296,2050,{focus:3,agility:-2}),
 define("foundry-travel","stock","Travel balance",[43],356,2050,{agility:3,focus:-2}),
 define("timberline-field","stock","Field balance",[44],298,850,{focus:3,agility:-2}),
 define("timberline-travel","stock","Travel balance",[44],358,850,{agility:3,focus:-2}),
 define("grassland-field","stock","Field balance",[45],300,1150,{focus:3,agility:-2}),
 define("grassland-travel","stock","Travel balance",[45],360,1150,{agility:3,focus:-2}),
 define("outpost-field","stock","Field balance",[46],302,2350,{focus:3,agility:-2}),
 define("outpost-travel","stock","Travel balance",[46],362,2350,{agility:3,focus:-2}),
 define("drift-field","stock","Field balance",[47],304,1450,{focus:3,agility:-2}),
 define("drift-travel","stock","Travel balance",[47],364,1450,{agility:3,focus:-2}),
 define("copper-field","grip","Field balance",[48],306,1950,{focus:3,agility:-2}),
 define("copper-travel","grip","Travel balance",[48],366,1950,{agility:3,focus:-2}),
 define("crest-field","stock","Field balance",[49],308,2400,{focus:3,agility:-2}),
 define("crest-travel","stock","Travel balance",[49],368,2400,{agility:3,focus:-2})
];
const attachmentIDs=attachmentRows.map(item=>item.id);
if(new Set(attachmentIDs).size!==attachmentIDs.length)throw Error("Duplicate game attachment ID");
export const gameAttachments=Object.freeze(Object.fromEntries(attachmentRows.map(item=>[item.id,item])));
const keys=Object.freeze(["focus","agility","comfort"]);
const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const known=id=>typeof id==="string"&&Object.hasOwn(gameAttachments,id);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const ownedGun=(a,g)=>nat(g)&&Array.isArray(a?.gear?.[g]);
const workshopWallet=a=>Array.isArray(a?.harvests)&&Array.isArray(a?.gear)&&nat(a.credits)&&nat(a.xp);
export function compatibleAttachment(gun,id){
 return nat(gun)&&known(id)&&gameAttachments[id].models.includes(gun);
}
export function validAttachments(a,free){
 const v=a?.attachments;
 if(v===undefined)return true;
 if(!free||!obj(v)||Object.keys(v).some(k=>!["owned","equipped"].includes(k))||
    !Array.isArray(v.owned)||!obj(v.equipped)||new Set(v.owned).size!==v.owned.length||
    !v.owned.every(id=>known(id)&&gameAttachments[id].models.some(g=>ownedGun(a,g))))return false;
 return Object.entries(v.equipped).every(([g,slots])=>String(Number(g))===g&&ownedGun(a,Number(g))&&
    obj(slots)&&Object.entries(slots).every(([slot,id])=>known(id)&&gameAttachments[id].slot===slot&&
    v.owned.includes(id)&&compatibleAttachment(Number(g),id)));
}
function inventory(a){return a.attachments??{owned:[],equipped:{}};}
export function attachmentCategories(a,g){
 if(!ownedGun(a,g)||!validAttachments(a,true))return [];
 return [...new Set(Object.values(gameAttachments).filter(i=>compatibleAttachment(g,i.id)).map(i=>i.slot))];
}
export function attachmentWorkspace(a,g,slot,selection){
 if(!workshopWallet(a)||!attachmentCategories(a,g).includes(slot))return null;
 const v=inventory(a),current=v.equipped[g]?.[slot]??"factory";
 const options=Object.values(gameAttachments).filter(i=>i.slot===slot&&compatibleAttachment(g,i.id));
 const cards=[{id:"factory",label:"Factory",price:0,xp:0,delta:{}},...options].map(i=>{
  const owned=i.id==="factory"||v.owned.includes(i.id);
  const equipped=i.id===current;
  return {...i,owned,equipped,action:equipped?"equipped":owned?"equip":a.xp<i.xp?"locked":a.credits<i.price?"unaffordable":"buy"};
 });
 const selected=cards.find(c=>c.id===selection)??cards.find(c=>c.id===current);
 const installed=cards.find(c=>c.id===current),totals=attachmentGameDeltas(a,g);
 const projected=Object.fromEntries(keys.map(k=>[k,totals[k]-(installed.delta[k]??0)+(selected.delta[k]??0)]));
 return {gun:g,slot,current:installed,candidate:selected,cards,totals,projected,credits:a.credits,remainingCredits:selected.action==="buy"?a.credits-selected.price:a.credits};
}
// Explicit purchase and explicit equip: preview never writes; a purchase never
// silently equips. Shared purchased items can be reused by compatible models.
export function commitAttachment(a,g,slot,id,action){
 if(!nat(a?.credits)||!nat(a?.xp)||!validAttachments(a,true))return false;
 const view=attachmentWorkspace(a,g,slot,id);
 if(!view||view.candidate.id!==id||view.candidate.action!==action||
    !["buy","equip"].includes(action))return false;
 const v=structuredClone(inventory(a));
 if(action==="buy")v.owned.push(id);
 else if(id==="factory"){
  delete v.equipped[g]?.[slot];
  if(v.equipped[g]&&!Object.keys(v.equipped[g]).length)delete v.equipped[g];
 }else (v.equipped[g]??={})[slot]=id;
 const candidate={...a,attachments:v,credits:a.credits-(action==="buy"?view.candidate.price:0)};
 if(!validAttachments(candidate,true))return false;
 a.attachments=v;a.credits=candidate.credits;return true;
}
export function attachmentGameDeltas(a,g){
 const total=Object.fromEntries(keys.map(k=>[k,0]));
 if(!validAttachments(a,true)||!ownedGun(a,g))return total;
 for(const id of Object.values(inventory(a).equipped[g]??{}))
  for(const k of keys)total[k]+=gameAttachments[id].delta[k]??0;
 return total;
}


// Arcade game balance only. These values affect camera animation and post-action
// cooldown in the fictional game; they are not physical equipment characteristics.
export function gameHandling(d){
 const bounded=n=>Math.max(.76,Math.min(1.24,n));
 return {drift:bounded(1-d.focus*.035),pan:bounded(1+d.agility*.035),recovery:bounded(1-d.comfort*.035)};
}
export function attachmentGameplay(a,g){return gameHandling(attachmentGameDeltas(a,g));}

// Prototype art palettes for the current stylized archery meshes. Do not
// describe them as finished professional replacement assets.
const art=Object.freeze({
 "willowfen-field":{color:11426404},
 "willowfen-travel":{color:12067335},
 "highmoor-field":{color:5268581},
 "highmoor-travel":{color:4594694},
 "tide-field":{color:7034689},
 "tide-travel":{color:8204066},
 "horizon-field":{color:4352620},
 "horizon-travel":{color:5509647},
 "canyon-field":{color:6055708},
 "canyon-travel":{color:4857727},
 "pathfinder-field":{color:7760498},
 "pathfinder-travel":{color:6296081},
 "lookout-field":{color:11623530},
 "lookout-travel":{color:10953737},
 "mist-field":{color:8077433},
 "mist-travel":{color:7157786},
 "meadow-field":{color:11420738},
 "meadow-travel":{color:12074017},
 "pioneer-field":{color:11622172},
 "pioneer-travel":{color:10956671},
 "oldridge-field":{color:8156441},
 "oldridge-travel":{color:6950266},
 "glacier-field":{color:4539808},
 "glacier-travel":{color:5455299},
 "lowland-field":{color:4735355},
 "lowland-travel":{color:6175000},
 "foundry-field":{color:5012246},
 "foundry-travel":{color:5899125},
 "timberline-field":{color:12402796},
 "timberline-travel":{color:11221007},
 "grassland-field":{color:4409208},
 "grassland-travel":{color:5586715},
 "outpost-field":{color:1735025},
 "outpost-travel":{color:786706},
 "drift-field":{color:12562813},
 "drift-travel":{color:11127070},
 "copper-field":{color:11818090},
 "copper-travel":{color:10628105},
 "crest-field":{color:5008233},
 "crest-travel":{color:5903114},
 "marshguard-field":{color:7171697},
 "marshguard-travel":{color:8066578},
 "ridgeair-field":{color:5068646},
 "ridgeair-travel":{color:5975813},
 "ridgecompact-field":{color:6776177},
 "ridgecompact-travel":{color:7413010},
 "summit-field":{color:4415305},
 "summit-travel":{color:5580586},
 "prairie-field":{color:5263462},
 "prairie-travel":{color:4597765},
 "reed-field":{color:8873286},
 "reed-travel":{color:5532003},
 "upland-field":{color:9792847},
 "upland-travel":{color:5532003},
 "solo-field":{color:6576459},
 "solo-travel":{color:3754317},
 "woodland-grip":{color:0x75533c,style:1},
 "woodland-soft-grip":{color:0x3f5250,style:2},
 "timber-grip":{color:0x75533c,style:1},
 "timber-trail-grip":{color:0x445752,style:2},
 "woodland-string":{color:0xa9c3b2},"woodland-field-string":{color:0x8c6953},
 "timber-string":{color:0xa7bbc9},"timber-field-string":{color:0x8c6953},
 "woodland-field-arrow":{color:0x4f655b},"woodland-trail-arrow":{color:0xb68b5b},
 "timber-field-bolt":{color:0x657c83},"timber-trail-bolt":{color:0x976746},
 "willow-field-grip":{color:0x765947,style:1},"willow-trail-grip":{color:0x56645a,style:2},
 "heritage-field-grip":{color:0x6e4832,style:1},"heritage-trail-grip":{color:0x46423b,style:2},
 "willow-string":{color:0x9dbaaf},"heritage-string":{color:0xb29b82},
 "traditional-field-arrow":{color:0x7f6d4f},"traditional-trail-arrow":{color:0x536e62},
 "expedition-field-stock":{color:0x735a48},
 "expedition-trail-stock":{color:0x576864},
 "expedition-grip":{color:0x4a5148},
 "phantom-field-stock":{color:0x45545c},
 "phantom-trail-stock":{color:0x4e635c},
 "phantom-grip":{color:0x3a4145},
 "sovereign-field-stock":{color:0x65452e},
 "sovereign-trail-stock":{color:0x535a4e},
 "sovereign-grip":{color:0x74513b},
 "ranch-field-stock":{color:0x695039},
 "heritage-trail-stock":{color:0x6d7560},
 "heritage-lever-grip":{color:0x6c4d38},
 "apex-twin-walnut":{color:0x8d5a3a},"apex-twin-slate":{color:0x4f5d5e},"apex-twin-grip":{color:0x6a493a},
 "heritage-portrait":{color:7951424},
 "heritage-forest":{color:5990745},
 "compact-umber":{color:7888976},
 "compact-slate":{color:5071460},
 "trail-russet":{color:8739391},
 "trail-graphite":{color:4542035},
 "whisper-moss":{color:5466964},
 "whisper-ash":{color:9077365},
 "traverse-copper":{color:7952710},
 "traverse-stone":{color:6450545},
 "block-amber":{color:9464386},
 "block-cedar":{color:7558469},
 "sport-slate":{color:4741215},
 "sport-woodland":{color:5466964},
 "alder-field-stock":{color:0x5a7554},
 "alder-trail-grip":{color:0x4a6351},
 "bastion-field-stock":{color:0x80553c},
 "bastion-comfort-grip":{color:0x574d40},
 "field-grip":{color:0x48514a},
 "scout-field-stock":{color:0x76523d},"scout-travel-stock":{color:0x4f5e5e},
 "meridian-field-stock":{color:0x68533c},"meridian-trail-stock":{color:0x536154}
});
export function attachmentLook(a,g,slot=null,selection=null){
 if(!ownedGun(a,g)||!validAttachments(a,true))return {};
 const ids={...(inventory(a).equipped[g]??{})};
 if(slot){
  const view=attachmentWorkspace(a,g,slot,selection);
  if(view?.candidate.id===selection){
   if(selection==="factory")delete ids[slot];else ids[slot]=selection;
  }
 }
 return Object.fromEntries(Object.entries(ids).filter(([,id])=>Object.hasOwn(art,id)).map(([key,id])=>[key,{id,...art[id]}]));
}
