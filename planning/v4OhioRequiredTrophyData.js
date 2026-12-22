// Staged canonical Ohio trophy authoring data. Nothing in this module
// grants campaign progression, creates a hunt, or adopts an old trophy.
import {legacyCampaignCatalog,legacyArchiveBinding} from "./v4LegacyCampaignData.js";
import {validGenes} from "../src/genetics.js";
import {formation} from "../src/trophy.js";
import {measureCrownV1} from "../src/v4CrownMeasure.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {compoundBow,archeryWeapon} from "../src/v4Archery.js";
import {validEncounterVersion,validEquipmentClass,sameArchivedData} from "../src/v4ExpansionTrophyIdentity.js";
import {ghostSeed} from "../src/series.js";
import {identity} from "../src/story.js";

const deerGenes={
  "unit": 0.9975925118046303,
  "version": 2,
  "seed": "2c0406161c609a46467a38829c50d231",
  "dna": "8c7194dbcc94f961b9f28cc756f9b121d9e320b620cc8768b0c087683d41d87cbf598610f15f266f83909f9df7d7",
  "sex": "Male",
  "tier": 4,
  "potential": 2,
  "coat": "Natural",
  "size": 0.9975925118046303,
  "age": 7.5,
  "maturity": 1,
  "vigor": 1,
  "health": 0.96,
  "nutrition": 0.98,
  "month": 9,
  "year": 0,
  "kg": 94,
  "frame": 1.0483137254901962,
  "chest": 1.0318445176470588,
  "shade": 1,
  "generatorVersion": 2,
  "score": 229,
  "rack": 3,
  "farmRack": 2,
  "feature": "Antler",
  "stage": "Hard",
  "form": "Typical",
  "branching": 1,
  "symmetry": 0.9245490196078432,
  "girth": 1.2275466107134165,
  "curve": 0.9807843137254902,
  "development": 83.17274589758085,
  "length": 99.2,
  "scale": 1.837037037037037,
  "metrics": {
    "length": 99.2,
    "spread": 75.2,
    "mass": 39.4,
    "points": 9,
    "longest": 34.3,
    "total": 374.2,
    "difference": 38.4,
    "segments": [
      [
        -1,
        "Beam",
        99.2,
        false
      ],
      [
        -1,
        "Brow",
        22.5,
        false
      ],
      [
        -1,
        "Tine",
        31.9,
        false
      ],
      [
        -1,
        "Tine",
        28.4,
        false
      ],
      [
        -1,
        "Tine",
        24.2,
        false
      ],
      [
        1,
        "Beam",
        90.6,
        false
      ],
      [
        1,
        "Brow",
        26.5,
        false
      ],
      [
        1,
        "Tine",
        34.3,
        false
      ],
      [
        1,
        "Tine",
        16.5,
        false
      ]
    ]
  },
  "inside": 69.2,
  "circumferences": 139.4
};
// Pinned from the existing natural generator with life {months:90,month:9,
// sex:"Male",generatorVersion:2,farmRack:2,health:.96,nutrition:.98}.
// The seed, exact phenotype and measurements are immutable candidate data;
// never generate a new specimen when opening/reloading the encounter.
const survivor={
 id:"ohio.the-survivor",region:7,species:"Whitetail",site:4,
 revision:"ohio-survivor-candidate-1",requiredClass:"bow",permittedModels:[compoundBow],
 bodyVersion:"buck-1",reward:1200,xp:220,genes:deerGenes
};
const pending=[
 "actual-healed-arrow-remnant-and-scar-on-articulated-surface",
 "rendered-identification-mark-in-live-glass-and-harvest",
 "actual-crown-geometry-and-hit-recovery-replay",
 "reviewed-high-ridge-dedicated-hunt",
 "verified-compound-bow-equipment-and-affordability",
 "all-prior-required-receipts"
];
const catalog=()=>legacyCampaignCatalog().find(r=>r.id==="ohio");
export function ohioRequiredTrophyDrafts(registry){
 const region=catalog();
 if(!region||!Array.isArray(registry))return null;
 return region.chapters.map(({trophy},i)=>{
  if(i<4){
   // Preserve exact old dedicated-case identity and archive adoption. A
   // legacy special-case art/rig without normal canonical species mapping
   // is not a new full-phenotype required trophy profile.
   return {id:trophy.id,region:7,boardIndex:i,species:trophy.species,
    readiness:"draft",reviewed:false,legacyArchive:legacyArchiveBinding(trophy.id),
    profile:null,blocking:["canonical-special-case-species-model-and-report","exact-dedicated-encounter-review","all-prior-required-receipts"]};
  }
  const spec=registry.find(s=>s.name===survivor.species);
  const profile=JSON.parse(JSON.stringify(survivor));
  if(trophy.id!==profile.id||trophy.species!==profile.species||trophy.requiredClass!==profile.requiredClass||
     !spec||!validOhioSurvivorCandidate(profile,registry))throw Error("Invalid staged Ohio dedicated profile");
  return {id:trophy.id,region:7,boardIndex:4,species:trophy.species,
   readiness:"draft",reviewed:false,legacyArchive:null,profile,markIntent:{
    revision:"healed-mark-candidate-2",kind:"healed-arrow-remnant",surface:"shoulder",
    requirement:"Actual visible articulated skin-surface attachment; no synthetic mark record or animal identity.",
    rendered:false
   },blocking:[...pending]};
 });
}
// This validates the immutable profile data only. Rendered body/mark, launch,
// recovery, archive and campaign approval are deliberately separate gates.
export function validOhioSurvivorCandidate(profile,registry){
 const spec=Array.isArray(registry)?registry.find(s=>s.name==="Whitetail"):null;
 if(!spec||!profile||!sameArchivedData(profile,survivor)||profile.region!==7||
  !validEncounterVersion(profile.revision)||!validEquipmentClass(profile.requiredClass)||
  profile.requiredClass!=="bow"||archeryWeapon(profile.permittedModels[0])?.style!=="compound"||
  currentBodyVersion(spec)!==profile.bodyVersion||!validGenes(profile.genes)||!profile.genes.farmRack||
  profile.genes.seed===ghostSeed||Array.from({length:5},(_,i)=>identity(7,i)).includes(profile.genes.seed)||
  legacyArchiveBinding(profile.id)!==null)return false;
 const parts=formation(spec,profile.genes);
 return parts.length>0&&sameArchivedData(measureCrownV1(parts),profile.genes.metrics);
}
