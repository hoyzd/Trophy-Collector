import {scopeFits} from "./supplies.js";

// Original fictional prop appearance variations. These are art transforms,
// not physical dimensions, mount specifications or optical performance data.
const looks=Object.freeze({
 scope1:Object.freeze({color:0x5a645e,shape:.88}),
 scope2:Object.freeze({color:0x404d55,shape:1.04}),
 scope3:Object.freeze({color:0x55534e,shape:1.13}),
 scope4:Object.freeze({color:0x303c40,shape:1.22}),
 scope5:Object.freeze({color:0x3d4440,shape:1.32})
});
export function opticArt(gun,id){
 return scopeFits(gun,id)&&Object.hasOwn(looks,id)?looks[id]:null;
}
