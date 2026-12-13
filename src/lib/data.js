const files = import.meta.glob('../../data/dishes/*.json', { eager: true });
import catalogJson from '../../data/catalog.json';
export const DISHES = {};
export const BY_WORLD = {};
for (const f of Object.values(files)) {
  const d = f.default || f;
  BY_WORLD[d.world] = d.dishes;
  d.dishes.forEach((x) => { DISHES[x.id] = x; });
}
export const CATALOG = catalogJson.items;
export const AISLES = catalogJson.aisles;
export const FORGET = catalogJson.forget;
export const SECS = ['starter', 'main', 'dessert', 'drink'];
export const SEC_LABEL = { starter: 'Starters', main: 'Mains', dessert: 'Desserts', drink: 'Drinks' };

const toDish = (r) => ({ id: r.id, world: r.world, category: r.category, name: r.name, kind: r.kind, diet: r.diet || [], allergens: r.allergens || [], workMin: r.work_min, waitMin: r.wait_min, makeAhead: r.make_ahead, costPerGuestILS: Number(r.cost_per_guest), finishAtServing: r.finish_at_serving, servingStyle: r.serving_style, ingredientsPerGuest: r.ingredients || [], steps: r.steps || [], blurb: r.blurb || '' });
export const toRow = (d) => ({ id: d.id, world: d.world, category: d.category, name: d.name, kind: d.kind, diet: d.diet, allergens: d.allergens, work_min: d.workMin, wait_min: d.waitMin, make_ahead: d.makeAhead, cost_per_guest: d.costPerGuestILS, finish_at_serving: d.finishAtServing, serving_style: d.servingStyle, ingredients: d.ingredientsPerGuest, steps: d.steps || [], blurb: d.blurb || '' });
// Replace the bundled data with whatever the database holds (bundled stays as the fallback).
export async function loadRemote(sb, setWorlds) {
  if (!sb) return false;
  const [w, d] = await Promise.all([sb.from('worlds').select('*').order('sort').order('created_at'), sb.from('dishes').select('*')]);
  if (w.error || d.error || !w.data?.length) return false;
  setWorlds(w.data);
  Object.keys(DISHES).forEach((k) => delete DISHES[k]); Object.keys(BY_WORLD).forEach((k) => delete BY_WORLD[k]);
  d.data.forEach((r) => { const x = toDish(r); DISHES[x.id] = x; (BY_WORLD[x.world] = BY_WORLD[x.world] || []).push(x); });
  return true;
}
