import test from "node:test";
import assert from "node:assert/strict";
import {opticArt} from "../src/v4WeaponArt.js";
test("art variants follow fictional model compatibility, including factory reset",()=>{
 assert.equal(opticArt(0,""),null);
 assert.equal(opticArt(9,"scope1"),null);
 assert.equal(opticArt(8,"scope5"),null);
 assert.equal(opticArt(0,"constructor"),null);
 assert.ok(opticArt(0,"scope1"));
 assert.ok(opticArt(0,"scope5"));
 assert.notDeepEqual(opticArt(0,"scope1"),opticArt(0,"scope5"));
 assert.equal(Object.isFrozen(opticArt(0,"scope1")),true);
});
