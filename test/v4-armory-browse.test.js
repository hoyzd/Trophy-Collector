import test from "node:test";
import assert from "node:assert/strict";
import {fresh,buy,rifles} from "../src/game.js";
import {browseWeapon,browseGroups,renderBrowse} from "../src/v4ArmoryBrowse.js";
test("catalog browsing preserves career boundaries and never mutates either account",()=>{
 const s=fresh(),a=s.freeHunt;a.credits=20000;a.xp=4000;assert.ok(buy(a,11));
 const before=JSON.stringify(s),groups=browseGroups(a,true);
 assert.deepEqual(groups.flatMap(x=>x.items.map(i=>i.id)).sort((a,b)=>a-b),rifles.map((_,i)=>i));
 assert.equal(groups.find(x=>x.label==="Archery").items.find(x=>x.id===11).status,"Equipped");
 assert.equal(groups.find(x=>x.label==="Collectible").items[0].status,"Field credits");
 assert.equal(browseWeapon("12",true),12);assert.equal(browseWeapon("12",false),null);
 for(const x of ["","01","1.5","Infinity","-1","constructor","999",12])assert.equal(browseWeapon(x,true),null);
 assert.equal(browseGroups(s,false).flatMap(x=>x.items).length,5);
 assert.ok(renderBrowse(a,true,11).includes('value="11" selected'));
 assert.equal(JSON.stringify(s),before);
});
