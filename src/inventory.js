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
