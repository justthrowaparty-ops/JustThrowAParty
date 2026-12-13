const SECS = ['Starters', 'Mains', 'Desserts', 'Drinks'];
// id, cat, name, type (dairy|meat|fish|pareve), diet tags (v=vegetarian, vg=vegan, gf=gluten free), work min, wait min, make-ahead, cost per guest, allergens, ingredients per guest [key, qty], finish-at-serving flag
const DL = [
  [1, 0, 'Bruschetta with tomatoes', 'pareve', 'vg', 20, 0, 0, 4, 'gluten', [['tom', 85], ['bag', 0.17], ['bas', 0.09], ['gar', 0.02], ['oil', 5], ['sal', 0.001]], 0],
  [2, 0, 'Marinated olives', 'pareve', 'vg gf', 10, 120, 1, 4, '', [['oli', 50], ['lem', 0.08], ['ros', 0.08], ['oil', 8], ['chl', 0.001]], 0],
  [3, 0, 'Mushroom crostini', 'dairy', 'v', 25, 0, 0, 5, 'gluten, dairy', [['mush', 85], ['bag', 0.09], ['thy', 0.08], ['gar', 0.02], ['but', 4]], 0],
  [4, 0, 'Caprese skewers', 'dairy', 'v gf', 15, 0, 1, 6, 'dairy', [['cher', 42], ['moz', 25], ['bas', 0.09], ['bal', 2]], 0],
  [16, 0, 'Arancini', 'dairy', 'v', 45, 20, 0, 8, 'gluten, eggs, dairy', [['ris', 50], ['moz', 20], ['prm', 10], ['egg', 0.17], ['oil', 10]], 0],
  [17, 0, 'Caponata', 'pareve', 'vg gf', 35, 30, 1, 6, '', [['eggp', 80], ['tom', 40], ['oli', 15], ['cap', 3], ['oil', 10], ['sug', 2]], 0],
  [5, 1, 'Tagliatelle with mushroom ragu', 'dairy', 'v', 40, 60, 0, 9, 'gluten, dairy', [['tag', 100], ['mush', 125], ['cre', 42], ['prm', 25], ['oni', 0.17], ['gar', 0.04], ['oil', 5]], 1],
  [6, 1, 'Roasted chicken with herbs', 'meat', '', 15, 90, 0, 10, '', [['chi', 0.25], ['ros', 0.08], ['lem', 0.25], ['gar', 0.08], ['oil', 6], ['sal', 0.001]], 0],
  [7, 1, 'Pasta al limone', 'dairy', 'v', 20, 0, 0, 7, 'gluten, dairy', [['spa', 100], ['lem', 0.5], ['but', 12], ['prm', 21], ['sal', 0.001]], 1],
  [8, 1, 'Grilled sea bass', 'fish', '', 25, 0, 0, 14, 'fish', [['bass', 1], ['lem', 0.25], ['oil', 6], ['par', 0.08], ['cap', 4]], 1],
  [18, 1, 'Eggplant parmigiana', 'dairy', 'v gf', 40, 45, 0, 9, 'dairy', [['eggp', 150], ['tom', 100], ['moz', 40], ['prm', 15], ['bas', 0.05]], 0],
  [19, 1, 'Mushroom risotto', 'dairy', 'v gf', 35, 0, 0, 9, 'dairy', [['ris', 80], ['mush', 100], ['prm', 15], ['but', 8], ['oni', 0.1]], 1],
  [9, 2, 'Classic tiramisu', 'dairy', 'v', 30, 480, 1, 8, 'gluten, eggs, dairy', [['mas', 83], ['sav', 33], ['egg', 0.67], ['cof', 4], ['sug', 12], ['coc', 2]], 0],
  [10, 2, 'Panna cotta', 'dairy', 'gf', 15, 240, 1, 5, 'dairy', [['cre', 83], ['mil', 21], ['sug', 8], ['gel', 0.33], ['van', 0.08], ['ber', 42]], 0],
  [11, 2, 'Peach and berry tart', 'pareve', 'v', 30, 40, 0, 7, 'gluten, eggs', [['puf', 0.17], ['pea', 0.67], ['ber', 25], ['sug', 5], ['egg', 0.08]], 0],
  [12, 2, 'Lemon sorbet', 'pareve', 'vg gf', 15, 300, 1, 4, '', [['lem', 0.83], ['sug', 33], ['min', 0.08]], 0],
  [20, 2, 'Affogato', 'dairy', 'v gf', 5, 0, 0, 8, 'dairy', [['icr', 120], ['cof', 5]], 1],
  [21, 2, 'Olive oil cake', 'pareve', 'v', 20, 45, 1, 6, 'gluten, eggs', [['flo', 30], ['sug', 25], ['egg', 0.33], ['lem', 0.1], ['oil', 15]], 0],
  [13, 3, 'Aperol spritz', 'pareve', 'vg gf', 10, 0, 0, 28, 'sulfites', [['ape', 100], ['pro', 250], ['sod', 100], ['ora', 0.5]], 0],
  [14, 3, 'Lemonade', 'pareve', 'vg gf', 10, 0, 1, 3, '', [['lem', 1], ['sug', 83], ['min', 0.08]], 0],
  [15, 3, 'Prosecco', 'pareve', 'vg gf', 0, 0, 0, 23, 'sulfites', [['pro', 400]], 0],
  [22, 3, 'Limoncello tonic', 'pareve', 'vg gf', 5, 0, 0, 15, '', [['lim', 40], ['ton', 150], ['lem', 0.15]], 0],
  [23, 3, 'Elderflower sparkler', 'pareve', 'vg gf', 5, 0, 0, 6, '', [['eld', 30], ['sod', 200], ['lem', 0.1], ['min', 0.05]], 0],
];
const D = {};
DL.forEach((r) => { D[r[0]] = { id: r[0], cat: r[1], t: r[2], type: r[3], tags: r[4].split(' '), work: r[5], wait: r[6], ahead: !!r[7], cpg: r[8], all: r[9], ing: r[10], fin: !!r[11] }; });
const STEPS = {
  1: ['Dice the tomatoes and toss with torn basil, oil and salt.', 'Slice and toast the baguette, then rub with garlic.', 'Spoon the tomatoes on just before serving.'],
  2: ['Mix everything in a bowl.', 'Rest for at least 2 hours.', 'Serve at room temperature.'],
  3: ['Saute the mushrooms with garlic and thyme until golden.', 'Toast slices of baguette.', 'Spoon the mushrooms on top.'],
  4: ['Thread a tomato, mozzarella ball and basil leaf on each skewer.', 'Drizzle with balsamic glaze.', 'Keep chilled until serving.'],
  5: ['Brown the mushrooms with onion and garlic.', 'Add the cream and simmer for an hour until thick.', 'Toss with the cooked pasta and parmesan.'],
  6: ['Rub the chicken with oil, herbs and lemon.', 'Roast at 200 C for about 90 minutes.', 'Rest 10 minutes before carving.'],
  7: ['Cook the spaghetti.', 'Melt the butter with lemon zest and juice.', 'Toss everything with parmesan and pepper just before serving.'],
  8: ['Season the fillets and pan-fry skin side down.', 'Finish with lemon, capers and parsley.', 'Serve right away.'],
  9: ['Whisk the mascarpone with egg yolks and sugar.', 'Dip the savoiardi in espresso and layer with the cream.', 'Chill overnight and dust with cocoa.'],
  10: ['Warm the cream, milk, sugar and vanilla.', 'Stir in the soaked gelatin and pour into glasses.', 'Chill 4 hours and top with berries.'],
  11: ['Lay the pastry on a tray and score a border.', 'Arrange the fruit and sprinkle with sugar.', 'Brush the edge with egg and bake until golden.'],
  12: ['Make a syrup from the sugar and water, then cool.', 'Add the lemon juice and freeze, stirring now and then.', 'Serve with mint.'],
  13: ['Fill glasses with ice.', 'Add 3 parts prosecco, 2 parts Aperol, a splash of soda.', 'Finish with an orange slice.'],
  14: ['Dissolve the sugar in warm water.', 'Add the lemon juice and cool.', 'Serve over ice with mint.'],
  15: ['Chill the bottles well.', 'Serve in flutes, with a strawberry if you like.'],
  16: ['Cook the rice with parmesan and let it cool.', 'Shape balls around a cube of mozzarella.', 'Coat, fry until golden and serve hot.'],
  17: ['Fry the eggplant until soft.', 'Add tomatoes, olives, capers and a pinch of sugar.', 'Simmer, cool and serve at room temperature.'],
  18: ['Fry or grill slices of eggplant.', 'Layer with tomato sauce, mozzarella and parmesan.', 'Bake for 45 minutes and rest before cutting.'],
  19: ['Soften the onion in butter, add the mushrooms.', 'Stir in the rice, adding hot stock a ladle at a time.', 'Finish with parmesan and serve right away.'],
  20: ['Brew the espresso.', 'Put a scoop of ice cream in each glass.', 'Pour the hot espresso over and serve.'],
  21: ['Whisk the eggs with sugar and olive oil.', 'Fold in the flour and lemon zest.', 'Bake for 45 minutes and cool completely.'],
  22: ['Fill glasses with ice.', 'Add limoncello and top with tonic.', 'Finish with a lemon wedge.'],
  23: ['Mix the cordial with soda over ice.', 'Add lemon juice.', 'Finish with mint.'],
};
// key: [name, aisle, mode, size, unit, noun, basic]
const CAT = {
  tom: ['Tomatoes', 0, 'kg'], cher: ['Cherry tomatoes', 0, 'kg'], mush: ['Mushrooms', 0, 'kg'], eggp: ['Eggplants', 0, 'kg'],
  lem: ['Lemons', 0, 'n'], ora: ['Oranges', 0, 'n'], pea: ['Peaches', 0, 'n'], gar: ['Garlic', 0, 'n', 0, 'head', 'head'], oni: ['Onions', 0, 'n'],
  bas: ['Basil', 0, 'bunch'], ros: ['Rosemary', 0, 'bunch'], min: ['Mint', 0, 'bunch'], par: ['Parsley', 0, 'bunch'], thy: ['Thyme', 0, 'bunch'],
  ber: ['Berries', 0, 'pk', 250, 'g', 'punnet'],
  bag: ['Baguette', 1, 'n', 0, 'loaf', 'loaf'], sav: ['Savoiardi', 1, 'pk', 200, 'g', 'pack'], puf: ['Puff pastry', 1, 'pk', 2, 'sheets', 'pack'],
  mas: ['Mascarpone', 2, 'pk', 500, 'g', 'tub'], cre: ['Cream', 2, 'pk', 500, 'ml', 'carton'], mil: ['Milk', 2, 'pk', 1000, 'ml', 'carton'],
  prm: ['Parmesan', 2, 'pk', 200, 'g', 'piece'], egg: ['Eggs', 2, 'pk', 12, '', 'tray'], moz: ['Mozzarella balls', 2, 'pk', 250, 'g', 'tub'],
  but: ['Butter', 2, 'pk', 200, 'g', 'pack'], icr: ['Vanilla ice cream', 2, 'pk', 1000, 'ml', 'tub'],
  chi: ['Whole chicken', 3, 'n'], bass: ['Sea bass fillets', 3, 'n'],
  tag: ['Tagliatelle', 4, 'pk', 500, 'g', 'pack'], spa: ['Spaghetti', 4, 'pk', 500, 'g', 'pack'], ris: ['Arborio rice', 4, 'pk', 1000, 'g', 'pack'],
  oli: ['Olives', 4, 'pk', 350, 'g', 'jar'], gel: ['Gelatin sheets', 4, 'pk', 20, 'sheets', 'pack'], cof: ['Ground coffee', 4, 'pk', 250, 'g', 'pack'],
  coc: ['Cocoa', 4, 'pk', 100, 'g', 'pack'], van: ['Vanilla pod', 4, 'n'], cap: ['Capers', 4, 'pk', 100, 'g', 'jar'], bal: ['Balsamic glaze', 4, 'pk', 250, 'ml', 'bottle'],
  sug: ['Sugar', 4, 'pk', 1000, 'g', 'pack', 1], oil: ['Olive oil', 4, 'pk', 750, 'ml', 'bottle', 1], flo: ['Flour', 4, 'pk', 1000, 'g', 'pack', 1],
  sal: ['Salt and pepper', 4, 'one', 0, '', '', 1], chl: ['Chili flakes', 4, 'one', 0, '', '', 1],
  ape: ['Aperol', 5, 'pk', 700, 'ml', 'bottle'], pro: ['Prosecco', 5, 'pk', 750, 'ml', 'bottle'], sod: ['Soda', 5, 'pk', 1500, 'ml', 'bottle'],
  wat: ['Still water', 5, 'pk', 1500, 'ml', 'bottle'], ice: ['Ice', 5, 'pk', 2000, 'g', 'bag'], lim: ['Limoncello', 5, 'pk', 700, 'ml', 'bottle'],
  ton: ['Tonic', 5, 'pk', 1000, 'ml', 'bottle'], eld: ['Elderflower cordial', 5, 'pk', 750, 'ml', 'bottle'],
};
const AISLES = ['Produce', 'Bakery', 'Dairy and eggs', 'Meat and fish', 'Pantry', 'Drinks', 'Easy to forget', 'Ready-made', 'Your dishes'];
const FORGET = [['Aluminium foil', '1 roll'], ['Trash bags', '1 roll'], ['Paper towels', '1 pack'], ['Matches or a lighter', '1']];
const BASE_PG = 3; // water and ice, per guest
const fmtT = (m) => (m < 60 ? m + ' min' : (Math.round(m / 6) / 10) + ' h');
const isKosher = (P) => P.diet[0] > 0;
function dishCost(P, id) { const d = D[id]; const base = d.cpg * P.guests; return P.ready[id] ? Math.round((base * 1.35) / 5) * 5 : base; }
function extraCost(e, ready) { const b = 6 * e.n; return ready ? Math.round((b * 1.35) / 5) * 5 : b; }
function costOf(P) {
  let t = BASE_PG * P.guests;
  P.slots.forEach((id) => { t += dishCost(P, id); });
  P.extras.forEach((e) => { t += extraCost(e, e.ready); });
  return t;
}
function budgetNote(P) {
  const t = costOf(P); const pg = t / P.guests; const b = BUDGETS[P.bud];
  const name = b[2];
  if (pg < b[0]) return 'Under your ' + name + ' budget (' + shek(b[0]) + '–' + b[1] + ' a guest).';
  if (pg > b[1]) return 'Over your ' + name + ' budget (' + shek(b[0]) + '–' + b[1] + ' a guest) by ' + shek((pg - b[1]) * P.guests) + '.';
  return 'Inside your ' + name + ' budget (' + shek(b[0]) + '–' + b[1] + ' a guest).';
}
function costLine(P) { const t = costOf(P); return shek(t / P.guests) + ' a guest, ' + shek(t) + ' for ' + P.guests; }
function rawQty(k, total) {
  const c = CAT[k]; const m = c[2];
  if (m === 'pk' && (c[4] === 'g' || c[4] === 'ml')) { const u = c[4]; const v = Math.round(total / 5) * 5 || 5; return v >= 1000 ? (Math.round(v / 100) / 10) + ' ' + (u === 'g' ? 'kg' : 'L') : v + ' ' + u; }
  if (m === 'kg') return (Math.round((total / 1000) * 10) / 10) + ' kg';
  if (m === 'one') return 'a pinch';
  if (m === 'bunch') return (Math.max(1, Math.round(total)) + (Math.round(total) > 1 ? ' bunches' : ' bunch'));
  const v = Math.round(total * 10) / 10; return String(v < 1 ? v : Math.round(v));
}
function packQty(k, total) {
  const c = CAT[k]; const m = c[2];
  if (m === 'kg') { const kg = Math.max(0.5, Math.ceil(total / 500 - 0.1) * 0.5); return kg + ' kg'; }
  if (m === 'n') { const n = Math.max(1, Math.ceil(total - 0.1)); return String(n); }
  if (m === 'bunch') { const n = Math.max(1, Math.ceil(total - 0.2)); return n + (n > 1 ? ' bunches' : ' bunch'); }
  if (m === 'one') return '1 each';
  const n = Math.max(1, Math.ceil(total / c[3] - 0.05));
  return n + ' ' + c[5] + (n > 1 ? 's' : '') + ' (' + c[3] + (c[4] ? ' ' + c[4] : '') + ')';
}
function shopItems(P) {
  const tot = {}; const by = {};
  const add = (k, q, name) => { tot[k] = (tot[k] || 0) + q; (by[k] = by[k] || []); if (by[k].indexOf(name) < 0) by[k].push(name); };
  P.slots.forEach((id) => { if (P.ready[id]) return; const d = D[id]; d.ing.forEach((r) => add(r[0], r[1] * P.guests, d.t)); });
  add('wat', 1000 * P.guests, 'Drinks'); add('ice', 400 * P.guests, 'Drinks');
  const out = Object.keys(tot).map((k) => ({ id: k, n: CAT[k][0], q: packQty(k, tot[k]), a: CAT[k][1], d: by[k], basic: !!CAT[k][6] }));
  FORGET.forEach((f, i) => out.push({ id: 'f' + i, n: f[0], q: f[1], a: 6, d: ['Easy to forget'], basic: false }));
  P.slots.forEach((id) => { if (P.ready[id]) out.push({ id: 'r' + id, n: D[id].t + ', ready-made', q: '1 order', a: 7, d: ['Ready-made'], basic: false }); });
  P.extras.forEach((e) => { if (e.ready) out.push({ id: 'r' + e.id, n: e.t + ', ready-made', q: 'for ' + e.n, a: 7, d: ['Ready-made'], basic: false }); });
  P.extras.forEach((e) => { if (!e.ready) (e.ing || []).forEach((l, i) => out.push({ id: 'e' + e.id + i, n: l, q: '', a: 8, d: [e.t], basic: false })); });
  return out;
}
function todoOf(P) {
  const A = P.start; const f = 0.6 + 0.4 * P.guests / 12;
  const names = (a) => a.map((d) => d.t.toLowerCase()).join(', ');
  const mk = P.slots.map((id) => D[id]);
  const own = mk.filter((d) => !P.ready[d.id]);
  const rd = mk.filter((d) => P.ready[d.id]);
  const week = ['Check the final headcount', 'Check you have glasses, platters and an extension cord'];
  if (isKosher(P)) week.push('Check the kosher certificate on packaged items');
  if (P.allergy.trim()) week.push('Tell your guests with allergies what is on the menu');
  const before = ['Go shopping, with the list below'];
  if (rd.length || P.extras.some((e) => e.ready)) before.push('Pick up the ready-made dishes');
  own.filter((d) => d.ahead).sort((a, b) => b.wait - a.wait).forEach((d) => before.push('Make the ' + d.t.toLowerCase() + (d.wait >= 120 ? '. Plan for ' + fmtT(d.wait) + ' of waiting' : '')));
  const day = [];
  own.filter((d) => !d.ahead && d.wait > 0 && !d.fin).forEach((d) => day.push([A - d.wait - Math.round(d.work * f) - 20, 'Start the ' + d.t.toLowerCase() + '. ' + fmtT(d.wait) + ' of waiting']));
  const pre = own.filter((d) => !d.ahead && d.wait === 0 && !d.fin && d.cat !== 3);
  if (pre.length) { const w = pre.reduce((s, d) => s + d.work, 0); day.push([A - Math.round(w * f) - 25, 'Make the ' + names(pre)]); }
  const dr = own.filter((d) => !d.ahead && d.cat === 3);
  if (dr.length) day.push([A - 45, 'Mix the drinks: ' + names(dr)]);
  const finOnes = own.filter((d) => !d.ahead && d.fin && d.cat === 1);
  day.push([A - 180, 'Set the table']);
  day.push([A - 60, 'Put the drinks on ice and light the candles']);
  day.push([A - 15, 'Put the playlist on. Everything is ready before the guests arrive']);
  day.sort((a, b) => a[0] - b[0]);
  const after = [];
  if (finOnes.length) after.push([A + 45, 'Cook and serve the mains: ' + names(finOnes)]);
  const finD = own.filter((d) => !d.ahead && d.fin && d.cat === 2);
  if (finD.length) after.push([A + 105, 'Serve the desserts: ' + names(finD)]);
  const out = [{ when: 'Today', items: ['Send the invitation to your guests', 'Order the table set and candles on Shein'] }, { when: 'A week before', items: week }, { when: 'The day before', items: before },
    { when: 'Party day', items: day.map((x) => fmtClock(x[0]) + '. ' + x[1]) }];
  if (after.length) out.push({ when: 'When guests are here', items: after.map((x) => fmtClock(x[0]) + '. ' + x[1]) });
  return out;
}
function dietNotes(P) {
  const lab = ['Kosher', 'Vegetarian', 'Vegan', 'Gluten-free'];
  const tag = [null, 'v', 'vg', 'gf'];
  const out = [];
  if (isKosher(P)) out.push('Kosher: dairy and fish only, no meat. Check the certificate on packaged items.');
  for (let i = 1; i < 4; i++) {
    if (!P.diet[i]) continue;
    const miss = [];
    [0, 1, 2].forEach((c) => {
      const ok = P.slots.some((id) => D[id].cat === c && (D[id].tags.indexOf(tag[i]) >= 0 || (i === 1 && D[id].tags.indexOf('vg') >= 0)));
      if (!ok) miss.push(SECS[c].toLowerCase());
    });
    out.push(lab[i] + ' (' + P.diet[i] + '): ' + (miss.length ? 'nothing yet in ' + miss.join(', ') + '. Swap one in.' : 'covered in every course.'));
  }
  return out;
}
function allergyHit(P, d) {
  const a = P.allergy.toLowerCase(); if (!a) return '';
  const words = d.all.split(',').map((x) => x.trim()).filter((x) => x);
  const hit = words.filter((w) => a.indexOf(w.replace(/s$/, '')) >= 0 || (w === 'gluten' && /wheat|gluten/.test(a)) || (w === 'dairy' && /milk|lactose|dairy/.test(a)) || (w === 'eggs' && /egg/.test(a)));
  return hit.length ? hit.join(', ') : '';
}
function altsFor(P, id) {
  const d = D[id]; const tag = [null, 'v', 'vg', 'gf'];
  const pool = DL.map((r) => D[r[0]]).filter((x) => x.cat === d.cat && x.id !== id && P.slots.indexOf(x.id) < 0 && !(isKosher(P) && x.type === 'meat'));
  const need = [1, 2, 3].filter((i) => P.diet[i] > 0);
  const score = (x) => need.reduce((s, i) => s + (x.tags.indexOf(tag[i]) >= 0 ? 1 : 0), 0) - (allergyHit(P, x) ? 5 : 0);
  return pool.sort((a, b) => score(b) - score(a)).slice(0, 3);
}
function metaOf(P, id) {
  const d = D[id]; const isR = !!P.ready[id]; const cost = dishCost(P, id); const f = 0.6 + 0.4 * P.guests / 12;
  const w = Math.round((d.work * f) / 5) * 5;
  const bits = isR ? ['Ready-made, no prep'] : [w ? fmtT(w) + ' prep' : 'no prep', d.wait ? fmtT(d.wait) + ' wait' : '', d.ahead ? 'can be made a day ahead' : ''];
  bits.push('~' + shek(cost));
  if (d.all) bits.push('contains ' + d.all);
  return bits.filter((x) => x).join(' · ');
}
