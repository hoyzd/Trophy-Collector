// Permanent Free Hunt IDs follow the five career rifles and Timber Repeater.
// These are game balance values. The standard shop ladder stays independent.
export const alder=6, bastion=7, marsh=8, ranchLever=13, twinSporting=14;
export const specialists={
  [alder]:{
    name:"Alder .22 WMR",role:"Rimfire",price:950,xp:270,
    power:78,accuracy:57,mag:6,upgradeBand:0,
    cycle:.41,reload:.79,raise:1.35,report:"rimfire",pressure:[24,7],
    hint:"Low disturbance · Quick handling · Light game",
    contract:"Grass whispers",region:0,targets:["Gazelle"],award:2,oneHit:true,
    goal:"Harvest a gazelle with one recorded hit in Serengeti Free Hunt.",
  },
  [bastion]:{
    name:"Bastion .416",role:"Dangerous game",price:4600,xp:1800,
    power:284,accuracy:37,mag:2,upgradeBand:2,
    cycle:.88,reload:1.32,raise:.76,report:"heavy",pressure:[83,22],
    hint:"Heavy recoil · Slow bolt · High disturbance",
    contract:"Black river",region:2,targets:["Buffalo","Hippo"],award:3,
    goal:"Collect both buffalo and hippo in Okavango Free Hunt.",
  },
  [marsh]:{
    name:"Marsh 12",role:"12 gauge · Semi-auto",price:2150,xp:810,
    power:182,accuracy:42,mag:4,upgradeBand:1,
    cycle:.32,reload:1.18,raise:1.12,report:"sporting",pressure:[67],
    hint:"Fast cycling · Slug or buckshot",
    contract:"Two loads",region:3,targets:["Springbok","Oryx"],award:3,
    loads:{Springbok:"buck",Oryx:"slug"},
    goal:"Kalahari Free Hunt · Springbok with buckshot and oryx with a slug.",
  },
  // Separate game credits option: original collectible remains earned.
  [ranchLever]:{
    name:"Meridian Ranch",role:"Lever action",price:1950,xp:650,
    power:140,accuracy:34,mag:6,upgradeBand:1,
    cycle:.36,reload:1.42,raise:1,report:"sporting",pressure:[58,12],
    hint:"Traditional sporting collection · Credits purchase"
  },
  [twinSporting]:{
    name:"Apex Twin",role:"Double rifle",price:3250,xp:1200,
    power:208,accuracy:36,mag:2,upgradeBand:2,
    cycle:.32,reload:1.55,raise:.85,report:"sporting",pressure:[70,70],
    fixedSlots:[2,3],hint:"Two-shot game class · Distinct reload presentation"
  },
  [15]:{"name":"Meridian Heritage","role":"Muzzleloader","classId":"muzzleloader","prop":"heritage","catalogGroup":"Heritage sporting","price":1750,"xp":550,"power":142,"accuracy":34,"mag":1,"upgradeBand":1,"cycle":0.55,"reload":1.2,"raise":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3],"hint":"Single-shot heritage challenge · Reload after each use"},
  [16]:{"name":"Frontier Compact","role":"Pistol","classId":"pistol","prop":"compact","catalogGroup":"Handguns","price":1450,"xp":600,"power":88,"accuracy":48,"mag":5,"upgradeBand":1,"cycle":0.55,"reload":1.2,"raise":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3],"hint":"Compact sporting challenge · Fixed game capacity"},
  [17]:{"name":"Apex Trail","role":"Revolver","classId":"revolver","prop":"wheel","catalogGroup":"Handguns","price":2400,"xp":1100,"power":115,"accuracy":37,"mag":6,"upgradeBand":1,"cycle":0.55,"reload":1.2,"raise":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3],"hint":"Traditional handgun collection · Fixed game capacity"},
  [18]:{"name":"Frontier Whisper","role":"Air rifle","classId":"air-rifle","prop":"air","catalogGroup":"Small game","price":1150,"xp":450,"power":64,"accuracy":58,"mag":1,"upgradeBand":1,"cycle":0.55,"reload":1.2,"raise":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3],"hint":"Small-game challenge · Single-shot"},
  [19]:{"name":"Meridian Traverse","role":"Straight pull","classId":"straight-pull","prop":"straight","catalogGroup":"Specialists","price":2800,"xp":1200,"power":162,"accuracy":44,"mag":4,"upgradeBand":1,"cycle":0.55,"reload":1.2,"raise":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3],"hint":"Expedition collection · Fixed game capacity"},
  [20]:{"name":"Meridian Heritage Block","role":"Falling block","classId":"falling-block","prop":"block","catalogGroup":"Heritage sporting","price":2600,"xp":1200,"power":186,"accuracy":43,"mag":1,"upgradeBand":1,"cycle":0.55,"reload":1.2,"raise":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3],"hint":"Single-shot sporting challenge"},
  [21]:{"name":"Apex Field Sport","role":"AR sporting","classId":"ar","prop":"sport","catalogGroup":"Sporting rifles","price":3100,"xp":1350,"power":155,"accuracy":42,"mag":5,"upgradeBand":1,"cycle":0.55,"reload":1.2,"raise":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3],"hint":"Modern sporting collection · Fixed game capacity"},
  [22]:{"name":"Meridian Reed","role":"Pump shotgun","classId":"shotgun","prop":"reed","catalogGroup":"Shotguns","price":1850,"xp":800,"power":150,"accuracy":38,"mag":3,"cycle":0.62,"reload":1.21,"raise":1.08,"hint":"Steady field handling · Fixed game load","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [23]:{"name":"Apex Upland","role":"Over-under shotgun","classId":"shotgun","prop":"upland","catalogGroup":"Shotguns","price":2250,"xp":1100,"power":165,"accuracy":45,"mag":2,"cycle":0.47,"reload":1.37,"raise":1.19,"hint":"Light sporting challenge · Two game shots","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [24]:{"name":"Frontier Solo","role":"Single-shot pistol","classId":"pistol","prop":"solo","catalogGroup":"Handguns","price":1250,"xp":500,"power":92,"accuracy":52,"mag":1,"cycle":0.69,"reload":1.08,"raise":1.28,"hint":"Compact precision challenge · One game shot","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [25]:{"name":"Apex Marshguard","role":"Field shotgun","classId":"shotgun","catalogGroup":"Shotguns","price":2800,"xp":1400,"power":173,"accuracy":36,"mag":3,"cycle":0.46,"reload":1.44,"raise":0.91,"hint":"Wetland sporting game · Deliberate handling","prop":"marshguard","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [26]:{"name":"Meridian Ridge Air","role":"Air rifle","classId":"air-rifle","catalogGroup":"Small game","price":1800,"xp":850,"power":71,"accuracy":65,"mag":1,"cycle":0.81,"reload":1.46,"raise":1.12,"hint":"Patient small-game challenge · Precision game bonus","prop":"ridgeair","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [27]:{"name":"Frontier Ridge Compact","role":"Sporting pistol","classId":"pistol","catalogGroup":"Handguns","price":2000,"xp":1000,"power":81,"accuracy":55,"mag":4,"cycle":0.38,"reload":0.93,"raise":1.38,"hint":"Light game collection · Responsive camera handling","prop":"ridgecompact","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [28]:{"name":"Apex Summit","role":"Straight pull","classId":"straight-pull","catalogGroup":"Specialists","price":4300,"xp":2000,"power":178,"accuracy":56,"mag":3,"cycle":0.49,"reload":1.58,"raise":0.78,"hint":"Mountain collection · Steady aim and slower transitions","prop":"summit","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [29]:{"name":"Frontier Prairie Sport","role":"Sporting rifle","classId":"ar","catalogGroup":"Sporting rifles","price":3900,"xp":1750,"power":127,"accuracy":50,"mag":4,"cycle":0.31,"reload":1.07,"raise":1.21,"hint":"Open-country collection · Agile game handling","prop":"prairie","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]}
};
export const fixedSpecialistSlot=(gun,slot)=>specialists[gun]?.fixedSlots?.includes(slot)??false;
