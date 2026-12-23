import {validRequiredLegacySave} from "./v4LegacyRequiredRuntime.js";
import {validDedicatedTrophySave} from "./v4DedicatedTrophySave.js";
import {archeryCatalog,archeryWeapon} from "./v4Archery.js";
import {validFinishes} from "./v4ImmersionKit.js";
import {validAttachments} from "./v4AttachmentInventory.js";
import {validLegacy,careerGoals} from "./v4Legacy.js";
import {catalogue} from "./records.js";
import {validFieldTags} from "./ohioTags.js";
import {validAmmoProfiles} from "./v4AmmoProfiles.js";
import {validSightStyle} from "./v4SightStyle.js";
import {validMounts} from "./supplies.js";
import {locations} from "./farm.js";
import {validTrials} from "./trials.js";
import {shells,validShell} from "./shells.js";
import {specialists,marsh,fixedSpecialistSlot} from "./specialists.js";
import {validSeries,repeater} from "./series.js";
import {validContact} from "./impact.js";
import {deer} from "./reserve.js";
import {validWildlife} from "./population.js";
import { value, validGenes, traits } from "./genetics.js";
import {registeredExpansionRosters} from "./v4ExpansionRoster.js";
import {expansionBuildRegistry} from "./v4ExpansionRegistry.js";
import {validRequiredFieldEvidence,validRequiredFieldConditions} from "./v4RequiredFieldEvidence.js";
import {validHarvestRegion} from "./v4ExpansionHarvestRegion.js";
import { emptyStock, validStock } from "./inventory.js";
import { canPlay } from "./progression.js";
import {readExpansionProgress,validateExpansionArchive} from "./v4ExpansionProgression.js";
// Height scale, coat, silhouette, speed and temperament
export const fauna = `Impala 1 b56737 lyre 6
Gazelle .83 c28947 spike 7
Zebra 1.45 efdfc4 horse 5
Wildebeest 1.4 665950 bull 5 !
Lion 1.18 ce944e mane 7 !
Kudu 1.48 99806b twist 5
Eland 1.6 ac8055 spike 4
Warthog .83 735748 pig 5 !
Giraffe 1.72 e8b16a tall 4
Buffalo 1.58 443b36 bull 5 !
Leopard .84 d39748 cat 8 !
Waterbuck 1.22 827165 lyre 5
Lechwe .97 ac5f31 lyre 6
Hippo 1.44 826057 hippo 4 !
Crocodile 1 596038 croc 5 !
Elephant 2.55 82786f elephant 4 !
Oryx 1.22 d2b493 spear 6
Springbok .82 c88748 lyre 7
Ostrich 1.2 44382f bird 6
Cheetah .92 d99d45 cat 9 !
Rhino 1.63 82776b rhino 5 !
Bongo 1.2 994123 twist 5
Okapi 1.38 562e25 horse 5
Duiker .66 956137 spike 5
Bushpig .88 704334 pig 5 !
Sitatunga 1 785340 twist 5`
  .split("\n")
  .map((row) => {
    let [name, size, color, type, speed, hostile] = row.split(" ");
    return {
      name,
      size: +size,
      color: "#" + color,
      type,
      speed: +speed,
      hostile: !!hostile,
      horn: [
        "lyre",
        "spike",
        "bull",
        "twist",
        "spear",
        "rhino",
        "tall",
      ].includes(type),
    };
  });
export const species=[...fauna,...deer];
export const chapters = [
  "Serengeti",
  "Rift Valley",
  "Okavango Delta",
  "Kalahari Desert",
  "Congo Basin",
  "Congo Basin",
  "Cervid Reserve",
  "Ohio · Big Buck Farm",
];
export const legends = [
  "King of Embers",
  "Iron Crown",
  "Old Thunder",
  "Ghost of the Dunes",
  "Nightfall",
  "Ivory Monarch",
];
export const hunts = [
  [0, 1, 2, 3, 0, 8, 2, 7, 3, 4, 4],
  [5, 0, 6, 7, 8, 10, 5, 3, 6, 9, 9],
  [12, 11, 2, 14, 12, 9, 15, 11, 14, 13, 13],
  [17, 16, 18, 7, 19, 6, 17, 16, 4, 20, 20],
  [23, 21, 24, 25, 22, 10, 23, 9, 21, 24, 10],
  [22, 25, 21, 24, 14, 15, 10, 9, 13, 21, 15],
].flatMap((ids, c) =>
  ids.map((id, i) => {
    const boss = i === 10,
      animal = fauna[id],
      count = boss ? 1 : i === 8 ? 3 : [4, 6, 9].includes(i) ? 2 : 1;
    return {
      id,
      c,
      i,
      n: c * 11 + i,
      animal,
      boss,
      count,
      minimum: !boss && c >= 3 && i === 7 ? 58+c*4 : 0,
      title: boss ? legends[c] : animal.name,
      hp: Math.round(
        (76 + c * 39 + i * 2) * (boss ? 2.45 : animal.hostile ? 1.13 : 1),
      ),
      pay: 300 + 140 * c + i * 25 + (boss ? 1450 : 0),
      time: boss ? 65 : 85 - i * 2,
    };
  }),
);
const legacyRegions=chapters.map((_,c)=>c===7?[deer[0]]:c===6?deer:[...new Set(hunts.filter(h=>h.c===c).map(h=>h.animal))]);
export const regions=[...legacyRegions,...registeredExpansionRosters(expansionBuildRegistry(),species,traits)];
// Preview the actual supporting cast so a mission never downloads an
// entire reserve's collection of rigs. Free Hunt can encounter any resident.
export function bystanders(h){
  if(h.trial||h.band||h.clearLane||h.echo)return h.guests;
  if(h.free||h.c===6||h.c===7)return [];
  const pool=hunts.filter(m=>m.c===h.c&&m.id!==h.id&&(!h.regional||m.animal!==h.animal));
  return [0,1].map(i=>pool[(h.i+i)%pool.length].animal);
}
export const rifles = [
  "Frontier Scout",
  "Savanna Hunter",
  "Expedition Magnum",
  "Phantom Elite",
  "Congo Sovereign",
  "Timber Repeater",
  ...Object.values({...specialists,...archeryCatalog}).map(r=>r.name),
];
export const tiers = ["Starter", "Intermediate", "Advanced", "Endgame"];
export const rifleTiers = [0, 1, 2, 2, 3];
export const prices = [0, 1500, 3400, 5800, 10000];
export const rifleXP = [0, 400, 1200, 2200, 3600];
export const unlocked = (s, g) => !!s.gear[g] ||
  ((specialists[g]||archeryWeapon(g)) ? Array.isArray(s.harvests) && s.xp>=(specialists[g]||archeryWeapon(g)).xp : s.xp>=rifleXP[g]);
const bonuses = [0, 15, 40, 85, 150];
export const trophyXP = genes => bonuses[genes?.tier ?? 0];
export const upgradeStep = [32, 13, 1, 1];
function newAccount() {
  return {
    stock: emptyStock(),
    xp: 0,
    credits: 0,
    gun: 0,
    gear: [[0, 0, 0, 0], null, null, null, null],
  };
}

// Legacy fields stay at the root. Never initialize one account from the other.
export function fresh() {
  return {
    version: 2,
    ...newAccount(),
    next: 0,
    sensitivity: 1,
    reports: [],
    freeHunt: { ...newAccount(), harvests:[] },
  };
}
export function stats(s, g = s.gun, shell=s.shell??"slug") {
  let [p, a, m, q] = s.gear[g] || [0, 0, 0, 0];
  const bow=archeryWeapon(g);
  if(bow)return {power:bow.power+p*upgradeStep[0],accuracy:Math.min(99,bow.accuracy+a*upgradeStep[1]),mag:1,silent:1};
  const model=specialists[g];
  if(model)return {power:model.power+p*upgradeStep[0]+(g===marsh?shells[shell].bonus:0),accuracy:model.accuracy+a*upgradeStep[1],
    mag:model.mag+(fixedSpecialistSlot(g,2)?0:m*upgradeStep[2]),silent:fixedSpecialistSlot(g,3)?0:q};
  if(g===repeater)return {power:142+p*upgradeStep[0],accuracy:32+a*upgradeStep[1],
    mag:7+m*upgradeStep[2],silent:q};
  return {
    power: 100 + 54 * g + p * upgradeStep[0],
    accuracy: 36 + 6 * g + a * upgradeStep[1],
    mag: 3 + g + m * upgradeStep[2],
    silent: q,
  };
}
export function cost(s, g, k) {
  const bow=archeryWeapon(g);
  if (!s.gear[g]) return bow?.price??specialists[g]?.price??prices[g]??Infinity;
  if(bow&&(k===2||k===3)||fixedSpecialistSlot(g,k))return Infinity;
  if (k === undefined) return 0;
  if(g===marsh && k===3)return Infinity;
  return s.gear[g][k] >= (k === 3 ? 1 : 3)
    ? Infinity
    : (k === 3 ? 1050 : 350 * (s.gear[g][k] + 1)) + (bow?.upgradeBand??specialists[g]?.upgradeBand??(g===repeater?1:g)) * 150;
}
export function buy(s, g, k) {
  const price = cost(s, g, k);
  if (!unlocked(s, g) || s.credits < price) return false;
  s.credits -= price;
  if (!s.gear[g]) {
    // Explicit unowned slots survive JSON round trips and later TC redemption.
    while(s.gear.length<g)s.gear.push(null);
    s.gear[g] = [0, 0, 0, 0];
  }
  else if (k !== undefined) s.gear[g][k]++;
  s.gun = g;
  return true;
}
export const ratings = {
  Heart: 120,
  Lungs: 100,
  Neck: 80,
  Abdomen: 50,
  Head: 80,
  Body: 35,
  Horns: 0,
};
export function rate(zone, animal) {
  return zone === "Head" && animal.horn ? "Horns" : zone;
}
export function settle(s, h, shots) {
  if (!canPlay(s.next, h.n, hunts.length) || shots.length !== h.count) return false;
  if (h.minimum && shots.some(hit => !(hit.genes?.score >= h.minimum))) return false;
  let reports = shots.map(({zones, genes, distance,impacts,date,bodyVersion}, i) => {
    zones ??= shots[i];
    let zone = zones.at(-1),
      reward = Math.round(((genes ? value(h.pay,genes) : h.pay) * ratings[zone]) / 100);
    if (genes) return {n:h.n, zones, genes, distance, reward,...(bodyVersion?{bodyVersion}:{}),...(impacts?{impacts,date}:{} )};
    return { n: h.n, zones, reward };
  });
  let credits = reports.reduce((v, r) => v + r.reward, 0),
    xp = h.count * (100 + h.c * 30) + (h.boss ? 300 : 0)
      + reports.reduce((sum, r) => sum + trophyXP(r.genes), 0);
  s.credits += credits;
  s.xp += xp;
  if (s.next === h.n) s.next++;
  s.reports.push(...reports);
  return { credits, xp, reports };
}
export function badges(s) {
  return [
    ["First harvest", s.next > 0],
    ["Dead center", s.reports.some((r) => r.zones.includes("Heart"))],
    ["Big five", new Set(s.reports.map((r) => hunts[r.n].id)).size >= 5],
    ["Collector", s.gear.every(Boolean)],
    ["Legend tracker", s.next >= 11],
    ["Safari master", s.next === 66],
  ];
}
const nat = (x) => Number.isSafeInteger(x) && x >= 0;

function validAccount(s,free=false) {
  return !!s && !(
    !validStock(s.stock) || !validAmmoProfiles(s) || !validFinishes(s,free) || !validAttachments(s,free) || (!free && s.ammoProfiles!==undefined) ||
    ![s.credits, s.xp, s.gun].every(nat) ||
    !Array.isArray(s.gear) || !validMounts(s) ||
    s.gun >= s.gear.length ||
    !s.gear[s.gun] ||
    !s.gear[0] ||
    (s.gear[marsh] && s.gear[marsh][3]!==0) ||
    Object.entries(specialists).some(([id,model])=>s.gear[id]&&model.fixedSlots?.some(slot=>s.gear[id][slot]!==0)) ||
    Object.keys(archeryCatalog).some(id=>s.gear[id]&&(!free||s.gear[id][2]!==0||s.gear[id][3]!==0)) ||
    (s.shell!==undefined && (!free || !s.gear[marsh] || !validShell(s.shell))) ||
    (s.gear.length !== repeater && !(free && s.gear.length>repeater &&
      s.gear.length<=rifles.length && s.gear.at(-1))) ||
    !s.gear.every(
      (g) =>
        g === null ||
        (Array.isArray(g) &&
          g.length === 4 &&
          g.every((x, i) => nat(x) && x <= (i === 3 ? 1 : 3))),
    )
  );
}

function validReport(r){
  if((r?.requiredFieldEvidence!==undefined||r?.requiredFieldConditions!==undefined)&&
    (!validRequiredFieldEvidence(r)||!validRequiredFieldConditions(r.requiredFieldConditions)))return false;
  if(r?.gun===marsh ? !validShell(r.shell) : r?.shell!==undefined)return false;
  if(!r || (r.xp!==undefined&&!nat(r.xp)) || (r.gun!==undefined&&(!nat(r.gun)||!rifles[r.gun])) || r.side!==undefined || (r.nickname!==undefined&&typeof r.nickname!=="string")||
    (r.date!==undefined&&!nat(r.date)))return false;
  const sites=r.cameraSites;
  if(sites!==undefined && (r.c!==7 || r.legend || !Array.isArray(sites) ||
    !sites.length || sites.length>locations.length || new Set(sites).size!==sites.length ||
    !sites.every(site=>Number.isInteger(site)&&Object.hasOwn(locations,site))))return false;
  if(r.impacts===undefined)return true;
  return Array.isArray(r.impacts)&&r.impacts.length===r.zones?.length&&r.impacts.every((hit,i)=>
    hit?.zone===r.zones[i] && validContact(hit));
}

export function restore(raw) {
  const s = JSON.parse(raw);
  if (s.version === 1) {
    s.stock = emptyStock();
    s.freeHunt = newAccount();
    s.version = 2;
  }
  if (!Object.hasOwn(s, "freeHunt")) s.freeHunt = newAccount();
  if (s.freeHunt && !Object.hasOwn(s.freeHunt,"harvests")) s.freeHunt.harvests=[];
  for (const a of [s,s.freeHunt]) {
    if (a?.stock && Object.hasOwn(a.stock,"belt") && Object.hasOwn(a.stock,"clip")) a.stock = {...emptyStock(), ...a.stock};
  }
  if (
    s.version !== 2 ||
    !validAccount(s) ||
    !validAccount(s.freeHunt,true) ||
    ((Object.hasOwn(s,"v4RequiredLegacy")||s.freeHunt.harvests?.some?.(r=>r?.requiredLegacyTrophy!==undefined))&&!validRequiredLegacySave(s,species)) ||
    !readExpansionProgress(s.freeHunt.expansionProgress) ||
    !validateExpansionArchive(s.freeHunt.expansionProgress,s.freeHunt.harvests,species,expansionBuildRegistry()) ||
    !validDedicatedTrophySave(s,species,expansionBuildRegistry()) ||
    !validTrials(s.freeHunt,species,validReport,ratings) ||
    ("wildlife" in s.freeHunt && (!validWildlife(s.freeHunt.wildlife,regions)||
      Object.values(s.freeHunt.wildlife.regions).some(r=>Object.values(r).some(g=>g.some(a=>a.regionalWound&&
        (!rifles[a.regionalWound.gun]||!s.freeHunt.gear[a.regionalWound.gun])))))) ||
    !Array.isArray(s.freeHunt.harvests) || !s.freeHunt.harvests.every(r=>
      validReport(r) && nat(r.id) && species[r.id] && nat(r.c) && (r.c<8?chapters[r.c]:validHarvestRegion(r,regions,species)) && validGenes(r.genes) &&
      (r.c!==7||Number.isInteger(r.site)&&Object.hasOwn(locations,r.site)&&
        (r.requiredLegacyTrophy!==undefined||species[r.id]===deer[0]&&r.genes.version===2&&r.genes.rack===3)) &&
      nat(r.distance) && nat(r.reward) && nat(r.date) && nat(r.gun) && rifles[r.gun] && (!(specialists[r.gun]||archeryWeapon(r.gun)) || s.freeHunt.gear[r.gun]) &&
      Array.isArray(r.zones) && r.zones.every(z=>typeof z==="string"&&Object.hasOwn(ratings,z))) ||
    !validFieldTags(s.freeHunt) ||
    !nat(s.next) || s.next > hunts.length ||
    !validSightStyle(s.sightStyle) ||
    !Number.isFinite(s.sensitivity) ||
    s.sensitivity < 0.3 ||
    s.sensitivity > 2 ||
    !Array.isArray(s.reports) ||
    !s.reports.every(
      (r) =>
        validReport(r) && nat(r.n) &&
        r.n < s.next &&
        nat(r.reward) &&
        (r.genes === undefined || (validGenes(r.genes) && nat(r.distance))) &&
        Array.isArray(r.zones) &&
        r.zones.length &&
        r.zones.every(
          (z) => typeof z === "string" && Object.hasOwn(ratings, z),
        ),
    ) ||
    new Set(s.reports.map((r) => r.n)).size !== s.next || !validSeries(s,species) ||
    Object.values(s.freeHunt.story??{}).some(f=>!f.trophies.every(validReport))
  )
    throw Error("Invalid save");
  if(Object.hasOwn(s.freeHunt,"expansionProgress"))s.freeHunt.expansionProgress=readExpansionProgress(s.freeHunt.expansionProgress);
  if(s.legacy!==undefined){const entries=catalogue(s),goals=careerGoals(entries,species,regions,rifles,e=>e.r.c??hunts[e.r.n]?.c);if(!validLegacy(s,entries,goals))throw Error("Invalid legacy data");}
  return s;
}
export function sway(t, boss, accuracy) {
  const amp = (boss ? 0.042 : 0.005) * (1.04 - accuracy / 100);
  return [Math.sin(t * 2.1) * amp, Math.cos(t * 2.95) * amp * 0.68];
}
export function alarm(a, silent) {
  if (a.mode === "down" || a.mode === "charge" || a.mode === "flee") return;
  a.mode =
    silent && ++a.alert === 1 ? "alert" : a.spec.hostile ? "charge" : "flee";
  a.timer = 4;
}
