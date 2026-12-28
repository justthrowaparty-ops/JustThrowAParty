try {
  const ACCW = (window.__jtapC && window.__jtapC.acc) || ['#6F9B2B', '#2F5DA8', '#161319', '#522B1A', '#8BB080', '#E07FA9', '#B8893A'];
  const w = (JSON.parse(localStorage.getItem('jtap2') || '{}')).world || 0;
  const step = /#\/Home(Start|Food|Step|Loading)/.test(location.hash);
  if (window.__jtapWO) { window.__jtapWO.disconnect(); window.__jtapWO = null; }
  if (step && w > 0) {
    const c = ACCW[w]; const ce = encodeURIComponent(c);
    const run = () => { document.querySelectorAll('div,span,a').forEach((el) => { const st = el.style; if (!st) return; if (st.backgroundColor === 'rgb(111, 155, 43)') st.backgroundColor = c; const bi = st.backgroundImage; if (bi && bi.indexOf('%236F9B2B') >= 0) st.backgroundImage = bi.split('%236F9B2B').join(ce); if (st.boxShadow && st.boxShadow.indexOf('rgb(111, 155, 43)') >= 0) st.boxShadow = st.boxShadow.split('rgb(111, 155, 43)').join(c); }); };
    run(); let busy = false;
    window.__jtapWO = new MutationObserver(() => { if (busy) return; busy = true; setTimeout(() => { busy = false; run(); }, 30); });
    window.__jtapWO.observe(document.body, { childList: true, subtree: true });
  }
} catch (e) {}
try { document.documentElement.setAttribute('data-w', String((JSON.parse(localStorage.getItem('jtap2') || '{}')).world || 0)); } catch (e) {}
const editBack = () => { try { return sessionStorage.getItem('jtap_edit') === '1'; } catch (e) { return false; } };
const secsFor = (P) => (P.food === 0 ? ['Snacks', 'Mains', 'Desserts', 'Drinks'] : ['Starters', 'Mains', 'Desserts', 'Drinks']);
// ingredient lines: "200 g dark chocolate", "שוקולד 200 גרם", "3 eggs" -> amount, unit, product; multiplied and written in one language
const HEW = { 'ביצה': 'egg', 'ביצים': 'eggs', 'חמאה': 'butter', 'סוכר': 'sugar', 'סוכר חום': 'brown sugar', 'קמח': 'flour', 'שוקולד': 'chocolate', 'שוקולד מריר': 'dark chocolate', 'שוקולד חלב': 'milk chocolate', 'שוקולד לבן': 'white chocolate', 'שמנת': 'cream', 'שמנת מתוקה': 'cream', 'שמנת חמוצה': 'sour cream', 'חלב': 'milk', 'גבינה': 'cheese', 'גבינת שמנת': 'cream cheese', 'גבינת קוטג': 'cottage cheese', 'מסקרפונה': 'mascarpone', 'ריקוטה': 'ricotta', 'פרמזן': 'parmesan', 'מוצרלה': 'mozzarella', 'פטה': 'feta', 'עגבניה': 'tomato', 'עגבנייה': 'tomato', 'עגבניות': 'tomatoes', 'בצל': 'onion', 'בצלים': 'onions', 'שום': 'garlic', 'לימון': 'lemon', 'לימונים': 'lemons', 'תפוז': 'orange', 'תפוזים': 'oranges', 'שמן': 'oil', 'שמן זית': 'olive oil', 'מלח': 'salt', 'פלפל': 'pepper', 'אורז': 'rice', 'פסטה': 'pasta', 'ספגטי': 'spaghetti', 'לחם': 'bread', 'באגט': 'baguette', 'בננה': 'banana', 'בננות': 'bananas', 'תפוח': 'apple', 'תפוחים': 'apples', 'תות': 'strawberry', 'תותים': 'strawberries', 'פירות': 'fruit', 'פירות יער': 'berries', 'מים': 'water', 'יין': 'wine', 'וניל': 'vanilla', 'תמצית וניל': 'vanilla extract', 'קקאו': 'cocoa', 'קפה': 'coffee', 'אספרסו': 'espresso', 'דבש': 'honey', 'שקדים': 'almonds', 'אגוזים': 'walnuts', 'בוטנים': 'peanuts', 'פיסטוק': 'pistachios', 'גזר': 'carrots', 'תפוחי אדמה': 'potatoes', 'פטריות': 'mushrooms', 'חציל': 'eggplant', 'מלפפון': 'cucumber', 'מלפפונים': 'cucumbers', 'זיתים': 'olives', 'בזיליקום': 'basil', 'פטרוזיליה': 'parsley', 'נענע': 'mint', 'רוזמרין': 'rosemary', 'עוף': 'chicken', 'בשר': 'beef', 'דג': 'fish', 'סלמון': 'salmon', 'טחינה': 'tahini', 'חומוס': 'hummus', 'שמרים': 'yeast', 'אבקת אפייה': 'baking powder', 'קינמון': 'cinnamon', 'גלידה': 'ice cream', 'ריבה': 'jam', 'מיץ': 'juice', 'סודה': 'soda', 'בירה': 'beer', 'קרח': 'ice', 'ג׳לטין': 'gelatin', 'ג\'לטין': 'gelatin', 'אבקת סוכר': 'icing sugar', 'עוגיות': 'cookies', 'ביסקוויטים': 'biscuits', 'תות שדה': 'strawberries', 'אפרסק': 'peach', 'אפרסקים': 'peaches', 'אבוקדו': 'avocado', 'חסה': 'lettuce', 'פטל': 'raspberries', 'אוכמניות': 'blueberries' };
const HEU = [[/^(?:g|gr|gram|grams|גרם|גר'|גר|ג')$/i, 'g'], [/^(?:kg|kgs|kilo|kilos|ק"ג|קג|קילו|ק״ג)$/i, 'kg'], [/^(?:ml|מ"ל|מל|מ״ל|מיליליטר)$/i, 'ml'], [/^(?:l|liter|liters|litre|litres|ליטר|ל')$/i, 'l'], [/^(?:cup|cups|כוס|כוסות)$/i, 'cup'], [/^(?:tbsp|tbs|tablespoon|tablespoons|כף|כפות)$/i, 'tbsp'], [/^(?:tsp|teaspoon|teaspoons|כפית|כפיות)$/i, 'tsp'], [/^(?:clove|cloves|שן|שיני|שיניים)$/i, 'clove'], [/^(?:pack|packs|package|packages|חבילה|חבילות|אריזה|אריזות)$/i, 'pack'], [/^(?:can|cans|קופסה|קופסאות|פחית|פחיות)$/i, 'can'], [/^(?:slice|slices|פרוסה|פרוסות)$/i, 'slice'], [/^(?:pinch|קמצוץ)$/i, 'pinch'], [/^(?:bunch|bunches|צרור|צרורות)$/i, 'bunch'], [/^(?:pcs|pc|piece|pieces|unit|units|יח|יח'|יחידה|יחידות)$/i, '']];
const unitOf = (tok) => { const t = tok.replace(/[.,]$/, ''); for (const [re, u] of HEU) if (re.test(t)) return u; return null; };
const ingVal = (x) => { const U = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 }; if (U[x]) return U[x]; if (/\s\d\/\d/.test(x)) { const [w, f] = x.split(/\s+/); const [a, b] = f.split('/'); return +w + a / b; } if (x.includes('/')) { const [a, b] = x.split('/'); return a / b; } return parseFloat(x.replace(',', '.')); };
function heName(name) {
  if (!/[֐-׿]/.test(name)) return name;
  const w = name.split(/\s+/); const out = []; let i = 0;
  while (i < w.length) {
    const two = w.slice(i, i + 2).join(' ');
    if (i + 1 < w.length && HEW[two]) { out.push(HEW[two]); i += 2; } else { out.push(HEW[w[i]] || w[i]); i += 1; }
  }
  return out.join(' ');
}
function parseIng(line) {
  let l = String(line).trim().replace(/׳/g, "'").replace(/״/g, '"').replace(/^[-•*]\s*/, '');
  let q = null, q2 = null, rest = l;
  let m = l.match(/(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)/);
  if (m) { q = ingVal(m[1]); q2 = ingVal(m[2]); rest = (l.slice(0, m.index) + ' ' + l.slice(m.index + m[0].length)).trim(); }
  else {
    m = l.match(/(\d+\s+\d\/\d|\d+\/\d+|\d+(?:[.,]\d+)?|[½¼¾⅓⅔])/);
    if (m) { q = ingVal(m[1]); rest = (l.slice(0, m.index) + ' ' + l.slice(m.index + m[0].length)).trim(); }
    else if (/^(חצי|half)\s/i.test(l)) { q = 0.5; rest = l.replace(/^\S+\s+/, ''); }
  }
  const toks = rest.split(/\s+/).filter(Boolean);
  let u = '';
  if (q != null && toks.length > 1) {
    const f = unitOf(toks[0]); const e = unitOf(toks[toks.length - 1]);
    if (f !== null) { u = f; toks.shift(); } else if (e !== null) { u = e; toks.pop(); }
  } else if (q != null && toks.length === 1) { const f = unitOf(toks[0]); if (f !== null && f !== '') { u = f; toks.shift(); } }
  const name = heName(toks.filter((t) => !/^(of|של)$/i.test(t)).join(' ').replace(/^of\s+/i, ''));
  return { q, q2, u, name };
}
function fmtIngQty(p, k) {
  if (p.q == null) return '';
  const r = (x) => String(Math.round(x * 100) / 100);
  let q = p.q * k, q2 = p.q2 != null ? p.q2 * k : null, u = p.u;
  if (u === 'g' && q >= 1000) { q /= 1000; if (q2 != null) q2 /= 1000; u = 'kg'; }
  if (u === 'ml' && q >= 1000) { q /= 1000; if (q2 != null) q2 /= 1000; u = 'l'; }
  if ((u === 'g' || u === 'ml') && q >= 50) { q = Math.round(q / 5) * 5; if (q2 != null) q2 = Math.round(q2 / 5) * 5; }
  if (u === '' && q >= 2) { q = Math.round(q); if (q2 != null) q2 = Math.round(q2); }
  const qs = q2 != null ? r(q) + '-' + r(q2) : r(q);
  const pl = { cup: 'cups', clove: 'cloves', pack: 'packs', can: 'cans', slice: 'slices', bunch: 'bunches' };
  const us = u && pl[u] && (q > 1 || q2 != null) ? pl[u] : u;
  return qs + (us ? ' ' + us : '');
}
function scaleIng(line, k) { const p = parseIng(line); if (p.q == null) return p.name || String(line).trim(); return (fmtIngQty(p, k) + ' ' + p.name).trim(); }
function ingRow(line) { const p = parseIng(line); const n = p.name || String(line).trim(); return { n: n.charAt(0).toUpperCase() + n.slice(1), q: fmtIngQty(p, 1) }; }
// Menu card on the plan page: each world's own artwork (public/media/menu-bg), with the chosen dishes laid out on it.
// Sizes are in card pixels (794 x 1123, A4); the text shrinks until every dish fits.
const MCARD = [
  { k: 'italian', bg: '#A31E16', h: '#F0C541', c: '#FBF3E4', f: 'Anton', up: 1 },
  { k: 'greek', bg: '#1B70C2', h: '#FFD3E8', c: '#FFFFFF', f: 'DM Serif Display' },
  { k: 'disco', bg: '#161419', h: '#F0687C', c: '#F3F2F7', f: 'DM Serif Display' },
  { k: 'cafe', bg: '#3A2215', h: '#E0A055', c: '#FBF3E4', f: 'DM Serif Display' },
  { k: 'garden', bg: '#89B27D', h: '#9C2140', c: '#2A1F1A', f: 'DM Serif Display', y: 634 },
  { k: 'wine', bg: '#EC8181', h: '#5E0A1C', c: '#5E0A1C', f: 'Italiana', w: 600 },
  { k: 'coquette', bg: '#500812', h: '#E3AE4E', c: '#FBF0DC', f: 'Italiana', one: 1 },
];
function menuCard(world, menu) {
  const m = MCARD[world] || MCARD[0];
  const cols = m.one ? 1 : 2, top = m.one ? 300 : (m.y || 592), H = (m.one ? 1000 : 1030) - top, W = m.one ? 330 : 700, cw = m.one ? 320 : 340;
  // start at a size that keeps ordinary dish names on one line
  const longest = Math.max(1, ...menu.flatMap((g) => g.items.map((t) => String(t).length)));
  let s = Math.max(22, Math.min(m.one ? 25 : 30, Math.floor((cw / (longest * 0.54)) * 2) / 2)), hs = 0, gap = 0;
  for (; s > 11; s -= 0.5) {
    hs = Math.min(m.one ? 38 : 40, s * 1.45); gap = s * 0.7;
    const hg = menu.map((g) => hs * 1.2 + 4 + g.items.reduce((a, t) => a + Math.ceil((String(t).length * s * 0.54) / cw) * s * 1.32, 0));
    let sum = 0; for (let i = 0; i < hg.length; i += cols) sum += Math.max(...hg.slice(i, i + cols)) + (i ? gap : 0);
    if (sum <= H) break;
  }
  const al = m.one ? 'left' : 'center';
  return {
    box: 'position:relative;width:794px;height:1123px;box-sizing:border-box;overflow:hidden;background:' + m.bg + ' url(/media/menu-bg/' + m.k + '.jpeg) center/cover',
    area: 'position:absolute;left:' + (m.one ? 70 : 47) + 'px;top:' + top + 'px;width:' + W + 'px;height:' + H + 'px;display:flex;flex-wrap:wrap;justify-content:' + al + ';align-content:' + (m.one ? 'flex-start' : 'center') + ';row-gap:' + gap + 'px;text-align:' + al,
    grp: 'width:' + (m.one ? cw : 350) + 'px;box-sizing:border-box;' + (m.one ? '' : 'padding:0 5px'),
    head: "font-family:'" + m.f + "',serif;font-weight:400;font-size:" + hs + 'px;line-height:1.2;margin-bottom:4px;color:' + m.h + (m.up ? ';text-transform:uppercase;letter-spacing:1px' : ''),
    item: "font-family:'DM Sans',sans-serif;font-weight:" + (m.w || 500) + ';font-size:' + s + 'px;line-height:1.32;color:' + m.c,
  };
}
