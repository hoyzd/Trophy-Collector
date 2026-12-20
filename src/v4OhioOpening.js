// Authored opening Ohio chapter, staged until real mission event wiring is ready.
// Stable IDs are separate from display copy and the legacy optional Field series.
export const ohioOpeningChapter = {
  regionId:"ohio", region:7, trophyId:"ohio.copper-king",
  title:"Ruth's field book",
  contracts:[
    {id:"ohio.first-light", title:"First light", guide:"Earl Mercer",
      description:"Ruth always began her field book in the crop field. Glass a whitetail there before taking your rifle out.",
      objective:{protect:["Whitetail"],requirements:[{kind:"sighting",count:1,where:{species:"Whitetail",site:0}}]}},
    {id:"ohio.creek-crossing", title:"Creek crossing", guide:"Mara Bell",
      description:"Check the creek bottom and willow ford for deer. Record both locations without harvesting any deer.",
      objective:{protect:["Whitetail"],requirements:[{kind:"sighting",count:1,where:{species:"Whitetail",site:1}},{kind:"sighting",count:1,where:{species:"Whitetail",site:5}}]}},
    {id:"ohio.first-harvest", title:"Meat for the freezer", guide:"Earl Mercer",
      description:"Recover a whitetail from the farm.",
      objective:{requirements:[{kind:"harvest",count:1,where:{species:"Whitetail"}}]}},
    {id:"ohio.hedgerow", title:"Hedgerow", guide:"Earl Mercer",
      description:"Harvest a buck along the travel corridor.",
      objective:{requirements:[{kind:"harvest",count:1,where:{species:"Whitetail",sex:"Male",site:3}}]}},
    {id:"ohio.far-fence", title:"Far fence", guide:"Mara Bell",
      description:"Recover a deer in the crop field from a recorded distance of at least 100 yards (92 metres in the rounded report).",
      objective:{requirements:[{kind:"harvest",count:1,where:{species:"Whitetail",site:0,minDistanceM:92}}]}},
    {id:"ohio.camera-trail", title:"On the trail", guide:"Mara Bell",
      description:"Follow the same deer on two separate trail cameras, then harvest that animal.",
      objective:{requirements:[{kind:"harvest",count:1,where:{species:"Whitetail",minCameraSites:2}}]}},
    {id:"ohio.old-timber", title:"Old timber", guide:"Earl Mercer",
      description:"Recover a mature whitetail at least five years old.",
      objective:{requirements:[{kind:"harvest",count:1,where:{species:"Whitetail",minAge:5}}]}},
    {id:"ohio.fork-and-beam", title:"Fork and beam", guide:"Earl Mercer",
      description:"Recover a buck with a measured rack of ten points or more. Earl has a different kind of trophy to tell you about afterward.",
      objective:{requirements:[{kind:"harvest",count:1,where:{species:"Whitetail",sex:"Male",minPoints:10}}]}}
  ]
};
