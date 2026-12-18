// Species reference mass (kg), mature age range and trophy length (cm).
const traits = {
  Impala:[60,10,58], Gazelle:[26,11,32], Zebra:[320,23], Wildebeest:[235,17,60],
  Lion:[190,14], Kudu:[240,13,117], Eland:[650,17,65], Warthog:[95,12,28],
  Giraffe:[1150,23,18], Buffalo:[700,19,78], Leopard:[65,15], Waterbuck:[235,14,69],
  Lechwe:[105,13,70], Hippo:[1600,39,42], Crocodile:[420,55], Elephant:[5100,60,165],
  Oryx:[210,17,94], Springbok:[40,10,37], Ostrich:[110,30], Cheetah:[52,12],
  Rhino:[2100,40,60], Bongo:[270,16,76], Okapi:[240,22], Duiker:[19,11,11],
  Bushpig:[85,15,17], Sitatunga:[90,14,68],
};
export const rarities = ["Common","Uncommon","Rare","Epic","Legendary"];
export const balance = { legendary: .0005, cap: .10, epic: .0095, rare: .07, uncommon: .22,
  premiums: [1,1.12,1.45,2,3], coatPremium: 1.45 };
export function randomStream(seed) {
  let n = 2166136261;
  for (const c of seed) n = Math.imul(n ^ c.charCodeAt(0),16777619);
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let x = Math.imul(n ^ n >>> 15, 1 | n);
    x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}
export function seedId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), v=>v.toString(16).padStart(8,"0")).join("");
}
export function tierAt(roll, prep=0) {
  const b = balance, effort = Math.min(1, Math.max(0,prep));
  const chance = b.legendary + (b.cap-b.legendary)*effort**3;
  let edge = chance;
  if (roll < edge) return 4;
  if (roll < (edge += b.epic)) return 3;
  if (roll < (edge += b.rare)) return 2;
  return roll < edge+b.uncommon ? 1 : 0;
}
export function genetics(spec, seed=seedId(), prep=0, boss=false) {
  const r = randomStream(seed), [mass,years,length] = traits[spec.name];
  const tier = boss ? 4 : tierAt(r(),prep);
  const quality = (tier+r())/5;
  const size = .91 + quality*.30 + r()*.07;
  const pigment = randomStream(seed+"/pigment")();
  const pattern = ["lyre","horse","twist","spike","bull","pig","spear"].includes(spec.type);
  const coat = pigment < .0005 ? "Albino" : pigment < .002 ? "Leucistic" :
    pigment < .004 && (spec.type==="cat" || pattern) ? "Melanistic" :
    pigment < .008 && pattern ? "Piebald" : pigment < .02 ? "Pale" : "Natural";
  const genes = {seed, tier, coat, size, age:Math.round(years*(.24+.52*quality+.21*r())),
    kg:Math.round(mass*size**3*(.92+.16*r())), score:Math.round(60+quality*140),
    shade:Math.floor(r()*5)};
  if (length) {
    genes.feature = ["elephant","pig","hippo"].includes(spec.type) ? "Tusk" :
      spec.type==="tall" ? "Ossicone" : "Horn";
    genes.length = Math.round(length*(.67+quality*.72+.17*r()));
    genes.scale = genes.length/length;
    genes.curve = .65+r()*.7;
    genes.symmetry = .85+r()*.15;
  }
  if (spec.type==="mane") {
    genes.mane = .78+quality*.55+r()*.1;
    genes.maneColor = ["#321d15","#5b341a","#945529","#b07938"][Math.floor(r()*4)];
  }
  return genes;
}
export function value(base,g) {
  return base * g.size * (.75+g.score/350) * balance.premiums[g.tier] *
    (g.coat==="Natural" ? 1 : balance.coatPremium);
}
export function describe(g) {
  return [rarities[g.tier],g.coat,g.score+" pts",g.age+" yr",g.kg+" kg",
    g.length && g.feature+" "+g.length+" cm",g.mane && "Mane "+Math.round(g.mane*100)+"%"].filter(Boolean).join(" · ");
}
export function inspect(spec,g,base,advanced) {
  const lines = [spec.name,g.size<1?"Small":g.size<1.12?"Mature":"Large",
    g.score<90?"Standard":g.score<140?"Fine":"Exceptional"];
  if (advanced) lines.push(rarities[g.tier],"≈ "+Math.round(g.age/2)*2+" yr",
    "~"+Math.round(g.kg/5)*5+" kg",g.length && "~"+Math.round(g.length/5)*5+" cm",
    "~"+Math.round(g.score/10)*10+" pts","~"+Math.round(value(base,g)/10)*10+" CR");
  return lines.filter(Boolean).join(" · ");
}
export function validGenes(g) {
  return g && typeof g.seed==="string" && /^[a-f0-9]{32}$/.test(g.seed) &&
    Number.isInteger(g.tier) && g.tier>=0 && g.tier<rarities.length &&
    ["Natural","Pale","Albino","Leucistic","Melanistic","Piebald"].includes(g.coat) &&
    [g.score,g.age,g.kg,g.size,g.shade].every(Number.isFinite) &&
    (g.length===undefined || (Number.isFinite(g.length) && ["Horn","Tusk","Ossicone"].includes(g.feature))) &&
    (g.mane===undefined || Number.isFinite(g.mane));
}
