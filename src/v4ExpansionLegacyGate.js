import {order} from "./story.js";
// Historic campaign and board records retain their exact entitlements but
// only a verified canonical 40+5 conversion may establish completion.
export function legacyExpansionComplete(state,verifyRequiredCampaign){
 if(!state?.freeHunt||typeof verifyRequiredCampaign!=="function")return false;
 return order.every(slot=>verifyRequiredCampaign(state,slot)===true);
}
