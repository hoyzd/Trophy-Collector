// Fictional game units. Use camera-local angles so optics and aspect ratio
// never change a pattern. The center pellet is first in contact order.
export const shells={
  slug:{label:"Slug",bonus:0,hint:"Single impact · Precise at distance",pattern:[[0,0]]},
  buck:{label:"Buckshot",bonus:84,hint:"Seven pellets · Strongest up close",
    pattern:[[0,0],...Array.from({length:6},(_,i)=>{
      const angle=i*Math.PI/3;
      return [.016*Math.cos(angle),.016*Math.sin(angle)];
    })]}
};
export const validShell=value=>value==="slug"||value==="buck";

// Trace the entire shell before changing the herd. A pellet cannot pass
// through cover, a trophy or another animal. Resolve each animal only once.
export function groupContacts(pattern,trace){
  const groups=new Map();
  for(const [x,y] of pattern){
    const impact=trace(x,y);
    if(!impact)continue;
    const {actor}=impact;
    if(!groups.has(actor))groups.set(actor,[]);
    groups.get(actor).push(impact);
  }
  return groups;
}

const weight={Heart:1.65,Lungs:1,Neck:.86,Head:1,Horns:1,Abdomen:.64,Body:.41};
export function shellEffect(contacts,pellets){
  // Keep the strongest zone last for the existing harvest rating. A miss
  // contributes nothing, including when other pellets hit nearby wildlife.
  contacts.sort((a,b)=>weight[a.zone]-weight[b.zone]);
  let severity=0,bleed=0;
  for(const {zone} of contacts){
    severity+=weight[zone];
    bleed+=zone==="Horns"?0:zone==="Body"?1.4:weight[zone]*6;
  }
  return {severity:severity/pellets,bleed:bleed/pellets};
}
