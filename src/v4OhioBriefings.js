// Authored continuation briefings and provisional field-credit rewards.
// These do not unlock contracts until their actual mechanics and trophy are verified.
const rows=[
 ["fence-check",3,120,"One of the lambs never made it back. Before I blame anything, check the trail where the fence is down.","Deer still cross there. Whatever came through left a second trail."],
 ["ridge-watch",4,145,"Two deer on that ridge can look like one in the trees. Keep a separate count for each.","Good. That leaves the lone set of prints near the fence unexplained."],
 ["mud-print",1,135,"The creek held the night's tracks. Identify a real deer print, not a ripple or a patch of mud.","That's a deer track. The smaller paw marks belong to something else."],
 ["last-light",2,150,"Watch the feed pile after four. I want to know whether the herd still comes in before dark.","They're coming later. Something has made them cautious."],
 ["corridor-pair",3,190,"The freezer is nearly empty. Recover two deer from the corridor, not just two hits.","Two recoveries recorded. Thank you for checking the whole trail."],
 ["close-cover",1,155,"Take your time in the creek bottom. The trees make a closer recovery easier to verify.","The range is in the book. That was a short, clear window."],
 ["feeding-doe",2,165,"A doe has been stripping the feed. Leave the bucks for the survey and bring in a doe.","That settles the count at the pile."],
 ["camera-ridge",4,210,"We've got cameras on the farm. Match the recovered ridge deer to visits on two different cameras.","The route matches. Mara can follow the other trail now."],
 ["ford-watch",5,145,"Check Willow Ford. Don't disturb the deer while we work out where that shadow crosses.","The ford is still active. Keep that location in mind."],
 ["morning-mist",1,165,"Mist settles over the low ground in the morning. Identify a deer before ten without firing.","Even with the mist, you've confirmed a crossing."],
 ["creek-shed",1,175,"Last winter a buck dropped an antler below the bank. Search the creek bottom.","A recovered shed, not a guess. I'll compare it with the old entries."],
 ["three-trails",3,200,"Record deer tracks at three different places. A single clearing cannot tell us the whole route.","Three sites. The pattern is finally taking shape."],
 ["light-rack",0,185,"The herd has changed since last year. Recover a buck aged two to four so we can update the records.","The age fits our field notes. I'll update the herd count."],
 ["one-recovery",2,190,"One confirmed recovery is all I need. Record no more than a single impact.","The report is clean and complete. That's what matters."],
 ["bank-and-field",5,230,"The ford and crop field serve different parts of the herd. Recover one deer from each.","Both locations accounted for. The bank is quiet again."],
 ["clear-glass",0,175,"When the skies clear, identify a buck and a doe. No shooting during the count.","Two different observations. We can separate the routes now."],
 ["feed-survey",2,175,"Something has been turning up the feeding ground. Count three different deer before we investigate.","Three deer logged. The deeper marks don't match their feet."],
 ["ridge-shed",4,180,"Search the high ridge for a shed. The runoff has shifted a lot of debris up there.","That antler will help us identify the animals using the ridge."],
 ["heavy-timber",3,205,"We need a measured recovery of at least seventy-five kilograms for the herd record.","Weight recorded. Don't let an estimated number replace the scale."],
 ["long-look",4,170,"Look across the open ridge and identify a deer at a hundred metres or farther.","That's a useful long-distance observation. We'll keep the close cover separate."],
 ["hard-antler",0,205,"Wait for a buck carrying hard antlers. A velvet rack isn't the same seasonal record.","Hard antlers confirmed. The season's entry is complete."],
 ["crossing-tracks",5,210,"Check the ford and the travel corridor for separate deer tracks.","Both crossings have evidence. The heavy disturbance points away from them."],
 ["field-pair",0,230,"Recover two different deer in the crop field. Keep each recovery separate in the ledger.","Both field recoveries are recorded."],
 ["clouded-ridge",4,185,"Under cloudy skies, glass a deer on the ridge. I want an undisturbed observation.","That gives us the final ridge entry. The heavier animal needs a separate hunt."],
 ["six-views",0,225,"Before the last hunt, I want every farm viewpoint checked. Identify deer at all six locations.","Every viewpoint accounted for. The old route makes more sense now."],
 ["old-buck-watch",3,205,"There is an old buck I haven't forgotten. Identify a male at least five years old; do not shoot.","An older buck confirmed. I need to tell you what happened on that ridge."],
 ["paired-sheds",1,215,"Find two distinct sheds anywhere on the farm. Each recovered side tells its own story.","Both finds are recorded. Keep the measurements with their original animals."],
 ["short-window",3,205,"Recover a deer inside forty-five metres in the corridor. Keep the distance honest.","The short-range recovery is recorded. Distance matters for the last hunt."],
 ["natural-rack",4,230,"Recover a typical buck carrying at least eight measurable points.","That's a proper measured record. No need to inflate the estimate."],
 ["evening-crossing",1,195,"Watch the creek bottom after four. Don't disturb the deer on their evening route.","You've confirmed the evening crossing. I've seen him take that route before."],
 ["three-cameras",4,260,"Follow a deer through three distinct camera sites, then match the recovered animal to those visits.","Three cameras, one identity. I can trust that route."],
 ["earls-last-page",3,200,"There is one last page in my field book. Look for the broken-arrow evidence before we talk about the final hunt.","You found it. The next hunt is personal, but it needs the right equipment."]
];
export const ohioContinuationBriefings=Object.freeze(Object.fromEntries(rows.map(([id,site,reward,intro,after])=>[
 "ohio."+id,Object.freeze({site,reward,xp:40,intro,after})
])));
