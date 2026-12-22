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
  [29]:{"name":"Frontier Prairie Sport","role":"Sporting rifle","classId":"ar","catalogGroup":"Sporting rifles","price":3900,"xp":1750,"power":127,"accuracy":50,"mag":4,"cycle":0.31,"reload":1.07,"raise":1.21,"hint":"Open-country collection · Agile game handling","prop":"prairie","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [30]:{"name":"Meridian Willow Fen","role":"Field shotgun","classId":"shotgun","catalogGroup":"Shotguns","price":2150,"xp":850,"power":147,"accuracy":49,"mag":3,"cycle":0.67,"reload":1.14,"raise":1.23,"hint":"Distinct arcade sporting model · Agile handling","prop":"willowfen","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [31]:{"name":"Apex Highmoor","role":"Upland shotgun","classId":"shotgun","catalogGroup":"Shotguns","price":3400,"xp":1600,"power":186,"accuracy":49,"mag":2,"cycle":0.55,"reload":1.41,"raise":0.92,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"highmoor","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [32]:{"name":"Frontier Tidewater","role":"Marsh shotgun","classId":"shotgun","catalogGroup":"Shotguns","price":3700,"xp":1850,"power":164,"accuracy":39,"mag":4,"cycle":0.35,"reload":1.68,"raise":0.94,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"tide","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [33]:{"name":"Meridian Horizon","role":"Sporting pistol","classId":"pistol","catalogGroup":"Handguns","price":2300,"xp":1200,"power":97,"accuracy":43,"mag":5,"cycle":0.46,"reload":1.04,"raise":1.18,"hint":"Distinct arcade sporting model · Agile handling","prop":"horizon","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [34]:{"name":"Apex Canyon","role":"Field revolver","classId":"revolver","catalogGroup":"Handguns","price":3100,"xp":1450,"power":133,"accuracy":43,"mag":5,"cycle":0.77,"reload":1.5,"raise":0.98,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"canyon","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [35]:{"name":"Frontier Pathfinder","role":"Trail revolver","classId":"revolver","catalogGroup":"Handguns","price":1850,"xp":850,"power":92,"accuracy":49,"mag":6,"cycle":0.45,"reload":1.32,"raise":1.24,"hint":"Distinct arcade sporting model · Agile handling","prop":"pathfinder","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [36]:{"name":"Meridian Lookout","role":"Single-shot pistol","classId":"pistol","catalogGroup":"Handguns","price":2900,"xp":1550,"power":119,"accuracy":56,"mag":1,"cycle":0.8,"reload":1.3,"raise":1.04,"hint":"Distinct arcade sporting model · Steady focus","prop":"lookout","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [37]:{"name":"Frontier Mist","role":"Air rifle","classId":"air-rifle","catalogGroup":"Small game","price":1550,"xp":600,"power":58,"accuracy":67,"mag":1,"cycle":0.77,"reload":1.15,"raise":1.25,"hint":"Distinct arcade sporting model · Agile handling","prop":"mist","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [38]:{"name":"Apex Meadow","role":"Air rifle","classId":"air-rifle","catalogGroup":"Small game","price":2650,"xp":1250,"power":82,"accuracy":55,"mag":1,"cycle":0.89,"reload":1.58,"raise":0.95,"hint":"Distinct arcade sporting model · Steady focus","prop":"meadow","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [39]:{"name":"Frontier Pioneer","role":"Muzzleloader","classId":"muzzleloader","catalogGroup":"Heritage sporting","price":2450,"xp":900,"power":163,"accuracy":40,"mag":1,"cycle":0.76,"reload":1.63,"raise":0.88,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"pioneer","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [40]:{"name":"Apex Old Ridge","role":"Muzzleloader","classId":"muzzleloader","catalogGroup":"Heritage sporting","price":3700,"xp":1650,"power":195,"accuracy":35,"mag":1,"cycle":0.9,"reload":1.92,"raise":0.71,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"oldridge","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [41]:{"name":"Meridian Glacier","role":"Straight pull","classId":"straight-pull","catalogGroup":"Specialists","price":4950,"xp":2250,"power":188,"accuracy":53,"mag":3,"cycle":0.61,"reload":1.4,"raise":0.84,"hint":"Distinct arcade sporting model · Steady focus","prop":"glacier","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [42]:{"name":"Frontier Lowland","role":"Straight pull","classId":"straight-pull","catalogGroup":"Specialists","price":2400,"xp":1000,"power":136,"accuracy":51,"mag":4,"cycle":0.43,"reload":1.22,"raise":1.17,"hint":"Distinct arcade sporting model · Agile handling","prop":"lowland","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [43]:{"name":"Apex Foundry","role":"Falling block","classId":"falling-block","catalogGroup":"Heritage sporting","price":4300,"xp":2050,"power":218,"accuracy":49,"mag":1,"cycle":0.78,"reload":1.6,"raise":0.78,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"foundry","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [44]:{"name":"Frontier Timberline","role":"Falling block","classId":"falling-block","catalogGroup":"Heritage sporting","price":1950,"xp":850,"power":134,"accuracy":57,"mag":1,"cycle":0.6,"reload":1.12,"raise":1.22,"hint":"Distinct arcade sporting model · Agile handling","prop":"timberline","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [45]:{"name":"Meridian Grassland","role":"Sporting rifle","classId":"ar","catalogGroup":"Sporting rifles","price":2700,"xp":1150,"power":117,"accuracy":56,"mag":4,"cycle":0.33,"reload":1.04,"raise":1.24,"hint":"Distinct arcade sporting model · Agile handling","prop":"grassland","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [46]:{"name":"Apex Outpost","role":"Sporting rifle","classId":"ar","catalogGroup":"Sporting rifles","price":4650,"xp":2350,"power":185,"accuracy":36,"mag":5,"cycle":0.49,"reload":1.59,"raise":0.85,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"outpost","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [47]:{"name":"Frontier Drift","role":"Sporting rifle","classId":"ar","catalogGroup":"Sporting rifles","price":3450,"xp":1450,"power":142,"accuracy":47,"mag":4,"cycle":0.36,"reload":1.12,"raise":1.12,"hint":"Distinct arcade sporting model · Agile handling","prop":"drift","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [48]:{"name":"Meridian Copper Trail","role":"Field revolver","classId":"revolver","catalogGroup":"Handguns","price":3900,"xp":1950,"power":152,"accuracy":32,"mag":4,"cycle":0.84,"reload":1.45,"raise":0.82,"hint":"Distinct arcade sporting model · Deliberate handling","prop":"copper","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]},
  [49]:{"name":"Apex Crest","role":"Upland shotgun","classId":"shotgun","catalogGroup":"Shotguns","price":4700,"xp":2400,"power":174,"accuracy":58,"mag":2,"cycle":0.5,"reload":1.57,"raise":1.07,"hint":"Distinct arcade sporting model · Steady focus","prop":"crest","upgradeBand":1,"report":"sporting","pressure":[60,60],"fixedSlots":[2,3]}
};
export const fixedSpecialistSlot=(gun,slot)=>specialists[gun]?.fixedSlots?.includes(slot)??false;
