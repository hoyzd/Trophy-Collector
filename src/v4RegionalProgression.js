// V4 regional progression: pure rules, independent of wallet and save mutation.
// Definitions contain only playable, authored contracts and required trophy IDs.
// This module is deliberately not wired to live routes until the content is ready.
export const CONTRACTS_PER_GATE = 8;
export const REQUIRED_GATES = 5;
export const CONTRACTS_PER_REGION = CONTRACTS_PER_GATE * REQUIRED_GATES;

function validId(id) {
  return typeof id === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(id);
}

export function validateRegion(definition) {
  if (!definition || !validId(definition.id) || !Array.isArray(definition.gates) ||
      definition.gates.length !== REQUIRED_GATES) return false;
  const ids = new Set();
  const add = id => {
    if (!validId(id) || ids.has(id)) return false;
    ids.add(id);
    return true;
  };
  return definition.gates.every(gate => gate && Array.isArray(gate.contracts) &&
    gate.contracts.length === CONTRACTS_PER_GATE && gate.contracts.every(add) &&
    add(gate.trophy));
}

// Only explicit, region-scoped completion IDs count. Unknown/duplicate IDs,
// classic reports, optional legends, money and gear cannot advance the campaign.
export function regionalProgress(definition, receipt = {}) {
  if (!validateRegion(definition)) return null;
  const done = new Set(Array.isArray(receipt?.contracts) ? receipt.contracts : []);
  const won = new Set(Array.isArray(receipt?.trophies) ? receipt.trophies : []);
  let contracts = 0, trophies = 0, open = true;
  const gates = definition.gates.map(gate => {
    const completedContracts = gate.contracts.filter(id => done.has(id)).length;
    const trophyEarned = won.has(gate.trophy);
    const available = open;
    const trophyAvailable = available && completedContracts === CONTRACTS_PER_GATE;
    const complete = trophyAvailable && trophyEarned;
    contracts += completedContracts;
    trophies += Number(trophyEarned);
    open = complete;
    return {available, completedContracts, trophyAvailable, trophyEarned, complete};
  });
  return {contracts, trophies, gates, complete: gates.every(gate => gate.complete)};
}

// Campaign access follows region order. Legacy access is grandfathered for
// revisiting/free hunt only; it never marks new campaign gates complete.
export function regionalAccess(definitions, receipts, target, legacyRegions = []) {
  if (!Array.isArray(definitions) || !definitions.length ||
      !definitions.every(validateRegion) ||
      new Set(definitions.map(region => region.id)).size !== definitions.length) return null;
  const index = definitions.findIndex(region => region.id === target);
  if (index < 0) return null;
  const receiptFor = id => Object.prototype.hasOwnProperty.call(receipts ?? {}, id) ? receipts[id] : undefined;
  const campaign = definitions.slice(0, index).every(region => regionalProgress(region, receiptFor(region.id)).complete);
  const legacy = Array.isArray(legacyRegions) && legacyRegions.includes(target);
  return {campaign, freeHunt: campaign || legacy, legacy, progress: regionalProgress(definitions[index], receiptFor(target))};
}
