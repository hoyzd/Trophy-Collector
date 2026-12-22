// Northern hemisphere seasonal molt is not an inherited rarity reroll.
// Gradual brown-to-white guard hair transition; black ear tips remain.
const monthly=Object.freeze([1,1,.85,.42,.05,0,0,0,.08,.46,.9,1]);
export function snowshoeSeasonalCoat(month){return Number.isInteger(month)&&month>=0&&month<12?monthly[month]:null;}
