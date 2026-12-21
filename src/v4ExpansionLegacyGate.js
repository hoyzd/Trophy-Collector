import {order,progress} from "./story.js";
import {hunts} from "./game.js";
// Preserve old campaign receipts and require actual completion of the
// existing eight regional trophy boards before the appended campaign.
export function legacyExpansionComplete(state){
 if(!state?.freeHunt||state.next!==hunts.length)return false;
 return order.every(slot=>progress(state.freeHunt,slot).complete);
}
