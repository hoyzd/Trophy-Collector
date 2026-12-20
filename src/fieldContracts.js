// Only a sustained clear sighting can emit evidence. Crossing the reticle,
// switching locations or a blocked ray starts observation over.
export function makeObserver(sessionId,submit) {
  let tracking, since, previous;
  return function observe(subject,context,now){
    if (!subject?.record || subject.mode==="down" || !context) {
      tracking=undefined;
      return;
    }
    const key=subject.record.seed+"/"+context.site;
    if (key!==tracking || now-previous>.45) {
      tracking=key;
      since=now;
    }
    previous=now;
    if (now-since<.65) return;
    const g=subject.genes;
    submit({kind:"sighting",sessionId,id:"glass/"+key,species:subject.spec.name,animalId:g.seed,
      sex:g.sex,age:g.age,points:g.metrics?.points,mode:subject.mode,...context});
  };
}
