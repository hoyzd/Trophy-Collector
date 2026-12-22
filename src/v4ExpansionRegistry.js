// Build-time reviewed content only. Never construct review evidence from
// save data, a player's request, or a successful unit check. The empty
// registry intentionally keeps the unfinished expansion inaccessible.
const reviewedRegions=Object.freeze([]);
export function expansionBuildRegistry(){return new Map(reviewedRegions.map(row=>[row.region,JSON.parse(JSON.stringify(row))]));}
