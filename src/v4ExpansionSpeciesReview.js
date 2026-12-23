// Species-specific configuration for independent original model review.
// These are NOT production registry entries. Identity/genetics use the
// same shared population, DNA and grade pipeline when evaluated in QA.
export const expansionSpeciesReview=Object.freeze({
 "American alligator":Object.freeze({name:"American alligator",type:"croc",size:1.12,color:"#4a5547",speed:3.1,hostile:false,horn:false,physicalModel:true,reviewOnly:true}),
 "Musk ox":Object.freeze({name:"Musk ox",type:"bull",size:1.32,color:"#534137",speed:4.6,hostile:false,horn:true,physicalModel:true,reviewOnly:true}),
 Caribou:Object.freeze({name:"Caribou",type:"deer",size:1.15,color:"#8e7e6c",speed:7,hostile:false,horn:true,physicalModel:true,reviewOnly:true}),
 Pronghorn:Object.freeze({name:"Pronghorn",type:"antelope",size:.96,color:"#bb8c51",speed:9,hostile:false,horn:true,physicalModel:true,reviewOnly:true}),
 "Snowshoe hare":Object.freeze({name:"Snowshoe hare",type:"small",size:.34,color:"#a3845e",speed:5,hostile:false,horn:false,physicalModel:true,reviewOnly:true}),
 "Mountain goat":Object.freeze({name:"Mountain goat",type:"goat",size:1.12,color:"#d7d0bd",speed:6,hostile:false,horn:true,physicalModel:true,reviewOnly:true}),
 "Bighorn sheep":Object.freeze({name:"Bighorn sheep",type:"ram",size:1.02,color:"#806449",speed:6,hostile:false,horn:true,physicalModel:true,reviewOnly:true}),
 Marmot:Object.freeze({name:"Marmot",type:"small",size:.27,color:"#a58451",speed:3,hostile:false,horn:false,physicalModel:true,reviewOnly:true})
});
export const expansionSpeciesReviewTraits=Object.freeze({
 "American alligator":Object.freeze([280,50]),"Musk ox":Object.freeze([360,18,68]),Caribou:Object.freeze([158,15,100]),Pronghorn:Object.freeze([51,13,36]),"Bighorn sheep":Object.freeze([85,15,90]),"Mountain goat":Object.freeze([90,15,24]),"Snowshoe hare":Object.freeze([1.6,6]),Marmot:Object.freeze([3.2,12])
});
export const expansionSpeciesReviewGroups=Object.freeze({"American alligator":4,"Musk ox":30,Caribou:40,Pronghorn:25,"Bighorn sheep":12,"Mountain goat":12,"Snowshoe hare":1,Marmot:6});
