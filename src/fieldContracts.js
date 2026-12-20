// A proof is emitted only by a sustained clear sighting, an actual collection,
// or a settled harvest. Missing facts cannot satisfy a constrained objective.
export function proves(rule, proof) {
  if (!proof || proof.legend || proof.kind !== rule.kind || proof.c !== rule.c ||
      rule.animal !== proof.animal) return false;
  for (const [key, value] of Object.entries(rule)) {
    if (!Object.hasOwn(proof,key)) return false;
    const fact=proof[key];
    if (Array.isArray(value)) {
      if (!value.includes(fact)) return false;
    } else if (value && typeof value==="object") {
      const {min=-Infinity,max=Infinity}=value;
      if (!Number.isFinite(fact) || fact<min || fact>max) return false;
    } else if (value!==fact) return false;
  }
  return true;
}

export function harvestProof(report,animal) {
  return {kind:"harvest",c:report.c,animal,legend:report.legend,
    seed:report.genes.seed,sex:report.genes.sex,age:report.genes.age,
    points:report.genes.metrics?.points,gun:report.gun,shell:report.shell,
    site:report.site,meters:report.distance,hits:report.zones.length};
}

export function makeObserver(contract,submit) {
  let tracking, since, previous;
  return function observe(subject,context,now){
    if (!subject || !subject.record || subject.mode==="down" || !context) {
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
    const proof={kind:"observe",animal:subject.spec.name,seed:g.seed,
      sex:g.sex,age:g.age,points:g.metrics?.points,mode:subject.mode,...context};
    if (contract.rules.some(rule=>proves(rule,proof))) submit(proof);
  };
}

// Count distinct animals or locations within a single outing, never frames.
// The underlying mission is rechecked at settlement. A stale callback cannot pay.
export function fieldSession(contract,settle) {
  const seen=new Set();
  const target=contract.count??1;
  let complete=false;
  function submit(proof) {
    if(complete || !contract.rules.some(rule=>proves(rule,proof)))return;
    const key=proof[contract.distinct??"seed"];
    if(key==null || seen.has(key))return;
    seen.add(key);
    if(seen.size===target)complete=settle(contract);
    return {count:seen.size,target,complete};
  }
  return submit;
}
