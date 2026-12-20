// Region-specific deterministic game weather. The clock is simulated game
// time; a reload does not reroll the current conditions.
const profiles={
 ohio:{states:["Clear","Cloudy","Mist","Rain","Snow"],weights:[.42,.29,.13,.12,.04]},
 reserve:{states:["Clear","Cloudy","Mist","Rain","Snow"],weights:[.35,.26,.12,.13,.14]},
 serengeti:{states:["Clear","Cloudy","Rain","Heat haze"],weights:[.62,.16,.12,.10]},
 "rift-valley":{states:["Clear","Cloudy","Rain","Mist"],weights:[.57,.21,.15,.07]},
 okavango:{states:["Clear","Cloudy","Mist","Rain"],weights:[.40,.22,.15,.23]},
 kalahari:{states:["Clear","Cloudy","Heat haze","Rain"],weights:[.66,.12,.17,.05]},
 "west-congo":{states:["Cloudy","Rain","Mist","Clear"],weights:[.33,.36,.19,.12]},
 "east-congo":{states:["Cloudy","Rain","Mist","Clear"],weights:[.31,.35,.21,.13]}
};
const modifiers={
 Clear:{visibility:1,sound:1,activity:1,trackRetention:1},
 Cloudy:{visibility:.91,sound:.96,activity:1.04,trackRetention:1},
 Mist:{visibility:.60,sound:.89,activity:.94,trackRetention:1.12},
 Rain:{visibility:.68,sound:.65,activity:.79,trackRetention:.52},
 Snow:{visibility:.73,sound:.72,activity:.71,trackRetention:1.25},
 "Heat haze":{visibility:.72,sound:.94,activity:.74,trackRetention:.83}
};
function random(seed){
 let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
 return (h>>>0)/4294967296;
}
function pick(region,seed,slot,season){
 const p=profiles[region],weights=p.weights.map((v,i)=>p.states[i]==="Snow"&&season!=="winter"?0:v);
 let r=random(seed+"/"+region+"/"+slot)*weights.reduce((n,x)=>n+x,0);
 return p.states[weights.findIndex(w=>(r-=w)<0)]??p.states[0];
}
export function regionalWeather(region,seed,seconds,{season="autumn"}={}){
 if(!Object.hasOwn(profiles,region)||typeof seed!=="string"||!seed||
    !Number.isFinite(seconds)||seconds<0)return null;
 const slot=Math.floor(seconds/180),phase=(seconds%180)/180;
 const current=pick(region,seed,slot,season),previous=pick(region,seed,Math.max(0,slot-1),season);
 const transition=Math.min(1,phase*6),a=modifiers[previous],b=modifiers[current];
 const effects=Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*transition]));
 const wind=Math.floor(random(seed+"/"+region+"/wind/"+slot)*8);
 return {weather:current,previous,transition,wind,effects};
}
