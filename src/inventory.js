import { fieldSupplies } from "./supplies.js";
export const supplies = [
  { id: "belt", name: "Cartridge belt", price: 450, xp: 100,
    detail: "Permanent · 20% faster reloads", permanent: true },
  { id: "clip", name: "Quick loader", price: 35, xp: 0,
    detail: "Automatic · halves one reload time per unit", permanent: false },
  { id:"optics", name:"Survey binoculars", price:250, xp:100,
    detail:"Permanent · 12× in Ohio · study age, coat and antler shape. Other reserves include value estimates", permanent:true },
  ...fieldSupplies,
];

export function emptyStock() {
  return Object.fromEntries(supplies.map(item => [item.id, 0]));
}

export function validStock(stock) {
  return stock && Object.keys(stock).length === supplies.length &&
    supplies.every(({ id, permanent }) => Number.isSafeInteger(stock[id]) &&
      stock[id] >= 0 && stock[id] <= (permanent ? 1 : 99));
}

export function canPurchase(state, item) {
  return supplies.includes(item) && (!item.freeOnly || !("next" in state)) && state.xp >= item.xp &&
    state.credits >= item.price && state.stock[item.id] < (item.permanent ? 1 : 99);
}

// The shop only quotes existing in-game inventory and never mutates the wallet.
export function supplyOffer(state,item){
  const owned=state.stock[item.id], full=owned===(item.permanent?1:99);
  const xpMissing=Math.max(0,item.xp-state.xp), creditsMissing=Math.max(0,item.price-state.credits);
  const alternatives=item.base?supplies.filter(i=>i.base===item.base&&i.id!==item.id&&state.stock[i.id]>0):[];
  const ownedAlternative=alternatives.sort((a,b)=>(b.tier??0)-(a.tier??0))[0]?.name??null;
  const action=full?(item.permanent?"Owned":"Stock full"):xpMissing?"XP required":creditsMissing?"Credits required":"Buy";
  return {owned,full,xpMissing,creditsMissing,ownedAlternative,action,available:canPurchase(state,item)};
}
export function purchase(state, item) {
  if (!canPurchase(state, item)) return false;
  state.credits -= item.price;
  state.stock[item.id]++;
  return true;
}

export function reloadTime(state, save) {
  let duration = state.stock.belt ? 1.42 * 0.8 : 1.42;
  if (state.stock.clip) {
    state.stock.clip--;
    save();
    duration *= 0.5;
  }
  return duration;
}
