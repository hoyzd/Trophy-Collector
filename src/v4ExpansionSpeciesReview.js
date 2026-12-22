// Species-specific configuration for independent original model review.
// These are NOT production registry entries. Identity/genetics use the
// same shared population, DNA and grade pipeline when evaluated in QA.
export const expansionSpeciesReview=Object.freeze({
 Pronghorn:Object.freeze({name:"Pronghorn",type:"antelope",size:.96,color:"#bb8c51",speed:9,hostile:false,horn:true,physicalModel:true,reviewOnly:true}),
 Marmot:Object.freeze({name:"Marmot",type:"small",size:.27,color:"#a58451",speed:3,hostile:false,horn:false,physicalModel:true,reviewOnly:true})
});
export const expansionSpeciesReviewTraits=Object.freeze({
 Pronghorn:Object.freeze([51,13,36]),Marmot:Object.freeze([3.2,12])
});
export const expansionSpeciesReviewGroups=Object.freeze({Pronghorn:25,Marmot:6});
