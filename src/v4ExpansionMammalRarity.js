// Measured in CI run 50921016923: 65,536 seeds per species, sex and
// generator revision; only mature individuals count. Integer score cutoffs
// target ~0.5%, 0.05%, 0.01% at maximum legacy preparation.
// Pronghorn/Marmot: separately regenerated full histograms and counts in
// dev/model-intake/review-rarity-report.json; staged review only.
// These are game balance parameters, not real-world record-book scores.
const freezeRows=o=>Object.freeze(Object.fromEntries(Object.entries(o).map(([name,rows])=>[name,Object.freeze(rows.map(r=>r===null?null:Object.freeze(r)))])));
export const mammalLegacyLimits=freezeRows({
 "Mountain lion":[[136,146,151],[108,116,120]],
 "Black bear":[[136,145,149],[108,115,118]],
 "Coyote":[[136,146,152],[108,116,119]],
 "Red fox":[[136,145,151],[108,115,119]],
 "Snowshoe hare":[[136,144,147],[147,156,159]], // staged measured body cohort
 "Mountain goat":[[122,127,129],[114,118,120]], // staged exact geometry cohort
 "Caribou":[[158,170,177],null],
 "Bighorn sheep":[[113,116,117],[116,120,122]], // staged exact geometry cohort
 Pronghorn:[[161,169,172],null],
 Marmot:[[136,145,148],[108,115,118]]
});
export const mammalRevisionLimits=freezeRows({
 "Mountain lion":[[130,142,148],[103,113,118]],
 "Black bear":[[129,141,146],[102,112,116]],
 "Coyote":[[129,142,148],[103,113,118]],
 "Red fox":[[129,141,147],[103,113,116]],
 "Snowshoe hare":[[128,140,145],[139,151,157]], // staged measured body cohort
 "Mountain goat":[[116,120,123],[108,112,115]], // staged exact geometry cohort
 "Caribou":[[146,156,164],null],
 "Bighorn sheep":[[108,112,114],[110,114,117]], // staged exact geometry cohort
 Pronghorn:[[142,155,162],null],
 Marmot:[[129,141,147],[102,112,117]]
});
