// Deliberately arcade-scaled flight in virtual scene units, not real ballistics.
// The hunt renderer sweeps each interval against actual moving scene geometry.
export const gameFlightRange=96;
const durations={compound:.84,crossbow:.62,recurve:.95,longbow:1.04};
export function gameFlight(style){
  if(!Object.hasOwn(durations,style))throw TypeError("Unknown virtual projectile");
  let progress=0,finished=false;
  return Object.freeze({
    step(dt){
      if(!Number.isFinite(dt)||dt<0)throw TypeError("Invalid simulation delta");
      if(finished)return null;
      const from=progress*gameFlightRange;
      progress=Math.min(1,progress+dt/durations[style]);
      const to=progress*gameFlightRange;
      if(progress===1)finished=true;
      return {from,to,finished};
    },
    cancel(){finished=true;},
    get finished(){return finished;}
  });
}
