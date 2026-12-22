import test from "node:test";
import assert from "node:assert/strict";
import {regions,species,fresh} from "../src/game.js";
import {habitat,expandVisitorCensus,visitor,express,advance,calendar,validWildlife,visitorCompanions,claimCompanion,socialCompanion,collectVerified,retireUnrecovered} from "../src/population.js";
import {disturbVisitor,visitorPressure,visitorPressureValid} from "../src/v4Habitat.js";
import {regionSlot} from "../src/v4RegionSlots.js";
import {expansionSiteWildlifeWeight,expansionResidentAvailable,expansionResidentPartition,expansionEncounterOrder,expansionPreferredSites} from "../src/v4ExpansionEcology.js";
import {expansionMammals} from "../src/v4ExpansionMammals.js";
import {expansionShedLocation,acceptsRegionalShed,retainGroundSheds,validGroundShedCapacity} from "../src/v4ExpansionShedLocation.js";
test("ecology distinguishes Kodiak from mainland and both NZ island groups without cloning species",()=>{
 const alaska=regionSlot("alaska"),nz=regionSlot("new-zealand");
 assert.equal(expansionSiteWildlifeWeight(alaska,"Kodiak bear",0),3);
 assert.equal(expansionSiteWildlifeWeight(alaska,"Kodiak bear",3),0);
 assert.equal(expansionSiteWildlifeWeight(alaska,"Wolverine",5),0);
 assert.equal(expansionSiteWildlifeWeight(alaska,"Black bear",5),0);
 assert.equal(expansionSiteWildlifeWeight(nz,"Sika deer",3),0);
 assert.equal(expansionSiteWildlifeWeight(nz,"Himalayan tahr",5),0);
 assert.equal(expansionSiteWildlifeWeight("colorado","Mule",0),3);
 assert.equal(expansionSiteWildlifeWeight("colorado","Mule deer",0),3);
 assert.equal(expansionSiteWildlifeWeight("himalayas","Black bear",0),0);
 assert.equal(expansionSiteWildlifeWeight("florida","American alligator","0"),0);
 const fox=expansionMammals.find(s=>s.name==="Red fox"),bear=expansionMammals.find(s=>s.name==="Black bear");
 const order=expansionEncounterOrder(alaska,5,[fox,bear],()=>.5);
 assert.deepEqual(order,[fox]);assert.equal(order[0],fox);
});
test("staged population selection does not reroll resident identity or cross island boundaries",()=>{
 const slot=regionSlot("alaska"),fox=expansionMammals.find(s=>s.name==="Red fox");
 const w=habitat({},slot,[fox],"b".repeat(32),false,true);
 assert.ok(expandVisitorCensus(w,slot,[fox]));
 const group=w.regions[slot][fox.name],ids=group.map(r=>r.seed);
 const forbidden=group.find(r=>expansionResidentPartition(slot,fox,r)===1);
 const island=group.find(r=>expansionResidentPartition(slot,fox,r)===0);
 assert.ok(forbidden&&island);
 assert.equal(visitor(w,slot,fox,0,new Set(),()=>.1),undefined); // no validated site
 assert.equal(visitor(w,slot,fox,0,new Set(),()=>.1,r=>r===forbidden,5),undefined);
 const found=visitor(w,slot,fox,0,new Set(),()=>.1,r=>r===island,5);
 assert.equal(found,island);assert.equal(found.seed,island.seed);
 assert.equal(claimCompanion(w,slot,fox,forbidden,new Set(),5),false);
 assert.deepEqual(group.map(r=>r.seed),ids);
 assert.ok(disturbVisitor(w,slot,6,[found]));assert.ok(visitorPressureValid(w));assert.equal(visitorPressure(w,slot),6);
 const candidateRegions=[...regions];candidateRegions[slot]=[fox];
 assert.equal(validWildlife(w,candidateRegions),true);
 assert.equal(validWildlife(w,regions),false); // unregistered production slot
 candidateRegions[slot]=[];assert.equal(validWildlife(w,candidateRegions),false);
});
test("southern regional phenotype changes seasonal expression without advancing age",()=>{
 const elk=species.find(s=>s.name==="Elk"),w=habitat({},6,[elk],"a".repeat(32),false,true);
 const a=w.regions[6].Elk[0],age=express(w,elk,a,6).age;
 const n=express(w,elk,a,6),s=express(w,elk,a,regionSlot("new-zealand"));
 assert.equal(s.age,age);assert.equal(s.seed,n.seed);assert.equal(s.dna,n.dna);
 assert.equal(s.month,(n.month+6)%12);
});
test("staged shed placement belongs to the same resident's viable site, with per-region retention",()=>{
 const elk=species.find(s=>s.name==="Elk"),slot=regionSlot("colorado"),resident={seed:"a".repeat(32),home:0};
 const a=expansionShedLocation(slot,elk,resident,3,-1);
 const b=expansionShedLocation(slot,elk,resident,3,1);
 assert.ok(a&&b);assert.equal(a.site,b.site);assert.notEqual(a.x,b.x);
 assert.deepEqual(a,expansionShedLocation(slot,elk,resident,3,-1));
 assert.ok(expansionPreferredSites(slot,elk).includes(a.site));
 assert.ok(acceptsRegionalShed({...a,species:"Elk"},slot,a.site));
 assert.equal(acceptsRegionalShed({...a,species:"Crocodile"},slot,a.site),false);
 const items=[...Array.from({length:40},(_,i)=>({i})),...Array.from({length:40},(_,i)=>({c:slot,i}))];
 const kept=retainGroundSheds(items);assert.equal(kept.length,64);assert.ok(validGroundShedCapacity(kept));
});
test("solitary adult carnivores only accompany real juveniles, coyotes can group",()=>{
 const bear=expansionMammals.find(s=>s.name==="Black bear"),coyote=expansionMammals.find(s=>s.name==="Coyote");
 const dam={seed:"a",born:0,sex:"Female",herd:0,parents:[]};
 const adult={seed:"b",born:0,sex:"Female",herd:0,parents:[]},cub={seed:"c",born:66,sex:"Female",herd:0,parents:["a"]};
 assert.equal(socialCompanion(bear,dam,adult,72,6),false);
 assert.equal(socialCompanion(bear,dam,cub,72,6),true);
 assert.equal(socialCompanion(coyote,dam,adult,72,6),true);
});

test("regional shed collection restores the exact ground object on a failed save",()=>{
 const item={c:8,site:0,genes:{seed:"abc"},season:3,side:-1},w={ground:[item],sheds:[]};
 assert.equal(collectVerified(w,item,()=>false,123),false);
 assert.equal(w.ground[0],item);assert.equal(w.sheds.length,0);
 assert.equal(collectVerified(w,item,()=>{throw Error("save failure")},123),false);
 assert.equal(w.ground[0],item);assert.equal(w.sheds.length,0);
 assert.equal(collectVerified(w,item,()=>true,123),"Shed collected");
 assert.equal(w.ground.length,0);assert.equal(w.sheds.length,1);
 assert.equal(collectVerified(w,item,()=>true,124),false);
});

test("unrecovered expansion residents retire once without harvest or cloned identity",()=>{
 const slot=regionSlot("colorado"),elk=species.find(s=>s.name==="Elk");
 const w=habitat({},slot,[elk],"e".repeat(32),false,true);
 assert.ok(expandVisitorCensus(w,slot,[elk]));
 const group=w.regions[slot].Elk,record=group[0],before=group.length;
 assert.equal(retireUnrecovered(w,slot,elk,{...record}),false);
 assert.equal(retireUnrecovered(w,0,elk,record),false);
 assert.equal(retireUnrecovered(w,slot,elk,record),true);
 assert.equal(group.length,before-1);
 assert.equal(retireUnrecovered(w,slot,elk,record),false);
 const candidateRegions=[...regions];candidateRegions[slot]=[elk];
 assert.equal(validWildlife(w,candidateRegions),true);
});
