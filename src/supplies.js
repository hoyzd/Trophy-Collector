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
    tier:1,detail:"Ohio · cycle 4× and 6× while aiming",permanent:true,freeOnly:true},
  {id:"scope2",base:"scope",slot:"scope",name:"Summit variable scope",price:2800,xp:1000,
    tier:2,detail:"Ohio · 4× / 6× / 8× / 12× with fine aim control",permanent:true,freeOnly:true},
  {id:"tripod1",base:"tripod",slot:"support",name:"Hunting tripod",price:1450,xp:500,
    tier:1,detail:"Ohio · 65% less aim drift while scoped",permanent:true,freeOnly:true}
);
export const wooded = c => [1,2,4,5,6].includes(c);
export function matches(item,c,spec) {
  const {base,slot}=item;
  if (slot==="caller") return spec.name===base;
  switch(base) {
    case "scope": case "tripod": return c===7;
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
