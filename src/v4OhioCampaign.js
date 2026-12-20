import {ohioOpeningChapter} from "./v4OhioOpening.js";
import {SURVIVOR_ARROW_EVIDENCE} from "./v4LegendDefinitions.js";
// Staged content; not advertised by the live atlas until all event hooks and
// the Survivor's dedicated encounter, including archery, are playable.
const make=(id,title,guide,description,requirements,protect)=>({
 id:"ohio."+id,title,guide,description,objective:{requirements,...(protect?{protect}: {})}
});
const deer="Whitetail",earl="Earl Mercer",mara="Mara Bell";
const req=(kind,where={},count=1,distinctBy)=>({kind,count,where:{species:deer,...where},...(distinctBy?{distinctBy}:{})});
const sight=(where={},count=1,distinctBy)=>req("sighting",where,count,distinctBy);
const harvest=(where={},count=1)=>req("harvest",where,count);
const track=where=>req("track",where);
const shed=where=>req("shed",where);
const safe=[deer];
const chapters=[
 ohioOpeningChapter,
 {title:"The missing lamb",trophyId:"ohio.scragg",contracts:[
  make("fence-check","Fence check",earl,"Glass a deer near the travel corridor without taking a shot.",[sight({site:3})],safe),
  make("ridge-watch","Ridge watch",mara,"Identify two individual deer on the high ridge.",[sight({site:4},2,"animalId")],safe),
  make("mud-print","Mud print",mara,"Record a whitetail track in the creek bottom.",[track({site:1})],safe),
  make("last-light","Last light",earl,"Identify a deer from 4 PM onward at the feeding area.",[sight({site:2,minHour:16})],safe),
  make("corridor-pair","Corridor pair",mara,"Recover two different deer in the travel corridor.",[harvest({site:3},2)]),
  make("close-cover","Close cover",earl,"Recover a deer at 60 metres or less in the creek bottom.",[harvest({site:1,maxDistanceM:60})]),
  make("feeding-doe","Feeding doe",earl,"Recover a doe at the feeding area.",[harvest({site:2,sex:"Female"})]),
  make("camera-ridge","Camera ridge",mara,"Recover a ridge deer previously recorded by two distinct cameras.",[harvest({site:4,minCameraSites:2})])
 ]},
 {title:"A second shadow",trophyId:"ohio.silver-streak",contracts:[
  make("ford-watch","Ford watch",mara,"Identify a whitetail at Willow Ford without harvesting.",[sight({site:5})],safe),
  make("morning-mist","Morning mist",mara,"Identify a deer in mist between 6 and 10 AM.",[sight({weather:"Mist",minHour:6,maxHour:10})],safe),
  make("creek-shed","Creek shed",earl,"Find and record a whitetail shed in the creek bottom.",[shed({site:1})],safe),
  make("three-trails","Three trails",mara,"Record whitetail tracks at three distinct sites.",[req("track",{},3,"site")],safe),
  make("light-rack","Young timber",earl,"Recover a buck aged two to four years.",[harvest({sex:"Male",minAge:2,maxAge:4})]),
  make("one-recovery","One clean recovery",mara,"Recover a whitetail with no more than one registered impact.",[harvest({maxHits:1})]),
  make("bank-and-field","Bank and field",earl,"Recover one deer at the ford and one in the crop field.",[harvest({site:5}),harvest({site:0})]),
  make("clear-glass","Clear glass",mara,"Identify a buck and a doe in clear weather.",[sight({sex:"Male",weather:"Clear"}),sight({sex:"Female",weather:"Clear"})],safe)
 ]},
 {title:"High water",trophyId:"ohio.the-plow",contracts:[
  make("feed-survey","Feed survey",earl,"Identify three different deer at the feeding area.",[sight({site:2},3,"animalId")],safe),
  make("ridge-shed","Ridge shed",mara,"Record a shed antler on the ridge.",[shed({site:4})],safe),
  make("heavy-timber","Heavy timber",earl,"Recover a whitetail weighing at least 75 kilograms.",[harvest({minWeightKg:75})]),
  make("long-look","Long look",mara,"Identify a deer at least 100 metres away.",[sight({minDistanceM:100})],safe),
  make("hard-antler","Hard antler",earl,"Recover a buck with hard antlers.",[harvest({sex:"Male",stage:"Hard"})]),
  make("crossing-tracks","Crossing tracks",mara,"Record tracks at both the ford and travel corridor.",[track({site:5}),track({site:3})],safe),
  make("field-pair","Field pair",earl,"Recover two different whitetails in the crop field.",[harvest({site:0},2)]),
  make("clouded-ridge","Clouded ridge",mara,"Identify a deer on the high ridge under cloudy skies.",[sight({site:4,weather:"Cloudy"})],safe)
 ]},
 {title:"The broken arrow",trophyId:"ohio.the-survivor",contracts:[
  make("six-views","Six views",mara,"Identify whitetails at all six farm locations.",[sight({},6,"site")],safe),
  make("old-buck-watch","Old buck watch",earl,"Identify a male deer at least five years old.",[sight({sex:"Male",minAge:5})],safe),
  make("paired-sheds","Paired evidence",mara,"Record two distinct shed finds anywhere on the farm.",[req("shed",{},2,"evidenceId")],safe),
  make("short-window","Short window",earl,"Recover a whitetail in the travel corridor within 45 metres.",[harvest({site:3,maxDistanceM:45})]),
  make("natural-rack","Natural rack",mara,"Recover a typical buck with at least eight points.",[harvest({sex:"Male",form:"Typical",minPoints:8})]),
  make("evening-crossing","Evening crossing",earl,"Identify a deer after 4 PM at the creek bottom.",[sight({site:1,minHour:16})],safe),
  make("three-cameras","Three cameras",mara,"Recover a deer recorded on three distinct trail cameras.",[harvest({minCameraSites:3})]),
  make("earls-last-page","Earl's last page",earl,"Inspect the broken-arrow evidence during the investigation. Leave wildlife untouched.",[{kind:"evidence",count:1,where:{evidenceId:SURVIVOR_ARROW_EVIDENCE}}],safe)
 ]}
];
export const ohioChapters=chapters;
export const ohioRegionDefinition={id:"ohio",gates:chapters.map(c=>({contracts:c.contracts.map(x=>x.id),trophy:c.trophyId}))};
export const ohioMissionCatalog=chapters.flatMap(c=>c.contracts.map(x=>({...x,regionId:"ohio",region:7})));
// Preserve legacy White Ghost as an archive/optional pursuit, not a required V4 gate.
export const ohioOptionalLegends=["ohio.white-ghost","ohio.the-protector"];
