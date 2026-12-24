// Category identifies a single equipment slot. A higher tier replaces its effect.
const catalog = [
  ["blind","cover","Ground blind",480,"Conceals movement in any region"],
  ["stand","cover","Tree stand",620,"Raised viewpoint in wooded regions"],
  ["brush","camo","Brush camouflage",340,"Savanna, valley and desert"],
  ["forest","camo","Forest camouflage",340,"Delta and Congo"],
  ["range","range","Rangefinder",320,"Ohio · aim at deer for yards. Pro holds tenths for 1.2s"],
  ["camera","camera","Trail camera",550,"Scout for shorter waits"],
  ["corn","bait","Deer corn",18,"Grain for grazers · Ohio pile refill and extra attraction"],
  ["salt","bait","Mineral lick",18,"Attract grazers and large herbivores"],
  ["meat","bait","Predator bait",24,"Attract cats and crocodiles"],
  ["carcass","bait","Impala carcass",36,"Attract lions and leopards"],
  ["neutral","control","Scent eliminator",14,"Reduce human scent around mammals"],
  ["lure","scent","Scent attractant",16,"Attract mammals · draws Ohio deer toward the starting site"],
];
export const callerSpecies = ["Impala","Gazelle","Kudu","Wildebeest","Buffalo","Lion","Waterbuck","Springbok","Leopard","Warthog","Eland","Lechwe","Oryx","Bongo","Sitatunga","Duiker","Bushpig"];
export const fieldSupplies = [
  ...catalog,
  ...callerSpecies.map(name=>[name,"caller",name+" caller",260,"Calls "+name+" only"]),
].flatMap(([base,slot,name,price,detail])=>[1,2].map(tier=>{
  const permanent = !["bait","control","scent"].includes(slot);
  return { id:base+tier, base, slot, tier, permanent, detail,
    name:(tier===1?"Field ":"Pro ")+name,
    price:Math.round(price*(tier===1?1:permanent?2.4:1.5)),
    xp:tier===1?0:1000, freeOnly:true };
}));
// Append to keep existing catalogue indices and stock identifiers intact.
fieldSupplies.push(
  {id:"scope1",base:"scope",slot:"scope",name:"Ridge variable scope",price:600,xp:250,
    tier:1,powers:[3,6,9],detail:"Ohio · 3× / 6× / 9× · close and field range",permanent:true,freeOnly:true},
  {id:"scope2",base:"scope",slot:"scope",name:"Summit variable scope",price:2800,xp:1000,
    tier:2,powers:[4,8,12],detail:"Ohio · 4× / 8× / 12× · medium range",permanent:true,freeOnly:true},
  {id:"tripod1",base:"tripod",slot:"support",name:"Hunting tripod",price:1450,xp:500,
    tier:1,detail:"Ohio · 65% less aim drift while scoped",permanent:true,freeOnly:true}
);
for(const [tier,name,price,xp,powers] of [
  [3,"Ridgeline 12–16×",4400,1600,[12,14,16]],
  [4,"Overlook 18–24×",7200,2400,[18,21,24]],
  [5,"Horizon 28–36×",10800,3400,[28,32,36]]
]){
  fieldSupplies.push({id:"scope"+tier,base:"scope",slot:"scope",permanent:true,freeOnly:true,
    tier,name,price,xp,powers,detail:"Ohio · long-range fine reticle · "+powers.join("× / ")+"×"});
}
// Optional advanced scouting gear for the visitor-based Free Hunt maps.
// Ohio uses its own persistent camera network instead.
fieldSupplies.push(
  {id:"camera3",base:"camera",slot:"camera",tier:3,name:"Expedition trail camera",price:2600,xp:1800,detail:"Other Free Hunt reserves · reduces the visitor timer by 6 seconds",permanent:true,freeOnly:true},
  {id:"camera4",base:"camera",slot:"camera",tier:4,name:"Sentinel scouting network",price:5200,xp:3200,detail:"Other Free Hunt reserves · reduces the visitor timer by 8 seconds",permanent:true,freeOnly:true}
);
// A mounted scope always uses its own optical range. A shotgun without
// a scope uses its existing 2× default; it cannot unlock 2× on a long-range scope.
export function scopePowers(scopeKit,shotgun=false){
  return scopeKit ? [...scopeKit.powers] : [shotgun?2:4];
}
// Fictional catalog compatibility, not real equipment fitment. Explicit
// model IDs are the authority; a future model starts with no accessory fits.
const scopeFitsByModel=Object.freeze({
  0:Object.freeze(["scope1","scope2","scope3","scope4","scope5"]),
  1:Object.freeze(["scope1","scope2","scope3"]),
  2:Object.freeze(["scope2","scope3","scope4"]),
  3:Object.freeze(["scope2","scope3","scope4","scope5"]),
  4:Object.freeze(["scope1","scope2"]),
  5:Object.freeze(["scope1"]),
  6:Object.freeze(["scope1","scope2"]),
  7:Object.freeze(["scope2","scope3"]),
  8:Object.freeze(["scope1"]),
  9:Object.freeze([]),10:Object.freeze([]),11:Object.freeze([]),12:Object.freeze([]),13:Object.freeze(["scope1"]),14:Object.freeze([]),15:Object.freeze([]),16:Object.freeze([]),17:Object.freeze([]),18:Object.freeze([]),19:Object.freeze([]),20:Object.freeze([]),21:Object.freeze([]),22:Object.freeze([]),23:Object.freeze([]),24:Object.freeze([]),25:Object.freeze([]),26:Object.freeze([]),27:Object.freeze([]),28:Object.freeze([]),29:Object.freeze([]),30:Object.freeze([]),31:Object.freeze([]),32:Object.freeze([]),33:Object.freeze([]),34:Object.freeze([]),35:Object.freeze([]),36:Object.freeze([]),37:Object.freeze([]),38:Object.freeze([]),39:Object.freeze([]),40:Object.freeze([]),41:Object.freeze([]),42:Object.freeze([]),43:Object.freeze([]),44:Object.freeze([]),45:Object.freeze([]),46:Object.freeze([]),47:Object.freeze([]),48:Object.freeze([]),49:Object.freeze([])
});
export function scopeFits(gun,id){
  return Number.isSafeInteger(gun)&&Object.hasOwn(scopeFitsByModel,gun)&&
    (id===""||scopeFitsByModel[gun].includes(id));
}
export function selectedScope(account,gun){
  const explicit=account.mounts?.[gun];
  if(explicit!==undefined)return scopeFits(gun,explicit)?explicit:"";
  return fieldSupplies.filter(i=>i.slot==="scope" && account.stock[i.id] && scopeFits(gun,i.id)).at(-1)?.id ?? "";
}
// Old saves may retain obsolete choices, but those choices are not equipped.
// The inventory and credits remain intact.
export function selectOwnedScope(account,gun,id){
  if(!account.gear?.[gun]||!scopeFits(gun,id)||(id!==""&&!account.stock?.[id]))return false;
  (account.mounts??={})[gun]=id;return true;
}
export function validMounts(a){
  return a.mounts===undefined || (!!a.mounts && typeof a.mounts==="object" && !Array.isArray(a.mounts) &&
    Object.entries(a.mounts).every(([gun,id])=>Number.isSafeInteger(+gun) && String(+gun)===gun &&
      a.gear[gun] && (id==="" || fieldSupplies.some(i=>i.id===id && i.slot==="scope" && a.stock[id]))));
}
export const wooded = c => [1,2,4,5,6].includes(c);
export function matches(item,c,spec) {
  const {base,slot}=item;
  if (slot==="caller") return spec.name===base;
  switch(base) {
    case "scope": case "tripod": return c===7;
    case "camera": return item.tier<=2||c!==7;
    case "stand": return wooded(c);
    case "brush": return c===0 || c===1 || c===3;
    case "forest": return c===2 || c>=4;
    case "corn": return ["lyre","twist","spike","spear","deer"].includes(spec.type);
    case "salt": return !["cat","mane","croc","pig","bird"].includes(spec.type);
    case "meat": return ["mane","cat","croc"].includes(spec.type);
    case "carcass": return ["Lion","Leopard"].includes(spec.name);
    case "neutral": case "lure": return !["bird","croc"].includes(spec.type);
    default: return true;
  }
}
