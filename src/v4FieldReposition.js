// Physical repositioning, not wider camera FOV. Scripted hunts and fixed
// stands stay fixed; ground blinds allow only a small lateral shift.
export function lateralLimit({habitat,cover,scripted=false}={}){
 if(!habitat||scripted||cover==="stand")return 0;
 if(cover==="blind")return 2.4;
 return Math.min(15,Math.max(6,habitat.half*.12));
}
export function lateralStep(current,input,dt,{limit,obstacles=[],water=()=>false,z=0}={}){
 if(![current,input,dt,limit,z].every(Number.isFinite)||dt<=0||limit<=0)return current;
 const next=Math.max(-limit,Math.min(limit,current+Math.max(-1,Math.min(1,input))*Math.min(.1,dt)*2.4));
 if(water(next,z)||obstacles.some(o=>{
  const before=Math.hypot(current-o.x,z-o.z),after=Math.hypot(next-o.x,z-o.z);
  return after<o.r+.45&&after<=before;
 }))return current;
 return next;
}

export function farmShiftLimit(plot,habitat,scripted=false){
 if(!plot||!habitat)return 0;
 return lateralLimit({habitat,cover:plot.stand?"stand":plot.blind?"blind":undefined,scripted});
}
