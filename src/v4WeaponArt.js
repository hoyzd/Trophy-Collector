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

// Combined tint for the current single-surface prototype artwork, not an
// assertion that separate real-world parts or meshes are present.
export function workshopPalette(look={}){
 const color=x=>Number.isInteger(x)&&x>=0&&x<=0xffffff;
 const stock=look.stock?.color,grip=look.grip?.color;
 if(!color(stock))return color(grip)?grip:null;
 if(!color(grip))return stock;
 const channel=shift=>Math.round(((stock>>shift)&255)*.72+((grip>>shift)&255)*.28);
 return (channel(16)<<16)|(channel(8)<<8)|channel(0);
}
