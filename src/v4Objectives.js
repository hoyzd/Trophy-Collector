// V4 field objective evaluation. Inputs are trusted, mission-scoped events
// produced by the game, never UI selections or a player's lifetime history.
// This module does not grant rewards or change a save.
const kinds = new Set(["harvest", "sighting", "shed", "track", "evidence"]);
const finite = n => typeof n === "number" && Number.isFinite(n);
const id = x => typeof x === "string" && x.length > 0;
const nonnegative = n => finite(n) && n >= 0;
const filters = {
  species: id, sex: id, site: Number.isSafeInteger, weapon: Number.isSafeInteger,
  minAge: nonnegative, minPoints: nonnegative, minScore: nonnegative,
  minDistanceM: nonnegative, maxDistanceM: nonnegative, minCameraSites: nonnegative
};
const distinctFields = new Set(["animalId", "site", "species", "evidenceId"]);

export function validObjective(objective) {
  if (!objective || !Array.isArray(objective.requirements) || !objective.requirements.length ||
      (objective.protect !== undefined && (!Array.isArray(objective.protect) ||
        !objective.protect.every(id)))) return false;
  return Array.from(objective.requirements).every(r => {
    if (!r || !kinds.has(r.kind) || !Number.isSafeInteger(r.count) || r.count < 1 ||
        (r.distinctBy !== undefined && !distinctFields.has(r.distinctBy))) return false;
    const where = r.where ?? {};
    if (typeof where !== "object" || Array.isArray(where) ||
        !Object.entries(where).every(([key, value]) =>
          Object.hasOwn(filters, key) && filters[key](value))) return false;
    return !(where.minDistanceM !== undefined && where.maxDistanceM !== undefined &&
      where.minDistanceM > where.maxDistanceM);
  });
}

function matches(event, where) {
  for (const key of ["species", "sex", "site", "weapon"]) {
    if (where[key] !== undefined && event[key] !== where[key]) return false;
  }
  for (const [key, field] of [["minAge","age"],["minPoints","points"],
    ["minScore","score"],["minDistanceM","distanceM"]]) {
    if (where[key] !== undefined && (!nonnegative(event[field]) || event[field] < where[key])) return false;
  }
  if (where.maxDistanceM !== undefined &&
      (!nonnegative(event.distanceM) || event.distanceM > where.maxDistanceM)) return false;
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
  return {failed, requirements, complete: !failed && requirements.every(r => r.complete)};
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
    site:report.site, weapon:report.gun, distanceM:report.distance,
    cameraSites:Array.isArray(report.cameraSites) ? [...report.cameraSites] : []};
}
