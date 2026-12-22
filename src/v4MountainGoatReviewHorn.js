// Distinct permanent black mountain goat horns; use existing permanent
// geometry and physically measured roots of the exact separate goat donor.
import {permanentReviewHornAxes} from './v4ExpansionMammalShape.js';
import {expansionPermanentPair} from './v4ExpansionPermanentGeometry.js';
const roots=Object.freeze({[-1]:Object.freeze([3.9382155991540104,13.569153467814111,-3.9953529834747314]),[1]:Object.freeze([3.947454319094196,13.480551163355493,3.911111131310463])});
export const mountainGoatReviewAxes=g=>permanentReviewHornAxes('Mountain goat',g);
export function mountainGoatReviewParts(g,onlySide){
 if(g?.mountainGoatHornRevision!==1||!['Male','Female'].includes(g.sex)||![g.age,g.development,g.girth,g.curve,g.symmetry].every(Number.isFinite)||g.development<=0)return [];
 const axes=mountainGoatReviewAxes(g),physical=Object.fromEntries([-1,1].map(side=>[side,roots[side].map((v,i)=>v*axes[i])]));
 const parts=expansionPermanentPair('Mountain goat',g,physical);
 // Annual rings compress toward the base as permanent growth slows.
 const annuli=Array.from({length:Math.min(12,Math.max(0,Math.floor(g.age)-1))},(_,i)=>.12+.74*Math.pow((i+1)/Math.max(1,Math.floor(g.age)),1.55));
 return parts.filter(p=>!onlySide||p.side===onlySide).map(p=>({...p,mountainGoatHornRevision:1,annuli}));
}
export function mountainGoatReviewScore(m){return Math.round(16+96*(m.total+.74*m.mass+.10*m.spread-.25*m.difference)/(24*3.0));}
