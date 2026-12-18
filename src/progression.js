// Campaign gates use the number of consecutive completed missions.
export const continents = [
  { name: "Africa", missions: 66, freeAtStart: true },
  { name: "North America", missions: 66, freeAtStart: false },
];

export function access(next, index) {
  const region = continents[index];
  if (!region || !Number.isSafeInteger(next) || next < 0) return null;
  const start = continents.slice(0, index).reduce((sum, c) => sum + c.missions, 0);
  const end = start + region.missions;
  return {
    start, end,
    campaign: next >= start,
    free: next >= (region.freeAtStart ? start : end),
    completed: Math.max(0, Math.min(region.missions, next - start)),
  };
}

export function canPlay(next, mission, available) {
  return Number.isSafeInteger(mission) && mission >= 0 &&
    mission < available && mission <= next;
}
