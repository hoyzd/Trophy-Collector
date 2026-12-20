// Integration candidate, not currently imported by the game.
// Wrap the canonical V4 progression engine; never infer access from numeric
// map indices, classic campaign progress, balance or ownership.
// The approved catalog includes future destinations, not playable definitions.
export function createWorldAccess(catalog, engine) {
  const ids = catalog.map(r => r.id);
  if (!ids.length || ids[0] !== "ohio" || ids[1] !== "reserve" ||
      new Set(ids).size !== ids.length) throw Error("Invalid world order");
  const {validateRegion, validRegionalReceipt, regionalProgress} = engine;
  if ([validateRegion, validRegionalReceipt, regionalProgress].some(f => typeof f !== "function"))
    throw Error("Canonical progression engine required");
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o ?? {},k);
  // Only an implemented contiguous prefix is eligible. A staged region must
  // be last. Later drafts may appear in the directory but cannot be entered.
  function validDefinitions(definitions) {
    return Array.isArray(definitions) && definitions.length > 0 &&
      definitions.length <= ids.length &&
      Array.from(definitions).every((d,i) => d?.id === ids[i] &&
        d.draft !== true && validateRegion(d) && (!d.staged || i === definitions.length - 1));
  }
  function access(definitions, receipts, target) {
    const index = ids.indexOf(target);
    const deny = reason => ({preview:index >= 0, enter:false, reason, progress:null});
    if (index < 0) return deny("unknown-region");
    if (!validDefinitions(definitions)) return deny("invalid-definitions");
    if (receipts !== undefined && receipts !== null &&
        (typeof receipts !== "object" || Array.isArray(receipts)))
      return deny("invalid-receipts");
    if (index >= definitions.length) return deny("not-implemented");
    for (let i=0;i<=index;i++) {
      const d=definitions[i], receipt=own(receipts,d.id)?receipts[d.id]:undefined;
      if (own(receipts,d.id) && !validRegionalReceipt(d,receipt))
        return deny("invalid-receipt");
      if (i<index && (d.staged || !receipt || !regionalProgress(d,receipt)?.complete))
        return deny("previous-region-incomplete");
      if (i===index)
        return {preview:true, enter:true, reason:"", progress:regionalProgress(d,receipt)};
    }
    return deny("unknown-region");
  }
  // All gameplay entrances use this guard before invoking their original
  // handler, including direct routes, Free Hunt and optional regional hunts.
  // Historical reports are viewable without launching a hunt. Existing
  // entitlements remain stored; any compatibility exception must be explicit
  // and owner-approved, not an implicit campaign bypass.
  function canLaunch(definitions,receipts,target,request) {
    const a=access(definitions,receipts,target);
    if (!a.enter || !request || typeof request !== "object") return false;
    const d=definitions.find(x=>x.id===target);
    switch(request.kind) {
      case "contract": {
        const i=d.gates.findIndex(g=>g.contracts.includes(request.id));
        return i>=0 && a.progress.gates[i].available;
      }
      case "trophy": {
        const i=d.gates.findIndex(g=>g.trophy===request.id);
        return i>=0 && a.progress.gates[i].trophyAvailable;
      }
      case "free-hunt":
      case "optional":
        // Region permission only. Existing gameplay/permit/gear gates also apply.
        return true;
      default: return false;
    }
  }
  return {validDefinitions,access,canLaunch};
}
