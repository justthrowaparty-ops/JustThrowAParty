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
