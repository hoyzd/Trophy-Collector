// Permanent Free Hunt IDs follow the five career rifles and Timber Repeater.
// These are game balance values. The standard shop ladder stays independent.
export const alder=6, bastion=7;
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
  }
};
