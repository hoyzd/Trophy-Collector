import {expansionCatalog,expansionChapterCards} from './v4ExpansionCampaignData.js';
import {compileDraft} from './v4ExpansionDraftCompiler.js';
import {regionSlot,regionId} from './v4RegionSlots.js';
// Pure authored campaign data stays independent of terrain, rendering and
// inventory. A draft is never a grant of access to an unreviewed region.
const all=expansionCatalog.map(r=>compileDraft(r,expansionChapterCards[r.id],regionSlot(r.id)));
const index=new Map(all.map(d=>[d.definition.id,d]));
const copy=x=>JSON.parse(JSON.stringify(x));
export function expansionDrafts(){return copy(all);}
export function expansionDraft(slot){const draft=index.get(regionId(slot));return draft?copy(draft):null;}
