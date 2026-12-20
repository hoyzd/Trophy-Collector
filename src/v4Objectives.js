// V4 field objective evaluation. Inputs are trusted, mission-scoped events
// produced by the game, never UI selections or a player's lifetime history.
// This module does not grant rewards or change a save.
const kinds = new Set(["harvest", "sighting", "shed", "track", "evidence"]);
const finite = n => typeof n === "number" && Number.isFinite(n);
const id = x => typeof x === "string" && x.length > 0;
const nonnegative = n => finite(n) && n >= 0;
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const filters = {
  mode:id,hits:natural,sites:v=>Array.isArray(v)&&v.length>0&&Array.from(v).every(natural),
  species:id,sex:id,site:natural,weapon:natural,coat:id,stage:id,form:id,weather:id,
  evidenceId:id,minAge:nonnegative,maxAge:nonnegative,minPoints:natural,minScore:nonnegative,
  minWeightKg:nonnegative,minDistanceM:nonnegative,maxDistanceM:nonnegative,
  minCameraSites:natural,maxHits:natural,minHour:n=>nonnegative(n)&&n<24,maxHour:n=>nonnegative(n)&&n<=24
};
const distinctFields = new Set(["animalId", "site", "species", "evidenceId"]);

export function validObjective(objective) {
  if (!objective || (objective.any!==undefined && typeof objective.any!=='boolean') || !Array.isArray(objective.requirements) || !objective.requirements.length ||
      (objective.protect !== undefined && (!Array.isArray(objective.protect) ||
        !Array.from(objective.protect).every(id)))) return false;
  return Array.from(objective.requirements).every(r => {
    if (!r || !kinds.has(r.kind) || !Number.isSafeInteger(r.count) || r.count < 1 ||
        (r.distinctBy !== undefined && !distinctFields.has(r.distinctBy))) return false;
    const where = r.where ?? {};
    if (typeof where !== "object" || Array.isArray(where) ||
        !Object.entries(where).every(([key, value]) =>
          Object.hasOwn(filters, key) && filters[key](value))) return false;
    return [["minDistanceM","maxDistanceM"],["minAge","maxAge"],["minHour","maxHour"]].every(([min,max])=>
      where[min]===undefined||where[max]===undefined||where[min]<=where[max]);
  });
}

export function matches(event, where) {
  if(where.sites&&!where.sites.includes(event.site))return false;
  for (const key of ["mode","hits","species","sex","site","weapon","coat","stage","form","weather","evidenceId"]) {
    if (where[key] !== undefined && event[key] !== where[key]) return false;
  }
  for (const [key, field] of [["minAge","age"],["minPoints","points"],
    ["minScore","score"],["minDistanceM","distanceM"],["minWeightKg","weightKg"],["minHour","hour"]]) {
    if (where[key] !== undefined && (!nonnegative(event[field]) || event[field] < where[key])) return false;
  }
  for(const [key,field] of [["maxDistanceM","distanceM"],["maxAge","age"],["maxHour","hour"],["maxHits","hits"]]){
    if(where[key]!==undefined&&(!nonnegative(event[field])||event[field]>where[key]))return false;
  }
  if (where.minCameraSites !== undefined) {
    const sites = Array.isArray(event.cameraSites) ?
      new Set(event.cameraSites.filter(s => Number.isSafeInteger(s) && s >= 0)) : new Set();
    if (sites.size < where.minCameraSites) return false;
  }
  return true;
}

export function evaluateObjective(objective, session) {
  if (!validObjective(objective) || !session || !id(session.id) ||
      !Number.isSafeInteger(session.region) || !Array.isArray(session.events)) return null;
  // Duplicated event IDs are ambiguous: reject the session rather than
  // double-count or select whichever copy happens to appear first.
  const seen = new Set(), events = [];
  for (const e of session.events) {
    if (!e || e.sessionId !== session.id || e.region !== session.region) continue;
    if (!id(e.id) || seen.has(e.id) || !kinds.has(e.kind)) return null;
    seen.add(e.id);
    // A harvest requires a stable animal identity, even for a count-only task.
    if (e.kind === "harvest" && !id(e.animalId)) return null;
    events.push(e);
  }
  const harvests = events.filter(e => e.kind === "harvest");
  if (new Set(harvests.map(e => e.animalId)).size !== harvests.length) return null;
  const failed = harvests.some(e => (objective.protect ?? []).includes(e.species) || e.protected === true);
  const requirements = objective.requirements.map(r => {
    const matching = events.filter(e => e.kind === r.kind && matches(e, r.where ?? {}));
    const values = r.distinctBy ? matching.map(e => e[r.distinctBy]).filter(v =>
      id(v) || Number.isSafeInteger(v)) : null;
    const completed = Math.min(r.count, values ? new Set(values).size : matching.length);
    return {completed, target: r.count, complete: completed === r.count};
  });
  return {failed, requirements, complete: !failed && (objective.any ? requirements.some(r=>r.complete) : requirements.every(r=>r.complete))};
}

// Convert a confirmed existing Free Hunt report into the evaluator's event.
// Keep real stored measurements and units; missing legacy traits stay unknown.
export function harvestEvent(report, species, sessionId, eventId) {
  const genes = report?.genes;
  if (!report || !id(sessionId) || !id(eventId) || !id(genes?.seed) ||
      !id(species?.[report.id]?.name) || !Number.isSafeInteger(report.c) ||
      report.legend !== undefined) return null;
  return {kind:"harvest", id:eventId, sessionId, region:report.c,
    animalId:genes.seed, species:species[report.id].name, sex:genes.sex,
    age:genes.age, points:genes.metrics?.points, score:genes.score,
    weightKg:genes.kg,coat:genes.coat,stage:genes.stage,form:genes.form,
    hits:Array.isArray(report.zones)?report.zones.length:undefined,
    site:report.site, weapon:report.gun, distanceM:report.distance,
    cameraSites:Array.isArray(report.cameraSites) ? [...report.cameraSites] : []};
}
