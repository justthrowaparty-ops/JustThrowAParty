const JC = window.__jtapC; // everything about a world comes from here (src/lib/content.js: data/table.json + the admin)
try { document.documentElement.setAttribute('data-w', String((JSON.parse(localStorage.getItem('jtap2') || '{}')).world || 0)); } catch (e) {}
const editBack = () => { try { return sessionStorage.getItem('jtap_edit') === '1'; } catch (e) { return false; } };
// a world without a full meal is always snacks, also for plans that were saved before
const worldFood = (P) => { if (!JC.fullMeal(P.world || 0)) P.food = 0; return P; };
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
const F_ = { sans: "'DM Sans','Heebo',sans-serif", serif: "'DM Serif Display','Frank Ruhl Libre',serif", ital: "'Italiana','Frank Ruhl Libre',serif", mark: "'Permanent Marker','Frank Ruhl Libre',cursive", hand: "'Nothing You Could Do','Frank Ruhl Libre',cursive", brush: "'Caveat Brush','Frank Ruhl Libre',cursive", script: "'Pinyon Script','Frank Ruhl Libre',cursive", anton: "'Anton','Frank Ruhl Libre',sans-serif", cond: "'Instrument Serif','Frank Ruhl Libre',serif", mono: "'Space Mono','Heebo',monospace" };
const UP = 'text-transform:uppercase;letter-spacing:.1em;';
// Menu card on the plan page: each world's own artwork (public/media/menu-bg), with the chosen dishes laid out on it.
// Sizes are in card pixels (794 x 1123, A4); the text shrinks until every dish fits.
// The short line at the bottom of the invitation and the menu, and the party's name: from the admin. The host can rewrite them in step 3.
const TAGS = JC.tags, TAGS_HE = JC.tagsHe, PARTY_HE = JC.namesHe;
// what the host wrote on the invitation, or our words: 1 = name of the party, 3 = the short line
const invText = (P, role) => { const he = P.invLang === 'he', w = P.world || 0; const c = P.inv && P.inv[he ? 'he' : 'en']; if (c && c[role] != null) return c[role]; return role === 1 ? (he ? PARTY_HE[w] : WORLDS[w]) : (he ? TAGS_HE[w] : TAGS[w]); };
const partyName = (P) => invText(P, 1).replace(/\s+/g, ' ').trim() || WORLDS[P.world || 0];
const MCARD = [
  { k: 'italian', bg: '#A31E16', h: '#F0C541', c: '#FBF3E4', f: 'Anton', up: 1, n: [28, 27, F_.mark, '#FBF3E4', -2], g: [1046, 27, F_.mark, '#F0C541', -2] },
  { k: 'greek', bg: '#1B70C2', h: '#FFD3E8', c: '#FFFFFF', f: 'DM Serif Display', n: [32, 29, F_.hand, '#FFFFFF', -2], g: [1048, 26, F_.hand, '#FFD3E8', -2] },
  { k: 'disco', bg: '#161419', h: '#F0687C', c: '#F3F2F7', f: 'DM Serif Display', n: [394, 23, F_.hand, '#F3F2F7', -3], g: [1048, 26, F_.hand, '#F0687C', -2] },
  { k: 'cafe', im: 'cafe-c', bg: '#FBF3E4', h: '#B3202A', c: '#5A3A2A', f: 'DM Serif Display', n: [34, 28, F_.serif, '#5A3A2A', 0], g: [1044, 32, F_.brush, '#B3202A', -2] },
  { k: 'garden', bg: '#89B27D', h: '#9C2140', c: '#2A1F1A', f: 'DM Serif Display', y: 660, n: [140, 25, F_.hand, '#2A1F1A', -1], g: [1054, 24, F_.hand, '#9C2140', -1] },
  { k: 'wine', bg: '#EC8181', h: '#5E0A1C', c: '#5E0A1C', f: 'Italiana', w: 600, n: [40, 26, F_.ital, '#5E0A1C', 0, UP], g: [1040, 38, F_.script, '#5E0A1C', 0] },
  { k: 'coquette', bg: '#500812', h: '#E3AE4E', c: '#FBF0DC', f: 'Italiana', one: 1, n: [62, 28, F_.ital, '#E3AE4E', 0, UP], g: [1016, 42, F_.script, '#E3AE4E', 0] },
];
function menuCard(P, menu) {
  const art = JC.menuArt(P.world || 0);
  const m = Object.assign({ area: art.area }, MCARD.find((x) => art.bg.endsWith('/menu-bg/' + (x.im || x.k) + '.jpeg')) || { f: 'DM Serif Display', y: art.area === 'full' ? 130 : 592, n: [40, 27, F_.serif, '', 0], g: [1046, 25, F_.serif, '', 0] });
  // colours: headings and dishes as set in the admin; the party name and the short line follow whichever of the two they were drawn in
  const wasHead = (c) => c && c === m.h; m.n = m.n.slice(); m.g = m.g.slice(); m.n[3] = wasHead(m.n[3]) ? art.head : art.text; m.g[3] = wasHead(m.g[3]) || !m.g[3] ? art.head : art.text; m.h = art.head; m.c = art.text;
  const name = partyName(P), tag = invText(P, 3);
  const strip = ([y, s, f, c, rot, x], t) => { const he = /[\u0590-\u05FF]/.test(t); return 'position:absolute;left:' + (m.one ? 70 : 60) + 'px;right:60px;top:' + y + 'px;text-align:' + (m.one ? 'left' : 'center') + ';font-family:' + f + ';font-size:' + Math.min(s, 1100 / Math.max(1, t.length)) + 'px;line-height:1.35;white-space:nowrap;color:' + c + ';' + (he ? '' : x || '') + (rot ? 'transform:rotate(' + rot + 'deg)' : ''); };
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
    name, tag, nameCss: strip(m.n, name), tagCss: strip(m.g, tag),
    box: 'position:relative;width:794px;height:1123px;box-sizing:border-box;overflow:hidden;background:' + (m.bg || '#FBF3E4') + ' url("' + art.bg + '") center/cover',
    area: 'position:absolute;left:' + (m.one ? 70 : 47) + 'px;top:' + top + 'px;width:' + W + 'px;height:' + H + 'px;display:flex;flex-wrap:wrap;justify-content:' + al + ';align-content:' + (m.one ? 'flex-start' : 'center') + ';row-gap:' + gap + 'px;text-align:' + al,
    grp: 'width:' + (m.one ? cw : 350) + 'px;box-sizing:border-box;' + (m.one ? '' : 'padding:0 5px'),
    head: "font-family:'" + m.f + "',serif;font-weight:400;font-size:" + hs + 'px;line-height:1.2;margin-bottom:4px;color:' + m.h + (m.up ? ';text-transform:uppercase;letter-spacing:1px' : ''),
    item: "font-family:'DM Sans',sans-serif;font-weight:" + (m.w || 500) + ';font-size:' + s + 'px;line-height:1.32;color:' + m.c,
  };
}
// Invitations: our own designs (public/media/inv-bg), with live text on top. Which three a world shows, and in what order, is set in the admin.
// Numbers are card pixels (440 x 660). t = title: [top, height, biggest size, letter width], the rest: [top, size].
const HIDE_ = [0, 1, F_.sans, '#000', 'display:none;'];
const poster = (bg, c, a) => ({ bg, t: [118, 300, 112, 0.57, F_.ital, c, 'letter-spacing:-.02em;', 1.0], i: [58, 18, F_.ital, c, UP], w: [452, 22, F_.ital, a, ''], p: [484, 22, F_.ital, a, ''], g: [532, 20, F_.ital, a, 'font-style:italic;'], h: [580, 18, F_.ital, c, UP] });
const DESIGNS = {
  'italian-0': { im: 'italian-0', g: [558, 20, F_.mark, '#FFFFFF', 'transform:rotate(-2deg);'], t: [420, 60, 40, 0.68, F_.mark, '#FFFFFF', 'transform:rotate(-3deg);', 1.1], i: [388, 21, F_.mark, '#FFFFFF', 'transform:rotate(-3deg);'], w: [206, 25, F_.mark, '#FFFFFF', 'transform:rotate(-3deg);'], p: [482, 22, F_.mark, '#FFFFFF', 'transform:rotate(-3deg);'], h: [602, 20, F_.mark, '#FFFFFF', 'transform:rotate(-2deg);'] },
  'italian-1': { im: 'italian-1', g: [530, 18, F_.mark, '#F0C541', 'transform:rotate(-2deg);'], t: [58, 122, 78, 0.45, F_.anton, '#F0C541', 'text-transform:uppercase;', 1.12], i: [32, 18, F_.mark, '#FBF3E4', 'transform:rotate(-2deg);'], w: [498, 16, F_.sans, '#FBF3E4', 'font-weight:600;' + UP], p: [578, 14, F_.sans, '#FBF3E4', UP], h: [604, 14, F_.sans, '#FBF3E4', UP] },
  'italian-2': { im: 'italian-2', g: [124, 19, F_.ital, '#161210', 'font-style:italic;'], t: [42, 80, 74, 0.45, F_.ital, '#161210', '', 1.05], i: [20, 19, F_.ital, '#161210', ''], w: [574, 17, F_.ital, '#161210', 'font-weight:600;' + UP], p: [632, 16, F_.ital, '#161210', 'letter-spacing:.04em;'], h: [602, 20, F_.ital, '#161210', UP] },
  'greek-0': { im: 'greek-0', g: [532, 18, F_.brush, '#FFFFFF', ''], t: [408, 62, 48, 0.46, F_.brush, '#FFFFFF', '', 1.1], i: [380, 24, F_.brush, '#F6B3D6', ''], w: [482, 16, F_.sans, '#FFFFFF', 'font-weight:600;' + UP], p: [510, 14, F_.sans, '#FFFFFF', UP], h: [562, 21, F_.brush, '#F6B3D6', ''] },
  'greek-1': { im: 'greek-1', g: [486, 18, F_.hand, '#FFD3E8', 'transform:rotate(-1deg);'], t: [358, 84, 66, 0.52, F_.serif, '#FBF3E4', '', 1.05], i: [328, 19, F_.hand, '#FFFFFF', 'transform:rotate(-2deg);'], w: [452, 16, F_.sans, '#FFFFFF', 'font-weight:600;' + UP], p: [544, 14, F_.sans, '#FFFFFF', UP], h: [572, 14, F_.sans, '#FFFFFF', UP] },
  'greek-plain': poster('#2F5DA8', '#FBF3E4', '#F6B3D6'),
  'greek-2': { im: 'greek-2', t: [334, 70, 40, 0.56, F_.sans, '#141C46', 'font-weight:800;letter-spacing:-.01em;', 1.05, 200, 'left'], i: [296, 30, "'Reenie Beanie','Frank Ruhl Libre',cursive", '#141C46', '', 'left'], w: [416, 15, F_.sans, '#141C46', '', 'left'], p: [440, 15, F_.sans, '#141C46', '', 'left'], h: [488, 15, F_.sans, '#141C46', 'white-space:pre-line;', 'left'], g: [548, 15, F_.sans, '#141C46', '', 'left'] },
  'disco-0': { im: 'disco-0', g: [522, 18, F_.hand, '#F0687C', 'transform:rotate(-2deg);'], t: [396, 84, 68, 0.52, F_.serif, '#F3F2F7', '', 1.05], i: [364, 20, F_.hand, '#F3F2F7', 'transform:rotate(-3deg);'], w: [490, 16, F_.sans, '#F3F2F7', 'font-weight:600;' + UP], p: [568, 14, F_.sans, '#F3F2F7', UP], h: [594, 14, F_.sans, '#F3F2F7', UP] },
  'disco-plain': poster('#8E1F33', '#F3F2F7', '#C9CCD8'),
  'disco-2': { im: 'disco-2', g: [612, 19, F_.hand, '#8C1627', ''], t: [200, 84, 66, 0.55, "'Shrikhand','Frank Ruhl Libre',cursive", '#8C1627', '', 1.0], i: [178, 14, F_.sans, '#8C1627', 'font-weight:600;' + UP], w: [298, 14, F_.sans, '#8C1627', 'font-weight:600;' + UP], p: [578, 13, F_.sans, '#8C1627', UP], h: [546, 17, F_.sans, '#8C1627', 'font-weight:700;' + UP] },
  // neon sign: the live letters are the white core, their outline is the tube, the light is a filter behind them (a text-shadow would tint the white core)
  'disco-3': { im: 'disco-3', heb: 0.62, light: 'radial-gradient(ellipse 72% 46% at 50% 47%,rgba(255,28,52,.42),rgba(220,18,44,.2) 48%,rgba(160,10,34,.07) 76%,transparent),', i: [118, 15, F_.sans, '#F6E9EA', 'font-weight:600;' + UP], t: [160, 312, 116, 0.42, "'Sacramento','Frank Ruhl Libre',cursive", '#FFFFFF', '-webkit-text-stroke:.036em #FF9A9F;paint-order:stroke fill;filter:drop-shadow(0 0 .01em #FF3A4C) drop-shadow(0 0 .016em #FF2A40) drop-shadow(0 0 .03em #FF2A40) drop-shadow(0 0 .07em #FF1E36) drop-shadow(0 0 .22em rgba(255,24,48,.75)) drop-shadow(.05em .1em .05em rgba(0,0,0,.5));', 0.9, 340], w: [486, 16, F_.sans, '#F6E9EA', 'font-weight:600;' + UP], p: [512, 13, F_.sans, '#F6E9EA', UP], g: [540, 28, F_.script, '#FFE6E4', 'text-shadow:0 0 4px #FF3347,0 0 12px rgba(255,30,54,.8);'], h: [606, 13, F_.sans, '#D9C6C9', UP] },
  'cafe-0c': { im: 'cafe-0c', g: [530, 21, F_.brush, '#B3202A', 'transform:rotate(-2deg);'], t: [50, 126, 80, 0.46, F_.brush, '#B3202A', 'transform:rotate(-2deg);', 1.0], i: [28, 20, F_.serif, '#5A3A2A', ''], w: [496, 16, F_.sans, '#5A3A2A', 'font-weight:600;' + UP], p: [580, 14, F_.sans, '#5A3A2A', UP], h: [604, 20, F_.serif, '#5A3A2A', ''] },
  'cafe-2c': { im: 'cafe-2c', i: [222, 13, F_.sans, '#B3202A', 'font-weight:600;' + UP], t: [248, 138, 56, 0.5, F_.serif, '#5A3A2A', '', 1.02, 290], g: [398, 27, "'Dancing Script','Frank Ruhl Libre',cursive", '#B3202A', ''], w: [458, 14, F_.sans, '#5A3A2A', 'font-weight:600;' + UP], p: [482, 13, F_.sans, '#5A3A2A', UP], h: [520, 17, F_.serif, '#5A3A2A', 'left:84px;right:84px;'] },
  'cafe-3k': { im: 'cafe-3k', i: [58, 13, F_.sans, '#A3202C', 'font-weight:700;' + UP], t: [62, 330, 124, 0.55, "'Mansalva','Frank Ruhl Libre',cursive", '#A3202C', 'transform:rotate(-2deg) scaleY(1.4);transform-origin:50% 0;', 0.95, 412], w: [522, 16, F_.sans, '#A3202C', 'font-weight:700;' + UP], p: [548, 15, F_.sans, '#A3202C', 'font-weight:600;' + UP], h: [576, 14, F_.sans, '#A3202C', ''], g: [598, 15, F_.sans, '#A3202C', ''] },
  'cafe-4i': { im: 'cafe-4i', t: [231, 22, 15, 0.64, "'Nunito','Heebo',sans-serif", '#8D1F21', 'font-weight:800;text-transform:uppercase;', 1.15, 392], i: [0, 1, "'Nunito','Heebo',sans-serif", '#8D1F21', 'display:none;'], w: [306, 12.5, "'Nunito','Heebo',sans-serif", '#8D1F21', ''], p: [370, 12.5, "'Nunito','Heebo',sans-serif", '#8D1F21', 'white-space:pre-line;'], h: [0, 1, "'Nunito','Heebo',sans-serif", '#8D1F21', 'display:none;'], g: [453, 12.5, "'Nunito','Heebo',sans-serif", '#8D1F21', 'white-space:pre-line;'] },
  'cafe-plain': poster('#6E3A22', '#FBF3E4', '#E9B97C'),
  'garden-0': { im: 'garden-0', g: [508, 17, F_.hand, '#9C2140', 'transform:rotate(-1deg);'], t: [114, 74, 64, 0.52, F_.serif, '#2A1F1A', '', 1.05], i: [92, 18, F_.hand, '#2A1F1A', ''], w: [190, 15, F_.sans, '#2A1F1A', 'font-weight:600;' + UP], p: [550, 14, F_.sans, '#2A1F1A', UP], h: [580, 20, F_.serif, '#9C2140', ''] },
  // when / where / wear in rows (r: colour) instead of the centred date and place lines; wear shows when the host filled in a dress code
  'garden-1': { im: 'garden-1', r: '#1F2B63', i: [150, 11.5, F_.sans, '#1F2B63', 'font-weight:600;text-transform:uppercase;letter-spacing:.24em;'], t: [170, 52, 40, 0.4, F_.cond, '#1F2B63', 'font-style:italic;', 1.02, 250], w: [0, 1, F_.sans, '#000', 'display:none;'], p: [0, 1, F_.sans, '#000', 'display:none;'], g: [478, 23, F_.cond, '#1F2B63', 'font-style:italic;left:96px;right:96px;'], h: [528, 11, F_.sans, '#1F2B63', 'font-weight:600;letter-spacing:.06em;left:110px;right:110px;'] },
  'garden-2n': { im: 'garden-2n', i: [214, 11, "'Cinzel','Frank Ruhl Libre',serif", '#EBC977', 'font-weight:500;text-transform:uppercase;letter-spacing:.32em;'], t: [238, 150, 74, 0.5, "'Bodoni Moda','Frank Ruhl Libre',serif", '#F6EBD2', 'font-style:italic;letter-spacing:-.01em;text-shadow:0 0 9px rgba(255,196,110,.35);', 0.95, 330], w: [413, 11.5, "'Cinzel','Frank Ruhl Libre',serif", '#F6EBD2', 'font-weight:500;text-transform:uppercase;letter-spacing:.22em;'], p: [437, 10.5, "'Cormorant Garamond','Frank Ruhl Libre',serif", '#EBC977', 'font-weight:600;text-transform:uppercase;letter-spacing:.24em;'], g: [467, 18, "'Cormorant Garamond','Frank Ruhl Libre',serif", '#F6EBD2', 'font-style:italic;font-weight:500;'], h: [509, 14, "'Cormorant Garamond','Frank Ruhl Libre',serif", '#EBC977', 'font-style:italic;font-weight:500;white-space:pre-line;'] },
  'garden-plain': poster('#4F7A45', '#FBF3E4', '#F5E3A0'),
  'wine-0': { im: 'wine-0t', g: [458, 12, F_.mono, '#A80F24', 'text-transform:uppercase;'], t: [218, 134, 66, 0.44, F_.cond, '#C0142B', 'text-transform:uppercase;letter-spacing:-.01em;', 0.98, 330], i: [192, 14, F_.mono, '#A80F24', 'text-transform:uppercase;'], w: [366, 17, F_.mono, '#A80F24', 'text-transform:uppercase;'], p: [404, 14, F_.mono, '#A80F24', 'text-transform:uppercase;'], h: [430, 14, F_.mono, '#A80F24', 'text-transform:uppercase;'] },
  'wine-1': { im: 'wine-1', g: [488, 25, F_.script, '#5E0A1C', ''], t: [52, 128, 76, 0.47, F_.script, '#FFF8EC', '', 0.95], i: [30, 17, F_.ital, '#5E0A1C', 'text-transform:uppercase;letter-spacing:.2em;'], w: [540, 17, F_.sans, '#5E0A1C', 'font-weight:600;' + UP], p: [570, 14, F_.sans, '#5E0A1C', 'font-weight:600;' + UP], h: [596, 14, F_.sans, '#5E0A1C', 'font-weight:600;' + UP] },
  // f: the first word of the name has its own look, on its own line: [style, size and letter width against the rest, line height]
  'wine-3g': { im: 'wine-3g', f: ["font-family:'Abril Fatface','Frank Ruhl Libre',serif;font-style:normal;font-weight:700;font-synthesis:none;color:#B0202C;", 1.36, 0.56, 1.0], i: [64, 11, F_.sans, '#5E0A1C', 'font-weight:600;text-transform:uppercase;letter-spacing:.24em;'], t: [78, 120, 46, 0.4, F_.cond, '#5E0A1C', 'font-style:italic;', 1.05, 380], w: [487, 12.5, F_.sans, '#5E0A1C', 'font-weight:600;text-transform:uppercase;letter-spacing:.16em;'], p: [512, 10.5, F_.sans, '#B0202C', 'font-weight:600;text-transform:uppercase;letter-spacing:.2em;'], g: [541, 24, F_.cond, '#5E0A1C', 'font-style:italic;'], h: [586, 11, F_.sans, '#5E0A1C', 'font-weight:500;letter-spacing:.06em;'] },
  'wine-plain': poster('#C0272D', '#FFF8EC', '#F6C9D8'),
  'coquette-0': { im: 'coquette-0', g: [478, 24, F_.script, '#8A6020', ''], t: [210, 116, 66, 0.44, F_.script, '#94692A', '', 1.0, 340], i: [180, 16, F_.ital, '#8A6020', 'font-weight:600;text-transform:uppercase;letter-spacing:.2em;'], w: [356, 17, F_.ital, '#8A6020', 'font-weight:600;' + UP], p: [392, 16, F_.ital, '#8A6020', 'font-weight:600;' + UP], h: [430, 28, F_.script, '#8A6020', ''] },
  'coquette-1': { im: 'coquette-1', g: [250, 30, F_.script, '#FBF0DC', 'right:225px;', 'left'], t: [66, 140, 66, 0.55, F_.ital, '#FBF0DC', '', 1.05, 376, 'left'], i: [36, 17, F_.ital, '#E3AE4E', 'text-transform:uppercase;letter-spacing:.2em;', 'left'], w: [570, 16, F_.sans, '#E3AE4E', UP], p: [598, 14, F_.sans, '#FBF0DC', UP], h: [622, 14, F_.sans, '#FBF0DC', UP] },
  // the lady with the martini: heading, when and where in a column on the right (rc: its look in styles.css)
  'coquette-2': { im: 'coquette-2', r: '#161210', rc: 'deco', i: HIDE_, t: [150, 44, 19, 0.44, "'Barlow Condensed','Frank Ruhl Libre',sans-serif", '#161210', 'text-transform:uppercase;letter-spacing:.05em;padding-right:0;', 1.1, 300, 'right'], w: HIDE_, p: HIDE_, h: [431, 16, "'Playfair Display','Frank Ruhl Libre',serif", '#161210', 'font-style:italic;text-transform:uppercase;left:184px;right:44px;padding:0;', 'right'], g: [460, 14, "'Playfair Display','Frank Ruhl Libre',serif", '#161210', 'left:184px;right:44px;padding:0;', 'right'] },
  'coquette-3': { im: 'coquette-3', i: [37, 11, F_.ital, '#1B1414', 'font-weight:600;text-transform:uppercase;letter-spacing:.2em;'], t: [66, 62, 34, 0.79, "'Limelight','Frank Ruhl Libre',serif", '#1B1414', 'text-transform:uppercase;padding:0;', 1.1, 228], w: [138, 12, F_.ital, '#1B1414', 'font-weight:600;text-transform:uppercase;letter-spacing:.12em;'], fitP: 250, p: [157, 19, F_.script, '#A92B2B', 'left:80px;right:80px;'], g: [182, 19, F_.script, '#A92B2B', 'left:95px;right:95px;'], h: [207, 11, F_.ital, '#1B1414', 'font-weight:600;text-transform:uppercase;letter-spacing:.12em;'] },
  'coquette-plain': poster('#2A1F1A', '#F1E3C0', '#E3AE4E'),
};
// the picture in the admin (with sample words) -> the same design with live words
const DESIGN_OF = { 'inv-italian-dolcevita.png': 'italian-0', 'inv-italian-2.jpeg': 'italian-1', 'inv-italian-1.jpeg': 'italian-2', 'inv-greek-1.jpeg': 'greek-0', 'inv-greek-2.jpeg': 'greek-1', 'inv-greek-3.jpeg': 'greek-2', 'inv-disco-1.jpeg': 'disco-0', 'inv-disco-2.jpeg': 'disco-2', '2f3afea90d0bc4382df17cd7991048d8.jpg': 'disco-3', 'inv-cafe-5.jpeg': 'cafe-0c', 'inv-cafe-6.jpeg': 'cafe-2c', '1798619780330.png': 'cafe-3k', '1798620509248.png': 'cafe-4i', 'inv-garden-1.jpeg': 'garden-0', 'inv-garden-3.jpeg': 'garden-2n', 'inv-garden-2.jpeg': 'garden-1', 'inv-wine-1.jpeg': 'wine-0', 'inv-wine-1t.jpeg': 'wine-0', 'inv-wine-2.jpeg': 'wine-1', 'inv-wine-3.jpeg': 'wine-1', '1798632302890.png': 'wine-3g', 'inv-coquette-1.jpeg': 'coquette-0', 'inv-coquette-2.jpeg': 'coquette-1', 'inv-coquette-3.jpeg': 'coquette-1', '1798629904447.png': 'coquette-2', '1798630303611.png': 'coquette-3' };
// Every design has g, the world's sentence: it is on all the invitations of the world (admin: Invitation). Empty in the admin = not there.
// a picture uploaded in the admin: as it is with the sentence on a small label, or with our words on the top, middle or bottom of it
function uploaded(v) {
  const y = { top: 40, middle: 210, bottom: 390 }[v.mode]; const c = v.color;
  if (y == null) return { src: v.src, plain: 1, t: [0, 1, 20, 0.5, F_.sans, '#000', 'display:none;', 1], i: HIDE_, w: HIDE_, p: HIDE_, h: HIDE_, g: [618, 17, F_.serif, '#2A1F1A', 'left:50%;right:auto;width:max-content;max-width:380px;box-sizing:border-box;padding:4px 14px;background:#FBF3E4;border-radius:10px;transform:translateX(-50%);'] };
  return { src: v.src, i: [y, 18, F_.serif, c, ''], t: [y + 28, 96, 58, 0.52, F_.serif, c, '', 1.02], w: [y + 134, 16, F_.sans, c, 'font-weight:600;' + UP], p: [y + 158, 14, F_.sans, c, UP], h: [y + 182, 14, F_.sans, c, UP], g: [y + 206, 17, F_.serif, c, ''] };
}
const invList = (P) => JC.invites(P.world || 0).map((v) => { const f = v.src.split('?')[0].split('/').pop(); const k = v.src.startsWith('design:') ? v.src.slice(7) : DESIGN_OF[f]; return DESIGNS[k] && !v.mode ? DESIGNS[k] : uploaded(v); });
const invCount = (P) => invList(P).length;
const invPick = (P) => { const n = P.picked == null ? 0 : P.picked; return n < invCount(P) ? n : 0; };
const invTitleOf = partyName;
function inviteCard(P, n) {
  const d = invList(P)[n]; if (!d) return {};
  const line = (y, s, f, c, x, al) => 'position:absolute;outline:none;left:' + (al === 'left' ? 32 : 24) + 'px;right:24px;top:' + y + 'px;text-align:' + (al || 'center') + ';font-family:' + f + ';font-size:' + s + 'px;line-height:1.25;color:' + c + ';' + x;
  const [y, H, big, k0, f, c, x, lh, W = 392, al] = d.t;
  const k = d.heb && /[\u0590-\u05FF]/.test(invTitleOf(P)) ? d.heb : k0; // Hebrew falls back to a wider font
  const all = invTitleOf(P).split(/\s+/), F = d.f, words = F ? all.slice(1) : all; let s = big, rows = 1;
  const top = F ? F[1] * F[3] / lh : 0; // the first word's line, counted in lines of the rest
  for (; s > 18; s -= 1) {
    if (F && all[0].length * s * F[1] * F[2] > W) continue;
    const max = W / (s * k); rows = 1; let len = 0; let ok = true;
    for (const w of words) { if (w.length > max) { ok = false; break; } if (len && len + 1 + w.length > max) { rows += 1; len = w.length; } else len += (len ? 1 : 0) + w.length; }
    if (F && !words.length) rows = 0;
    if (ok && (rows + top) * s * lh <= H) break;
  }
  rows += top;
  const pad = al ? 0 : Math.max(0, (H - rows * s * lh) / 2), L = al === 'left' ? 30 : al === 'right' ? 396 - W : (440 - W - 16) / 2;
  return {
    box: 'position:relative;width:440px;height:660px;box-sizing:border-box;overflow:hidden;background:' + (d.light || '') + (d.im ? 'url(/media/inv-bg/' + d.im + '.jpeg) center/cover' : d.src ? '#FBF3E4 url("' + d.src + '") center/' + (d.plain ? 'contain' : 'cover') + ' no-repeat' : d.bg),
    rows: d.r ? 'color:' + d.r : '', rowsCls: 'invrows' + (d.rc ? ' ' + d.rc : '') + (String(P.place || '').length > 40 ? ' long' : ''), wear: d.r ? (P.dress || '').trim() : '',
    intro: line(...d.i), when: line(...d.w), place: line(d.p[0], d.fitP ? Math.max(12, Math.min(d.p[1], d.fitP / (String(P.place || '').length * 0.4 || 1))) : d.p[1], ...d.p.slice(2)), host: line(...d.h), tag: d.g && invText(P, 3).trim() ? line(...d.g) : 'display:none', tagText: TAGS[P.world || 0],
    first: F ? 'display:block;white-space:pre-wrap;overflow-wrap:normal;font-size:' + F[1] + 'em;line-height:' + F[3] + ';' + F[0] : '', maxH: F ? String(H) : '', one: !F, w1: all[0], w2: all.slice(1).join(' '),
    title: 'position:absolute;outline:none;left:' + L + 'px;width:' + (al ? W : W + 16) + 'px;top:' + Math.round(y + pad) + 'px;text-align:' + (al || 'center') + ';font-family:' + f + ';font-weight:400;font-size:' + s + 'px;line-height:' + lh + ';color:' + c + ';' + x,
  };
}
// What the table needs: from the admin (For the table). The number follows the guests.
function tableFor(P) {
  const g = P.guests; const size = g <= 8 ? '140 x 180 cm' : g <= 14 ? '140 x 260 cm' : '140 x 260 cm each';
  return JC.tableItems(P.world || 0, P.food).map((x) => {
    const n = Number(x.num) || 1;
    const q = x.rule === 'cloth' ? (g > 14 ? 2 : 1) : x.rule === 'guest' ? Math.ceil(g * n) : x.rule === 'half' ? Math.max(n, Math.ceil(g / 2)) : n;
    return { n: x.name, d: [x.desc, x.rule === 'cloth' ? size : ''].filter(Boolean).join(', '), q: String(q), href: x.link || '', lbl: /shein\.com\/pdsearch/.test(x.link || '') ? 'Find' : 'Open' };
  });
}
// Which parts the finished plan shows for this world, and the extra categories as cards (admin: Categories).
function partVals(P) {
  const w = P.world || 0; const has = (P.slots || []).length + (P.extras || []).length > 0;
  return {
    pInv: invCount(P) > 0, showMenu: has && JC.show(w, 'menu', P.food), noMenu: false, pTable: JC.show(w, 'table', P.food), pPlay: JC.show(w, 'playlist'),
    pShop: has && JC.show(w, 'shopping', P.food), pTodo: has && JC.show(w, 'todo', P.food), kitCards: JC.cards(w), hasFind: JC.show(w, 'table', P.food) && JC.tableItems(w, P.food).some((x) => /shein\.com\/pdsearch/.test(x.link || '')),
  };
}
