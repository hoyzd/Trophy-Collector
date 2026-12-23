import {alligatorBodyScore} from "./v4AlligatorReview.js";
import {expansionSpeciesReviewTraits} from "./v4ExpansionSpeciesReview.js";
import {expansionMammalTraits} from "./v4ExpansionMammals.js";
// Game-index weights for actual visible body phenotype, not official trophy
// record measurements. Fur rarity is independently inherited and displayed.
export const mammalScoreWeights=Object.freeze({
 "Mountain lion":Object.freeze([.49,.39,.12]),
 "Black bear":Object.freeze([.78,.07,.15]),
 "Coyote":Object.freeze([.52,.33,.15]),
 "Red fox":Object.freeze([.61,.28,.11]),
 "Snowshoe hare":Object.freeze([.60,.26,.14]),
 Marmot:Object.freeze([.74,.12,.14]),
 Pronghorn:Object.freeze([.58,.29,.13])
});
export function mammalBodyScore(spec,g){
 if(spec?.name==="American alligator")return alligatorBodyScore(g);
 const weights=mammalScoreWeights[spec?.name],ref=(expansionMammalTraits[spec?.name]??expansionSpeciesReviewTraits[spec?.name])?.[0];
 if(!weights||!ref||![g?.kg,g?.size,g?.frame,g?.chest].every(n=>Number.isFinite(n)&&n>0))return null;
 const [mass,length,girth]=weights;
 return Math.round(85*(mass*Math.cbrt(g.kg/ref)**2+length*(g.size*g.frame)**2+girth*(g.size*g.chest)**2));
}
