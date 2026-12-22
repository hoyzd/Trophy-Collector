// Exact animated review binaries from successful source-intake run 50921636126.
// Stable model revision IDs are independent of the saved species array index.
export const expansionMammalModels=Object.freeze({
 "Mountain lion":Object.freeze({revision:"mountain-lion-1",file:"expansion/mountain-lion-1.glb",sha256:"81d57ac21409c1f0de462889aaf6daa5c282484651e38719a96816cdfed87d38"}),
 "Black bear":Object.freeze({revision:"black-bear-1",file:"expansion/black-bear-1.glb",sha256:"46adb0c0bb71f6f176c5e1f1ece3db9d34166ed55895c4009478d56b6906d049"}),
 Coyote:Object.freeze({revision:"coyote-1",file:"expansion/coyote-1.glb",sha256:"33f55267b84b019343496f5e024f7b23c197501db76df0a86eebb2ed66fd57b1"}),
 "Red fox":Object.freeze({revision:"red-fox-1",file:"expansion/red-fox-1.glb",sha256:"d6a137cec77d801eec262d858cf3724aae163916577550992e91765f39a50c13"})
});
export const expansionMammalShotRig=rig=>Object.values(expansionMammalModels).some(m=>m.revision===rig);
