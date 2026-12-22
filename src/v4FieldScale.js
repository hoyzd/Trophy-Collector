// Shared physical view envelope. Local wildlife and vegetation still define
// each site's actual encounter range; do not scale animal bodies or optics.
export const fieldView=Object.freeze({cameraFar:900,skyRadius:780,groundHalf:530,nearMesh:60,farMax:475,halfMax:145});
const legacy=[
 [105,380,.0027],[95,310,.0034],[75,220,.0047],[120,430,.0024],
 [55,135,.0085],[48,105,.011],[85,275,.0038]
];
const base=Object.freeze({
 colorado:[350,105],florida:[165,65],brazil:[115,55],canada:[300,90],
 texas:[375,115],alaska:[395,120],"australian-outback":[420,125],
 montana:[350,105],siberia:[210,75],louisiana:[155,65],
 "new-zealand":[360,110],himalayas:[400,115]
});
export function legacyView(region){
 const p=legacy[region];
 return p?{half:p[0],far:p[1],fog:p[2]}:null;
}
export function expansionView(id,shape,rangeFactor,treeFactor){
 const p=base[id];
 if(!p)return null;
 const cap=shape==="forest"?175:shape==="wetland"?205:fieldView.farMax;
 const far=Math.round(Math.max(75,Math.min(cap,p[0]*rangeFactor)));
 const half=Math.round(Math.min(fieldView.halfMax,Math.max(40,p[1]*Math.sqrt(rangeFactor))));
 const fog=Math.max(.0022,Math.min(.015,(1+.16*Math.max(0,treeFactor-1))/far));
 return {half,far,fog};
}
// Denser geometry near the observer and water; wider mesh farther away.
// A 240-interval plane retains near detail without uniform metre-scale
// tessellation across a kilometre of background.
export function fieldCoordinate(value){
 const a=Math.abs(value),s=Math.sign(value);
 return a<=60?value:s*(60+(a-60)*(fieldView.groundHalf-60)/60);
}
export const visitorExitLimit=profile=>Math.min(fieldView.groundHalf-40,profile.half+38);
