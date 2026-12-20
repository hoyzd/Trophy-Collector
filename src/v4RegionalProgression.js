// V4 regional progression: pure rules, independent of wallet and save mutation.
// Definitions contain only playable, authored contracts and required trophy IDs.
// An explicitly staged, unfinished region never opens a later destination.
export const CONTRACTS_PER_GATE = 8;
export const REQUIRED_GATES = 5;
export const CONTRACTS_PER_REGION = CONTRACTS_PER_GATE * REQUIRED_GATES;

function validId(id) {
  return typeof id === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(id);
}

export function validateRegion(definition) {
  if (!definition || !validId(definition.id) || !Array.isArray(definition.gates) ||
      (definition.gates.length !== REQUIRED_GATES &&
        !(definition.staged === true && definition.gates.length > 0 && definition.gates.length < REQUIRED_GATES))) return false;
  const ids = new Set();
  const add = id => {
    if (!validId(id) || ids.has(id)) return false;
    ids.add(id);
    return true;
  };
  return Array.from(definition.gates).every(gate => gate && Array.isArray(gate.contracts) &&
    gate.contracts.length === CONTRACTS_PER_GATE && Array.from(gate.contracts).every(add) &&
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
  return {contracts, trophies, gates, complete: gates.length===REQUIRED_GATES && gates.every(gate => gate.complete)};
}

// Campaign access follows region order. Legacy access is grandfathered for
// revisiting/free hunt only; it never marks new campaign gates complete.
export function regionalAccess(definitions, receipts, target, legacyRegions = []) {
  if (!Array.isArray(definitions) || !definitions.length ||
      !Array.from(definitions).every(validateRegion) ||
      new Set(definitions.map(region => region.id)).size !== definitions.length) return null;
  const index = definitions.findIndex(region => region.id === target);
  if (index < 0) return null;
  const receiptFor = id => Object.prototype.hasOwnProperty.call(receipts ?? {}, id) ? receipts[id] : undefined;
  const campaign = definitions.slice(0, index).every(region => {
    const receipt = receiptFor(region.id);
    return validRegionalReceipt(region, receipt) && regionalProgress(region, receipt).complete;
  });
  const legacy = Array.isArray(legacyRegions) && legacyRegions.includes(target);
  const region = definitions[index], current = receiptFor(target);
  if (current !== undefined && !validRegionalReceipt(region, current)) return null;
  return {campaign, freeHunt: campaign || legacy, legacy, progress: regionalProgress(region, current)};
}

// Versioned additive receipts for future V4 save integration.
// Legacy save objects are not modified or inferred to have V4 completions.
export const REGIONAL_RECEIPT_VERSION = 1;

export function emptyRegionalReceipt() {
  return {version: REGIONAL_RECEIPT_VERSION, contracts: [], trophies: []};
}

export function validRegionalReceipt(definition, receipt) {
  if (!validateRegion(definition) || !receipt ||
      receipt.version !== REGIONAL_RECEIPT_VERSION ||
      !Array.isArray(receipt.contracts) || !Array.isArray(receipt.trophies)) return false;
  const allowedContracts = new Set(definition.gates.flatMap(g => g.contracts));
  const allowedTrophies = new Set(definition.gates.map(g => g.trophy));
  const validList = (list, allowed) => new Set(list).size === list.length &&
    Array.from(list).every(id => allowed.has(id));
  if (!validList(receipt.contracts, allowedContracts) ||
      !validList(receipt.trophies, allowedTrophies)) return false;
  // A saved future-gate completion is inconsistent even if its ID is known.
  const progress = regionalProgress(definition, receipt);
  return progress.gates.every(g => (!g.completedContracts || g.available) &&
    (!g.trophyEarned || g.trophyAvailable));
}

// Call only after the gameplay objective evaluator confirms success.
// This checks identity, ordering, and duplicate awards, not physical objectives.
// No wallet or save mutation: the caller may persist an accepted receipt atomically.
export function awardRegionalCompletion(definitions, receipts, regionId, kind, id) {
  const access = regionalAccess(definitions, receipts, regionId);
  if (!access?.campaign || (kind !== "contract" && kind !== "trophy")) return null;
  const definition = definitions.find(region => region.id === regionId);
  const current = Object.prototype.hasOwnProperty.call(receipts ?? {}, regionId)
    ? receipts[regionId] : emptyRegionalReceipt();
  if (!validRegionalReceipt(definition, current)) return null;
  const key = kind === "contract" ? "contracts" : "trophies";
  if (current[key].includes(id)) return null;
  const index = definition.gates.findIndex(gate => kind === "contract" ?
    gate.contracts.includes(id) : gate.trophy === id);
  if (index < 0) return null;
  const gate = access.progress.gates[index];
  if (kind === "contract" ? !gate.available : !gate.trophyAvailable) return null;
  const receipt = {version: REGIONAL_RECEIPT_VERSION,
    contracts: [...current.contracts], trophies: [...current.trophies]};
  receipt[key].push(id);
  return receipt;
}
