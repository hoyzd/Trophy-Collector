// Measured in CI run 50921016923: 65,536 seeds per species, sex and
// generator revision; only mature individuals count. Integer score cutoffs
// target ~0.5%, 0.05%, 0.01% at maximum legacy preparation.
// These are game balance parameters, not real-world record-book scores.
const freezeRows=o=>Object.freeze(Object.fromEntries(Object.entries(o).map(([name,rows])=>[name,Object.freeze(rows.map(r=>Object.freeze(r)))])));
export const mammalLegacyLimits=freezeRows({
 "Mountain lion":[[136,146,151],[108,116,120]],
 "Black bear":[[136,145,149],[108,115,118]],
 "Coyote":[[136,146,152],[108,116,119]],
 "Red fox":[[136,145,151],[108,115,119]]
});
export const mammalRevisionLimits=freezeRows({
 "Mountain lion":[[130,142,148],[103,113,118]],
 "Black bear":[[129,141,146],[102,112,116]],
 "Coyote":[[129,142,148],[103,113,118]],
 "Red fox":[[129,141,147],[103,113,116]]
});
