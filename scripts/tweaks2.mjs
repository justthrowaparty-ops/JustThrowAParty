// Second round of board edits (plan page, menu step, snack mode, back-to-plan flow). Called from build-pages.mjs.
import fs from 'node:fs';
const LINKS = (() => { const j = JSON.parse(fs.readFileSync('data/links.json', 'utf8')); return { spotify: j.spotify, shein: j.shein }; })();
const TABLE_IMGS = fs.existsSync('public/table') ? fs.readdirSync('public/table') : [];
const TITLES = ['Italian classics, made to be shared', 'Greek flavours, made to be shared', 'Party bites and drinks that keep the night going', 'Pastries, coffee and sweet things', 'Fresh seasonal food for a long garden table', 'Small bites for a table of bubbles', 'Small plates and champagne, passed on trays'];
const SPOTIFY = ['italian dinner party', 'greek dinner party', 'disco party', 'cafe jazz brunch', 'garden party acoustic', 'champagne brunch playlist', 'old hollywood jazz'];

const PLAYLISTS = [[["Volare", "Dean Martin"], ["Azzurro", "Adriano Celentano"], ["Con te partir\u00f2", "Andrea Bocelli"], ["Felicit\u00e0", "Al Bano & Romina Power"], ["L'italiano", "Toto Cutugno"], ["Pi\u00f9 bella cosa", "Eros Ramazzotti"]], [["Zorba's Dance", "Mikis Theodorakis"], ["Ta Pedia Tou Pirea", "Melina Mercouri"], ["The White Rose of Athens", "Nana Mouskouri"], ["Shake It", "Sakis Rouvas"], ["My Number One", "Helena Paparizou"], ["Fuego", "Eleni Foureira"]], [["Last Dance", "Donna Summer"], ["Stayin' Alive", "Bee Gees"], ["I Will Survive", "Gloria Gaynor"], ["September", "Earth, Wind & Fire"], ["Dancing Queen", "ABBA"], ["Le Freak", "Chic"]], [["La Vie en Rose", "\u00c9dith Piaf"], ["Fly Me to the Moon", "Frank Sinatra"], ["Dream a Little Dream of Me", "Ella Fitzgerald & Louis Armstrong"], ["Here Comes the Sun", "The Beatles"], ["Valerie", "Amy Winehouse"], ["Sunday Morning", "Maroon 5"]], [["Here Comes the Sun", "The Beatles"], ["Banana Pancakes", "Jack Johnson"], ["Island in the Sun", "Weezer"], ["Put Your Records On", "Corinne Bailey Rae"], ["Three Little Birds", "Bob Marley"], ["Sunday Best", "Surfaces"]], [["Pink Champagne", "Joe Liggins"], ["Cheers (Drink to That)", "Rihanna"], ["Dancing On My Own", "Robyn"], ["Good as Hell", "Lizzo"], ["Girls Just Want to Have Fun", "Cyndi Lauper"], ["Toxic", "Britney Spears"]], [["Moon River", "Audrey Hepburn"], ["Fly Me to the Moon", "Frank Sinatra"], ["Diamonds Are a Girl's Best Friend", "Marilyn Monroe"], ["The Way You Look Tonight", "Fred Astaire"], ["La Vie en Rose", "\u00c9dith Piaf"], ["Cheek to Cheek", "Ella Fitzgerald & Louis Armstrong"]]];
const tableScript = `
const PLS = ${JSON.stringify(PLAYLISTS)};
const SPOT = ${JSON.stringify(SPOTIFY)};
const TBLIMG = ${JSON.stringify(TABLE_IMGS)};
const WKEYS = ['italian', 'greek', 'disco', 'cafe', 'garden', 'wine', 'coquette'];
const LINKS = ${JSON.stringify(LINKS)};
const ACTLBL = { invite: 'Send', remind: 'Send reminder', photos: 'Ask for photos' };
const HE_WORLD_NAMES = ['ערב איטלקי', 'ערב יווני', 'ערב דיסקו', 'יום הולדת בבית קפה', 'מסיבת גן', 'ערב שמפניה ורוד', 'ערב הוליווד הישנה'];
function gcalFor(P, td) {
  const pad = (n) => String(n).padStart(2, '0');
  const base = new Date((P.date || nextSat()) + 'T00:00:00');
  const f = (m) => { const d = new Date(base); d.setHours(0, m, 0, 0); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; };
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(WORLDS[P.world] || WORLDS[0]) + '&dates=' + f(P.start) + '/' + f(P.start + 240) + '&location=' + encodeURIComponent((P.place || '').trim()) + '&details=' + encodeURIComponent('Planned with Just Throw a Party\\n\\n' + td.map((gr) => gr.when + '\\n' + gr.items.map((x) => '- ' + x.split('|')[0]).join('\\n')).join('\\n\\n'));
}
const TBL = [
  { cloth: 'Red gingham', plate: 'White dinner plates', gl: 'Stemmed wine glasses', nap: 'Linen napkins, white or red', can: 'Tall tapers in empty wine bottles', mid: 'A bowl of lemons down the middle', card: 'Handwritten place cards', q: ['red gingham tablecloth', 'linen napkins', 'taper candles', 'lemon bowl centerpiece', 'place cards'] },
  { cloth: 'White cloth with a blue runner', plate: 'White plates, plus small bowls for dips', gl: 'Short tumblers and wine glasses', nap: 'Blue cotton napkins', can: 'Pillar candles in glass jars', mid: 'Olive branches in a jug', card: 'Small cards, written in blue pen', q: ['white tablecloth blue table runner', 'blue cotton napkins', 'pillar candles glass jar', 'faux olive branch', 'place cards'] },
  { cloth: 'Silver or black cloth', plate: 'Black plates, side-plate size', gl: 'Coupe glasses', nap: 'Silver napkins', can: 'LED candles', mid: 'Mini disco balls in mixed sizes', card: 'Glitter name tags', q: ['silver sequin tablecloth', 'silver napkins', 'led candles', 'mini disco balls', 'glitter name tags'] },
  { cloth: 'Brown kraft paper roll', plate: 'Small dessert plates', gl: 'Latte glasses and cups', nap: 'Paper napkins with a cherry-red print', can: 'Number or letter candles for the cake', mid: 'A cake stand for the cake', card: 'Mini menu cards', q: ['kraft paper table roll', 'red paper napkins', 'birthday number candles', 'cake stand', 'mini menu cards'] },
  { cloth: 'Linen cloth in green or white', plate: 'Mixed plates, any pattern', gl: 'Jam jars or stemless glasses', nap: 'Cloth napkins in sage', can: 'Candles in jars', mid: 'Wildflowers in small jars', card: 'Leaf place cards', q: ['linen tablecloth sage green', 'sage green napkins', 'jar candles', 'mason jar vase', 'leaf place cards'] },
  { cloth: 'Blush pink or white cloth', plate: 'Small plates for canap\u00e9s', gl: 'Champagne coupes or flutes, plus water glasses', nap: 'Pink or white napkins', can: 'Pink taper candles', mid: 'An ice bucket and fresh flowers in the middle', card: 'Menu cards with the bubbles on offer', q: ['pink tablecloth', 'pink napkins', 'pink taper candles', 'champagne coupes', 'ice bucket'] },
  { cloth: 'Black or ivory cloth', plate: 'White plates with a gold rim', gl: 'Coupe or champagne glasses', nap: 'Ivory napkins with a gold ring', can: 'Tall ivory taper candles', mid: 'Pearl garland and gold candlesticks down the middle', card: 'Gold-edged place cards', q: ['black tablecloth', 'ivory napkins', 'ivory taper candles', 'pearl garland', 'gold candlesticks'] },
];
const TBLV = {
  0: {
    meal: { cloth: 'Red and white gingham', plate: 'Sage-green dinner plates, plus white plates with a blue rim for the pasta', gl: 'Stemmed spritz glasses and short water tumblers', nap: 'Striped or plain linen napkins in grey and white', can: 'White taper candles in simple holders', mid: 'Vine tomatoes on a stand and wildflowers in a tin can', card: 'Handwritten place cards', q: ['red gingham tablecloth', 'striped linen napkins', 'white taper candles', 'wildflowers tin can vase', 'place cards'], extra: [{ n: 'Bread basket', d: 'A wicker basket with a cloth', fix: 2 }, { n: 'Small bowls', d: 'For parmesan and olives', fix: 3 }] },
    snacks: { cloth: 'Red and white gingham, one long table', plate: 'Stacks of small white and sage plates', gl: 'Spritz glasses and water tumblers', nap: 'Striped linen napkins, in a basket', can: 'Tall white tapers', mid: 'Potted basil and tomato plants in terracotta', card: 'Small labels for the dishes', cardN: 8, q: ['red gingham tablecloth', 'striped linen napkins', 'white taper candles', 'terracotta pots', 'food labels'], extra: [{ n: 'Wooden boards and platters', d: 'For the antipasti', fix: 4 }, { n: 'Bread baskets', d: 'Wicker, lined with a cloth', fix: 2 }, { n: 'Small bowls', d: 'For olives and dips', fix: 4 }, { n: 'Water jug', d: 'Glass or metal', fix: 2 }, { n: 'Cutlery basket', d: 'Forks and napkins in one basket', fix: 1 }] }
  },
  1: {
    meal: { cloth: 'Natural linen cloth with kraft paper over it', plate: 'White dinner plates and small plates', gl: 'Wine glasses and clear or green tumblers', nap: 'White cloth napkins', can: 'Tall tapers, with tea lights in small glasses', mid: 'A runner of bougainvillea or pink flowers down the middle', card: 'Small cards', q: ['natural linen tablecloth', 'white cloth napkins', 'taper candles', 'faux bougainvillea garland', 'place cards'], extra: [{ n: 'Small bowls', d: 'Terracotta, for dips and olives', fix: 4 }, { n: 'Water carafes', d: 'Glass', fix: 2 }] },
    snacks: { cloth: 'Brown kraft paper over a white linen cloth', plate: 'White plates, stacked at one end', gl: 'Water tumblers, plus carafes with lemon', nap: 'White cloth napkins', can: 'Pillar candles and tea lights in small glasses', mid: 'Bougainvillea and olive branches in terracotta vases', card: 'Small labels for the dishes', cardN: 8, q: ['kraft paper table roll', 'white cloth napkins', 'pillar candles glass', 'faux olive branch', 'food labels'], extra: [{ n: 'Terracotta bowls', d: 'For dips and olives', fix: 4 }, { n: 'Wicker bread baskets', d: 'Lined with a cloth', fix: 2 }, { n: 'Glass carafes', d: 'For lemon water', fix: 2 }, { n: 'Serving platters', d: 'White, large', fix: 4 }] }
  },
  2: {
    snacks: { cloth: 'Bare wooden table, or a dark cloth', plate: 'Small plates and bowls for the snacks', gl: 'Coupe glasses, plus red party cups', nap: 'Paper cocktail napkins', can: 'Mini disco balls instead of candles', mid: 'A big silver punch bowl with ice and bottles', card: 'Small labels for the dishes', cardN: 8, q: ['silver foil fringe curtain', 'paper cocktail napkins', 'mini disco balls', 'silver punch bowl', 'food labels'], extra: [{ n: 'Silver foil curtain', d: 'The backdrop behind the table', fix: 2 }, { n: 'Tiered stands', d: 'For olives, pretzels and limes', fix: 2 }, { n: 'Cocktail picks and tongs', d: 'A pack of picks, one pair of tongs', fix: 1 }, { n: 'Ice bucket or punch bowl', d: 'Silver, for the bottles', fix: 1 }] }
  },
  4: {
    meal: { cloth: 'A linen runner down a wooden table', plate: 'White dinner plates with a side plate', gl: 'Wine glasses for the ros\u00e9, plus tumblers', nap: 'Linen napkins, each with a sprig of herbs', can: 'String lights overhead instead of candles', mid: 'Wildflowers in small jars, with a jug of pink lemonade', card: 'Leaf place cards', q: ['linen table runner', 'linen napkins', 'outdoor string lights', 'mason jar vase', 'place cards'], extra: [{ n: 'Bunting', d: 'Linen or burlap flags, hung over the table', fix: 1 }, { n: 'Jug', d: 'Glass, for the lemonade', fix: 1 }, { n: 'Wooden board', d: 'For the cheese and fruit', fix: 1 }] },
    snacks: { cloth: 'A white linen runner on a rustic table', plate: 'Stack of white plates, with a sprig of rosemary', gl: 'Clear glass tumblers on a wooden tray', nap: 'Linen napkins', can: 'Candles in glass lanterns', mid: 'Big vases of wildflowers on both sides', card: 'Small labels for the dishes', cardN: 8, q: ['linen table runner', 'linen napkins', 'glass candle lantern', 'glass vase', 'food labels'], extra: [{ n: 'Drinks dispenser', d: 'Glass, with a tap and a stand', fix: 1 }, { n: 'Wooden boards', d: 'For the cheese, fruit and bread', fix: 3 }, { n: 'Small bowls', d: 'White, for olives and dips', fix: 4 }, { n: 'Tall glass vases', d: 'For the wildflowers', fix: 2 }] }
  },
  6: {
    meal: { cloth: 'White lace tablecloth', plate: 'White plates with a silver rim', gl: 'Crystal wine glasses and water glasses', nap: 'Ivory linen napkins, each with a sprig of greenery', can: 'White taper candles in silver holders', mid: 'A silver candelabra with pearls and white roses', card: 'Place cards', q: ['white lace tablecloth', 'ivory linen napkins', 'white taper candles', 'silver candelabra', 'place cards'], extra: [{ n: 'Silver bowl or compote dish', d: 'For the centre of the table', fix: 1 }, { n: 'Pearl strands', d: 'Draped around the candlesticks', fix: 2 }, { n: 'White roses', d: 'Short stems, loose on the table', per: 0.5 }] },
    snacks: { cloth: 'White satin and lace cloths, layered', plate: 'Small plates with a silver rim', gl: 'Crystal coupe glasses', nap: 'Ivory napkins', can: 'Silver candelabras with white tapers', mid: 'Tiered silver stands, pearls and roses', card: 'Small labels for the dishes', cardN: 8, q: ['white satin tablecloth', 'ivory napkins', 'white taper candles', 'silver tiered stand', 'food labels'], extra: [{ n: 'Tiered stands', d: 'Silver, for the small bites and sweets', fix: 3 }, { n: 'Silver platters', d: 'For oysters and canapes', fix: 3 }, { n: 'Pearl strands', d: 'Draped over the table', fix: 3 }, { n: 'Cake stand', d: 'For the centrepiece cake', fix: 1 }] }
  }
};
function tableFor(P) {
  const v = TBLV[P.world || 0]; const sn = P.food === 0; const w = (v && (sn ? v.snacks : v.meal)) || TBL[P.world] || TBL[0]; const g = P.guests;
  const size = g <= 8 ? '140 x 180 cm' : g <= 14 ? '140 x 260 cm' : '140 x 260 cm each';
  const lk = (q) => 'https://www.shein.com/pdsearch/' + encodeURIComponent(q) + '/';
  const rows = [
    { n: 'Tablecloth', d: w.cloth + ', ' + size, q: g > 14 ? '2' : '1', href: lk(w.q[0]) },
    { n: 'Plates', d: (P.food === 0 && !w.cardN) ? 'Small plates for snacks' : w.plate, q: String(g), href: '' },
    { n: 'Glasses', d: w.gl, q: String(g), href: '' },
    { n: 'Napkins', d: w.nap, q: String(g * 2), href: lk(w.q[1]) },
    { n: 'Candles', d: w.can, q: String(Math.max(6, Math.ceil(g / 2))), href: lk(w.q[2]) },
    { n: 'Centerpiece', d: w.mid, q: '1', href: lk(w.q[3]) },
  ];
  (w.extra || []).forEach((x) => rows.push({ n: x.n, d: x.d, q: String(x.fix || Math.ceil(g * (x.per || 1))), href: '' }));
  if (w.cardN) rows.push({ n: 'Dish labels', d: w.card, q: String(w.cardN), href: lk(w.q[4]) });
  else if (g <= 16) rows.push({ n: 'Place cards', d: w.card, q: String(g), href: lk(w.q[4]) });
  return rows.map((r) => Object.assign({ lbl: 'Find' }, r)).concat(kitRows(P));
}
function icsFor(P, td) {
  const pad = (n) => String(n).padStart(2, '0');
  const base = new Date((P.date || nextSat()) + 'T00:00:00');
  const at = (off, min) => { const d = new Date(base); d.setDate(d.getDate() + off); d.setHours(0, min, 0, 0); return d; };
  const st = (d) => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  const esc = (x) => String(x).replace(/\\\\/g, '\\\\\\\\').replace(/;/g, '\\\\;').replace(/,/g, '\\\\,').replace(/\\n/g, '\\\\n');
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Just Throw a Party//EN', 'CALSCALE:GREGORIAN'];
  let n = 0;
  const ev = (sum, desc, start, mins, alarm, loc) => {
    out.push('BEGIN:VEVENT', 'UID:jtap-' + (P.pid || 'x') + '-' + (n++) + '@justthrowaparty', 'DTSTAMP:' + st(new Date()), 'DTSTART:' + st(start), 'DTEND:' + st(new Date(start.getTime() + mins * 60000)), 'SUMMARY:' + esc(sum));
    if (desc) out.push('DESCRIPTION:' + esc(desc));
    if (loc) out.push('LOCATION:' + esc(loc));
    if (alarm) out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(sum), 'TRIGGER:' + alarm, 'END:VALARM');
    out.push('END:VEVENT');
  };
  const name = WORLDS[P.world] || WORLDS[0];
  ev(name, '', at(0, P.start), 240, '-P1D', (P.place || '').trim());
  td.forEach((gr) => {
    if (gr.when === 'A week before') ev(name + ': a week to go', gr.items.map((x) => x.split('|')[0]).join('\\n'), at(-7, 18 * 60), 30, '-PT0M');
    else if (gr.when === 'The day before') ev(name + ': the day before', gr.items.map((x) => x.split('|')[0]).join('\\n'), at(-1, 17 * 60), 60, '-PT0M');
    else if (gr.when === 'Party day') gr.items.forEach((x) => {
      const m = x.match(/^(\\d+):(\\d\\d) (am|pm)\\. (.*)$/); if (!m) return;
      const mins = ((+m[1] % 12) + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2];
      ev(name + ': ' + m[4], '', at(0, mins), 20, '-PT10M');
    });
  });
  out.push('END:VCALENDAR');
  return out.join('\\r\\n');
}
function downloadText(fn, type, text) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); } catch (e) {}
}
function copyText(t) { try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t); } catch (e) {} const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
const waOpenText = (text) => { try { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); } catch (e) {} };
`;

const tableArt = (() => {
  const cx = [90, 220, 350];
  const stroke = 'stroke="#2A1F1A" stroke-width="2" fill="none" stroke-linecap="round"';
  const sets = cx.map((x) => `<g><rect x="${x - 70}" y="30" width="26" height="62" rx="5" fill="{{ wAcc }}" fill-opacity=".35" stroke="#2A1F1A" stroke-width="2"/><circle cx="${x}" cy="62" r="33" fill="#FBF3E4" stroke="#2A1F1A" stroke-width="2"/><circle cx="${x}" cy="62" r="22" fill="none" stroke="#2A1F1A" stroke-opacity=".3" stroke-width="1.5"/><path d="M${x - 50} 38v52M${x - 56} 38v14M${x - 44} 38v14M${x - 56} 52q6 6 12 0" ${stroke}/><path d="M${x + 50} 38v52q8-16 0-36" ${stroke}/><circle cx="${x + 38}" cy="24" r="10" fill="{{ wAcc }}" fill-opacity=".45" stroke="#2A1F1A" stroke-width="2"/></g>`).join('');
  const cand = [155, 285].map((x) => `<g><rect x="${x - 4}" y="48" width="8" height="34" fill="#FBF3E4" stroke="#2A1F1A" stroke-width="2"/><ellipse cx="${x}" cy="40" rx="4" ry="7" fill="#F3D057" stroke="#2A1F1A" stroke-width="1.5"/></g>`).join('');
  return `<sc-if value="{{ tableImg }}" hint-placeholder-val="{{ false }}"><img src="{{ tableImg }}" alt="" style="display:block;width:100%;aspect-ratio:3/2;object-fit:cover;border:2px solid #2A1F1A;border-radius:12px;margin-bottom:12px"></sc-if><sc-if value="{{ noTableImg }}" hint-placeholder-val="{{ true }}"><svg viewBox="0 0 440 118" width="100%" style="display:block;border:2px solid #2A1F1A;border-radius:12px;margin-bottom:12px;{{ wBgCss }}" aria-hidden="true">${sets}${cand}</svg></sc-if>`;
})();

export function tweak2(name, t, s) {
  const warn = (m) => console.warn(name + ': missing ' + String(m).slice(0, 70));
  const T = (a, b) => { if (typeof a === 'string' ? !t.includes(a) : !a.test(t)) { warn(a); return; } t = t.replace(a, typeof b === 'function' ? b : () => b); };
  const S = (a, b) => { if (typeof a === 'string' ? !s.includes(a) : !a.test(s)) { warn('script ' + a); return; } s = s.replace(a, typeof b === 'function' ? b : () => b); };
  const has = (a) => s.includes(a);

  // ---- dish data: a few more snacks, and a snack menu for each budget ----
  if (has("[23, 3, 'Elderflower sparkler'")) {
    S(/(  \[23, 3, 'Elderflower sparkler'[^\n]*\n)/, (m) => m + "  [24, 0, 'Prosciutto and melon skewers', 'meat', 'gf', 15, 0, 1, 7, '', [['psc', 30], ['mel', 0.15]], 0],\n  [25, 0, 'Rosemary focaccia', 'pareve', 'vg', 20, 90, 1, 3, 'gluten', [['flo', 45], ['oil', 12], ['ros', 0.05], ['sal', 0.001]], 0],\n  [26, 0, 'Ricotta and honey crostini', 'dairy', 'v', 15, 0, 0, 5, 'gluten, dairy', [['bag', 0.12], ['ric', 40], ['hon', 8]], 0],\n  [27, 0, 'Stuffed cherry tomatoes', 'dairy', 'v gf', 25, 0, 1, 5, 'dairy', [['cher', 70], ['ric', 20], ['bas', 0.05]], 0],\n");
    S(/(eld: \['Elderflower cordial'[^\n]*\n)/, (m) => m + "  psc: ['Prosciutto', 3, 'pk', 100, 'g', 'pack'], mel: ['Melon', 0, 'n'], ric: ['Ricotta', 2, 'pk', 250, 'g', 'tub'], hon: ['Honey', 4, 'pk', 350, 'g', 'jar'],\n");
    S(/(  23: \['Mix the cordial[^\n]*\n)/, (m) => m + "  24: ['Wrap a slice of prosciutto around each melon cube.', 'Thread on skewers.', 'Keep chilled until serving.'],\n  25: ['Mix the dough and let it rise for an hour.', 'Press into a tray, dimple, and add oil and rosemary.', 'Bake until golden and cut into squares.'],\n  26: ['Toast slices of baguette.', 'Spread with ricotta.', 'Drizzle with honey just before serving.'],\n  27: ['Cut the tops off the tomatoes and scoop out the middle.', 'Fill with ricotta and torn basil.', 'Keep chilled until serving.'],\n");
  }
  if (has('const MENUS = [')) {
    S('const MENUS = [', 'const SNACKMENUS = [[1, 2, 25, 14, 23], [1, 4, 16, 24, 26, 13, 14, 22], [4, 16, 24, 26, 27, 1, 13, 15, 22]];\nconst MENUS = [');
    if (has('slots: MENUS[i].slice()')) S('slots: MENUS[i].slice()', 'slots: (this.state.P.food === 0 ? SNACKMENUS : MENUS)[i].slice()');
    if (has("click: () => this.upd({ [key]: i })")) S("click: () => this.upd({ [key]: i })", "click: () => this.upd(key === 'food' ? { food: i, slots: (i === 0 ? SNACKMENUS : MENUS)[this.state.P.bud].slice(), ready: {} } : { [key]: i })");
  }
  // snack parties: Snacks and Drinks, no mains or desserts
  if (has('const SECS = [')) {
    if (has('miss.push(SECS[c].toLowerCase())')) S('miss.push(SECS[c].toLowerCase())', 'miss.push(secsFor(P)[c].toLowerCase())');
    if (has('[0, 1, 2].forEach((c) => {')) S('[0, 1, 2].forEach((c) => {', '(P.food === 0 ? [0] : [0, 1, 2]).forEach((c) => {');
  }

  // ---- back to the plan after a change ----
  const NEXT = { HomeStart: '#/HomeFood', HomeFood: '#/HomeStep3', HomeStep3: '#/HomeStep4', HomeStep4: '#/HomeLoading' };
  const base = name.replace(/M$/, '');
  if (NEXT[base]) {
    const re = /<a href="#\/(?:HomeFood|HomeStep3|HomeStep4|HomeLoading)M?"( style="[^"]*")>(Next|Show me my party)</;
    const mm = t.match(re);
    if (mm) {
      T(re, (m, st) => '<a href="{{ nextHref }}"' + st + '>{{ nextLbl }}<');
      S(/\n  renderVals\(\) \{/, "\n  renderVals() { return Object.assign(this._rvB(), { nextHref: editBack() ? '#/HomeStep6' : '" + NEXT[base] + "', nextLbl: editBack() ? 'Back to my plan' : '" + mm[2] + "' }); }\n  _rvB() {");
    } else warn('Next anchor');
  }

  // ---- menu step ----
  if (base === 'HomeStep4') {
    S(/menuTitle: \[[^\]]*\]\[P\.world \|\| 0\]/, 'menuTitle: ' + JSON.stringify(TITLES) + '[P.world || 0]');
    T('.mw .mm{display:none}.mw:hover .mm{display:flex}', '.mw{padding:8px 10px;margin:-8px -10px}.mw .mm{display:none}.mw:hover .mm{display:flex}');
    T('position:absolute;right:0;top:24px;z-index:20', 'position:absolute;right:6px;top:100%;margin-top:-4px;z-index:20');
    s = s.split("mmCss: mo ? 'display:flex' : ''").join("mmCss: mo && window.matchMedia('(hover:none)').matches ? 'display:flex' : ''");
    S('it.ing = k === 1 ? lines : lines.map((x) => scaleLine(x, k));', 'it.ing = lines.map((x) => scaleIng(x, k));');
    S("catChips: ['Starter', 'Main', 'Dessert', 'Drink'].map((t, i) => ({ t, click:", "catChips: (P.food === 0 ? [['Snack', 0], ['Drink', 3]] : [['Starter', 0], ['Main', 1], ['Dessert', 2], ['Drink', 3]]).map(([t, i]) => ({ t, click:");
    S('guessCat(draft.trim())) ?', '(P.food === 0 ? ((g) => (g === 3 ? 3 : 0))(guessCat(draft.trim())) : guessCat(draft.trim()))) ?');
    S('if (this.state.catSel != null) it.cat = this.state.catSel;', 'if (this.state.catSel != null) it.cat = this.state.catSel; else if (P.food === 0 && it.cat !== 3) it.cat = 0;');
    
    s = s.split("moreLabel: mo ? '✕' : '⋯'").join("moreLabel: mo && window.matchMedia('(hover:none)').matches ? '✕' : '⋯'");
    S("this.state = { saveOpen: false,", "this._oc = (e) => { if (!/HomeStep4/.test(location.hash)) return; if (!(e.target && e.target.closest && e.target.closest('.mw')) && this.state.moreFor) this.setState({ moreFor: null }); };\n    document.addEventListener('click', this._oc);\n    this.state = { saveOpen: false,");
    S('const groups = SECS.map((name, ci) => {', 'const groups = secsFor(P).map((name, ci) => {');
  }

  // ---- plan page ----
  if (base === 'HomeStep6') {
    T(/(the playlist<\/div>)[\s\S]*?(<div style="font-size:15px;opacity:\.75;margin-top:8px">About 2 hours, mellow to lively\.<\/div>)/, (m, a, b) => a + '<sc-for list="{{ tracks }}" as="x" hint-placeholder-count="6"><div style="display:flex;align-items:baseline;gap:12px;padding:6px 0;border-bottom:2px dotted rgba(42,31,26,.3)"><span style="font-family:\'Reenie Beanie\',cursive;font-size:26px;color:{{ wAcc }};width:22px">{{ x.k }}</span><span style="flex:1;font-size:17px;font-weight:500">{{ x.n }}</span><span style="font-size:14px;opacity:.7;text-align:right">{{ x.a }}</span></div></sc-for>' + b);
    if (name === 'HomeStep6') { T('left:216px;top:84px;width:1012px;height:410px', 'left:216px;top:84px;width:1012px;height:436px'); S('const PH = 3800;', 'const PH = 3900;'); }
    S('pageH: ALL ? PH : PAGEH[tab], pageInner: (ALL ? PH : PAGEH[tab]) - 96,', 'pageH: (ALL ? PH : PAGEH[tab]) + kitExtraH(P), pageInner: (ALL ? PH : PAGEH[tab]) + kitExtraH(P) - 96,');
    // two lines: the party in big type, the hint small
    T(/<div style="([^"]*)">\{\{ party \}\} for \{\{ guests \}\} guests, \{\{ dateLong \}\}, \{\{ timeTxt \}\}\. (<a [^>]*>Change the number of guests<\/a>) and everything updates\.<\/div>/, (m, st, a) => '<div style="font-family:\'Gloock\',serif;font-size:' + (name.endsWith('M') ? 22 : 30) + 'px;line-height:1.15;margin-bottom:8px">{{ party }} for {{ guests }} guests, {{ dateLong }}, {{ timeTxt }}</div><div style="font-size:15.5px;line-height:1.4;opacity:.85;margin-bottom:20px">' + a + ' and everything updates.</div>');
    // just the rough cost
    T(/<div><span style="[^"]*">\{\{ perGuest \}\}<\/span><span[^>]*>a guest &middot; \{\{ total \}\} for \{\{ guests \}\}<\/span><\/div><div[^>]*>\{\{ budgetNote \}\}<\/div><div[^>]*>Food, drinks, water and ice\. Table and decor are extra\.<\/div>/, '<div style="font-family:\'Gloock\',serif;font-size:34px;line-height:1">~{{ total }}</div><div style="font-size:14.5px;opacity:.85;margin-top:5px">estimated cost of food and drinks for {{ guests }} guests &middot; {{ perGuest }} each</div>');
    T('Built for the 2 weeks you have. Slow dishes come first, and everything is done before guests arrive at 8:00 pm.', 'Slow dishes come first. Everything is ready before your guests arrive at {{ timeTxt }}.');
    // everything finished before the guests arrive
    S("if (finOnes.length) after.push([A + 45, 'Cook and serve the mains: ' + names(finOnes)]);", "if (finOnes.length) day.push([A - 40, 'Cook the mains: ' + names(finOnes)]);");
    S("if (finD.length) after.push([A + 105, 'Serve the desserts: ' + names(finD)]);", "if (finD.length) day.push([A - 25, 'Finish the desserts: ' + names(finD)]);\n  day.sort((a, b) => a[0] - b[0]);");
    S("'Order the table set and candles on Shein'", "'Order the tablecloth, napkins and candles'");
    S("{ when: 'Today', items: ['Send the invitation to your guests',", "{ when: 'Today', items: ['Send the invitation to your guests|invite',");
    S("{ when: 'The day before', items: before }", "{ when: 'The day before', items: before.concat(['Remind your guests on WhatsApp|remind']) }");
    S("  return out;\n}\nfunction dietNotes", "  out.push({ when: 'The day after', items: ['Ask your guests for their photos|photos'] });\n  return out;\n}\nfunction dietNotes");
    S("gr.items.map((t, ti) => { const id = gi + '-' + ti; return { t, tick:", "gr.items.map((t0, ti) => { const id = gi + '-' + ti; const sp = String(t0).split('|'); const t = sp[0]; const act = sp[1] || ''; return { t, hasAct: !!act, showInv: act === 'invite' && !!this.state.invBox, actLbl: ACTLBL[act] || '', doAct: () => doAction(act), tick:");
    T('<span style="{{ t.nameCss }}">{{ t.t }}</span>', '<span style="{{ t.nameCss }}">{{ t.t }}</span><sc-if value="{{ t.hasAct }}" hint-placeholder-val="{{ false }}"><span style="position:relative;display:inline-block"><a onClick="{{ t.doAct }}" role="button" style="margin-left:6px;font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer;white-space:nowrap">{{ t.actLbl }}</a><sc-if value="{{ t.showInv }}" hint-placeholder-val="{{ false }}"><div class="invpop" style="position:absolute;left:0;top:100%;margin-top:8px;width:290px;z-index:40;background:#FBF3E4;border:2px solid #2A1F1A;border-radius:14px;box-shadow:4px 4px 0 #2A1F1A;padding:14px 16px;font-size:14px;line-height:1.4;font-weight:400;white-space:normal"><div style="font-family:Georgia,serif;font-size:22px;color:#B5212B;margin-bottom:4px">invitation</div><div>{{ waMsg }}</div><sc-if value="{{ waImg }}" hint-placeholder-val="{{ false }}"><div style="display:flex;gap:12px;align-items:flex-end;margin-top:10px"><img src="{{ waImg }}" alt="invitation" style="width:96px;border:2px solid #2A1F1A;border-radius:4px;cursor:grab"><div style="display:flex;flex-direction:column;gap:6px"><a href="https://web.whatsapp.com/" target="_blank" rel="noopener" style="font-weight:600;color:#2A1F1A;text-decoration:underline;text-underline-offset:3px">Open WhatsApp Web</a><a onClick="{{ waSave }}" role="button" style="cursor:pointer;font-weight:600;text-decoration:underline;text-underline-offset:3px">Save the image</a></div></div></sc-if></div></sc-if></span></sc-if>');
    T(/<b>\{\{ party \}\}<\/b><br>Hosted by Noa<br>/, '<b>{{ invTitle }}</b><br>{{ invHost }}<br>');
    T('{{ party }} for {{ guests }} guests', '{{ invTitle }} for {{ guests }} guests');
    if (name === 'HomeStep6M') {
      // on a phone the invitation card is only drawn on one tab: keep an off-screen copy so it can always be shared
      const i0 = t.indexOf('<div id="invCard"');
      if (i0 >= 0) { let d = 0, e = -1; for (let k = i0; k < t.length; k++) { if (t.startsWith('<div', k)) d++; else if (t.startsWith('</div>', k)) { d--; if (d === 0) { e = k + 6; break; } } }
        if (e > 0) { const card = t.slice(i0, e); t = t.slice(0, i0) + card.replace('id="invCard"', 'id="invCardView"') + t.slice(e); t += '<div aria-hidden="true" style="position:fixed;left:-3000px;top:0;pointer-events:none">' + card + '</div>'; } }
    }
    T('<div style="position:relative;width:440px;height:620px;', '<div id="menuCard" style="position:relative;width:440px;height:620px;');
    T(/<a href="#" style="[^"]*">Download PDF<\/a><a href="#" (style="[^"]*")>Download image<\/a>/, (m, st) => '<a onClick="{{ dlMenu }}" role="button" ' + st.replace('"', '"cursor:pointer;') + '>Download image</a>');
    // calendar that works
    T(/<a href="#" (style="[^"]*")>Add to my calendar<\/a><span style="[^"]*">[^<]*<\/span>/, (m, st) => '<div onClick="{{ addGcal }}" role="button" ' + st.replace('"', '"cursor:pointer;') + '>Add to Google Calendar</div><span style="font-size:14px;opacity:.75">Opens the party in your calendar, one tap to save. <a onClick="{{ addCal }}" role="button" style="cursor:pointer;text-decoration:underline;text-underline-offset:3px">Calendar file with all the prep steps</a></span>');
    T(/<div style="margin-top:16px;padding-top:12px;border-top:2px dotted rgba\(42,31,26,\.3\)"><sc-for list="\{\{ reminders \}\}"[\s\S]*?<\/sc-for><\/div>/, '');
    // menu card for snacks too
    S('showMenu: P.food === 1, noMenu: P.food === 0,', "showMenu: true, noMenu: false, menuKinds: (menu.map((x) => x.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.').replace(/^./, (c) => c.toUpperCase()),");
    T('Starters, mains, desserts and drinks.', '{{ menuKinds }}');
    // the card itself: the world's own menu artwork with the chosen dishes on it
    T(/<div style="position:absolute;left:0;top:0;width:440px;height:620px;transform:scale\(0\.54\);transform-origin:0 0"><div [^>]*1d3bddb1f277[^>]*>[\s\S]*?<\/sc-for><\/sc-for><\/div><\/div><\/div>/, '<div style="position:absolute;left:0;top:0;width:242px;height:340px;box-sizing:border-box;border:2px solid #2A1F1A;border-radius:4px;box-shadow:3px 3px 0 #2A1F1A;overflow:hidden"><div style="width:794px;height:1123px;transform:scale(0.3);transform-origin:0 0"><div id="menuCard" style="{{ mc.box }}"><div style="{{ mc.nameCss }}">{{ mc.name }}</div><div style="{{ mc.tagCss }}">{{ mc.tag }}</div><div style="{{ mc.area }}"><sc-for list="{{ menu }}" as="g" hint-placeholder-count="4"><div style="{{ mc.grp }}"><div style="{{ mc.head }}">{{ g.name }}</div><sc-for list="{{ g.items }}" as="m" hint-placeholder-count="2"><div style="{{ mc.item }}">{{ m }}</div></sc-for></div></sc-for></div></div></div></div>');
    S('hasGuestInfo: !!guestInfo, guestInfo, menu,', 'hasGuestInfo: !!guestInfo, guestInfo, menu, mc: menuCard(P, menu),');
    S('const menu = SECS.map(', 'const menu = secsFor(P).map(');
    // the table: a real list, no dead Shein links
    T(/<div style="position:relative;height:150px;[\s\S]*?<\/b> Red gingham cloth[^<]*<\/div>/, tableArt + '<sc-for list="{{ tableList }}" as="c" hint-placeholder-count="6"><div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:2px dotted rgba(42,31,26,.22)"><div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:600">{{ c.n }}</div><div style="font-size:14px;opacity:.78;line-height:1.35;unicode-bidi:plaintext;text-align:start">{{ c.d }}</div></div><span style="font-family:\'Reenie Beanie\',cursive;font-size:23px;white-space:nowrap">{{ c.q }}</span><sc-if value="{{ c.href }}" hint-placeholder-val="{{ false }}"><a href="{{ c.href }}" target="_blank" rel="noopener" style="font-size:13.5px;font-weight:600;color:#2A1F1A;text-decoration:underline;text-underline-offset:3px;white-space:nowrap;min-width:34px;text-align:right">{{ c.lbl }}</a></sc-if></div></sc-for><sc-if value="{{ sheinBoard }}" hint-placeholder-val="{{ false }}"><a href="{{ sheinBoard }}" target="_blank" rel="noopener" style="display:inline-block;margin-top:12px;font-weight:600;font-size:16px;color:#2A1F1A;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px">Open the Shein board</a></sc-if><div style="font-size:13px;opacity:.7;margin-top:8px">Find opens a Shein search for that item.</div>');
    T(/<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:16px;margin-bottom:4px">Table and decor, from Shein<\/div>[\s\S]*?here is a link for each product\.<\/a><\/div><\/div>/, '');
    T(/<a href="#" (style="[^"]*")>Open in Spotify<\/a>/, (m, st) => '<a href="{{ spotifyHref }}" target="_blank" rel="noopener" ' + st + '>Open in Spotify</a>');
    // whatsapp that really opens whatsapp
    T(/<sc-for list="\{\{ waItems \}\}"[\s\S]*?Open WhatsApp<\/div>/, '<div onClick="{{ waGuests }}" role="button" style="padding:8px 0 10px;cursor:pointer;border-top:2px dotted rgba(42,31,26,.3)"><div style="display:inline-block;font-weight:600;font-size:16px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px">Invite my guests</div><div style="font-size:13.5px;opacity:.8;margin-top:2px">The invitation, as an image.</div></div><div onClick="{{ waMe }}" role="button" style="padding:8px 0 2px;cursor:pointer;border-top:2px dotted rgba(42,31,26,.3)"><div style="display:inline-block;font-weight:600;font-size:16px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px">Copy my lists</div><div style="font-size:13.5px;opacity:.8;margin-top:2px">Shopping list and to-do as plain text. Paste them into Notes, Keep or anywhere. On a phone you can pick Notes from the share sheet.</div></div><sc-if value="{{ waMsg }}" hint-placeholder-val="{{ false }}"><div style="font-size:13.5px;line-height:1.4;margin-top:8px;padding-top:8px;border-top:2px dotted rgba(42,31,26,.3)">{{ waMsg }}</div></sc-if><sc-if value="{{ waImg }}" hint-placeholder-val="{{ false }}"><div style="display:flex;gap:12px;align-items:flex-end;margin-top:8px"><img src="{{ waImg }}" alt="invitation" style="width:96px;border:2px solid #2A1F1A;border-radius:4px;cursor:grab"><div style="display:flex;flex-direction:column;gap:6px"><a href="https://web.whatsapp.com/" target="_blank" rel="noopener" style="font-weight:600;font-size:14.5px;color:#2A1F1A;text-decoration:underline;text-underline-offset:3px">Open WhatsApp Web</a><a onClick="{{ waSave }}" role="button" style="cursor:pointer;font-weight:600;font-size:14.5px;text-decoration:underline;text-underline-offset:3px">Save the image</a></div></div></sc-if>');
    T('what to send?', 'who is it for?');
    // own dishes: amounts are multiplied and written in one language
    S("out.push({ id: 'e' + e.id + i, n: l, q: '', a: 8, d: [e.t], basic: false })", "{ const r = ingRow(l); out.push({ id: 'e' + e.id + i, n: r.n, q: r.q, a: 8, d: [e.t], basic: false }); }");
    S("this.upd({ extras: P.extras.map((e) => (e.id === tgt.id ? Object.assign({}, e, { ing: lines }) : e)) });", "const kk = P.guests / (tgt.from || tgt.n || P.guests); this.upd({ extras: P.extras.map((e) => (e.id === tgt.id ? Object.assign({}, e, { ing: lines.map((x) => scaleIng(x, kk)) }) : e)) });");
    S("const ownLabel = needExtra ? needExtra.t + ', serves ' + needExtra.n + '. Paste what goes in, one per line.' : '';", "const ownLabel = needExtra ? needExtra.t + '. Write what goes in, one per line, like 200 g dark chocolate' + (needExtra.from && needExtra.from !== needExtra.n ? ' (for ' + needExtra.from + '). We multiply it for ' + needExtra.n + ' guests.' : '.') : '';");
    S("const lst = [['Wine glasses', g], ['Serving platters'", "const lst = [['Serving platters'");
    S('const total = costOf(P);', "const total = costOf(P);\n    const tImg = (() => { const TI = window.__jtapC && window.__jtapC.tableImgs && window.__jtapC.tableImgs[P.world || 0]; const own = TI && (P.food === 0 ? (TI[1] || TI[0]) : (TI[0] || TI[1])); if (own && own !== 'n/a') return own; const k = WKEYS[P.world || 0]; const f = [k + (P.food === 0 ? '-snacks' : '-meal') + '.jpg', k + '.jpg'].find((x) => TBLIMG.includes(x)); return f ? '/table/' + f : ''; })();\n    const shareInvite = async () => { this.setState({ waMsg: 'Preparing the invitation...', waImg: '' }); const r = await window.__jtapImg.share('invCard', 'invitation.png'); if (r.r === 'desktop' && r.mobile) this.setState({ invBox: true, waOpen: true, waImg: r.url, waMsg: 'Your phone would not open the share sheet. Press and hold the image, choose Save to Photos, then attach it in WhatsApp.' }); else if (r.r === 'desktop') this.setState({ waImg: r.url, waMsg: r.copied ? 'The invitation image is copied. Open WhatsApp and paste it into the chat (' + (/Mac/i.test(navigator.userAgent) ? 'Cmd' : 'Ctrl') + '+V), or drag the image from here.' : 'Open WhatsApp and drag the image from here into the chat, or save it and attach it.' }); else this.setState({ waImg: '', waMsg: r.r === 'failed' ? 'Could not make the image. Try again in a moment.' : '' }); };\n    const listText = '*Shopping list*\\n' + all.filter((i) => !i.basic).map((i) => '- ' + i.n + (i.q ? ', ' + i.q : '')).join('\\n');\n    const saveLists = async () => { const text = (listText + '\\n\\n*To do*\\n' + tdAll.map((gr) => gr.when + '\\n' + gr.items.map((x) => '- ' + x.split('|')[0]).join('\\n')).join('\\n')).replace(/\\*/g, ''); try { if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) { await navigator.share({ title: 'My party lists', text }); this.setState({ waMsg: '', waImg: '' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } copyText(text); this.setState({ waImg: '', waMsg: 'Copied. Paste it into your notes app.' }); };\n    const doAction = (a) => { if (a === 'invite') { if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) setTimeout(() => this.setState({ invBox: true }), 50); shareInvite(); } else if (a === 'remind') waOpenText('Hi! A reminder: ' + (WORLDS[P.world] || WORLDS[0]) + ' is tomorrow, ' + dateVals(P).dateLong + ', ' + fmtClock(P.start) + ', ' + dateVals(P).placeTxt + '. Can not wait to see you!'); else if (a === 'photos') waOpenText('Thank you for coming, it was so good to have you! Send me the photos you took so we have them all in one place.'); };\n    const lgI = P.invLang === 'he' ? 'he' : 'en'; const ivI = (P.inv && P.inv[lgI]) || {}; const hostI = (window.__jtapGlobals && window.__jtapGlobals().uName) || '';\n    const invF = { invIntro: ivI[0] != null ? ivI[0] : (lgI === 'he' ? 'מוזמנים ל' : 'Join us for'), invTitle: ivI[1] != null ? ivI[1] : (lgI === 'he' ? HE_WORLD_NAMES[P.world || 0] : (WORLDS[P.world] || WORLDS[0])), invHost: ivI[2] != null ? ivI[2] : (lgI === 'he' ? 'מארח/ת:\\n' + (hostI || 'השם שלך') : 'Hosted by\\n' + (hostI || 'your name')), hostName: hostI || 'your name' };\n    const dv = dateVals(P); const hostName = (window.__jtapGlobals && window.__jtapGlobals().uName) || ''; const tdAll = todoOf(P);\n    const guestsMsg = '*' + (WORLDS[P.world] || WORLDS[0]) + '*\\n' + (hostName ? 'Hosted by ' + hostName + '\\n' : '') + dv.dateLong + ', ' + fmtClock(P.start) + '\\n' + dv.placeTxt + (guestInfo ? '\\n' + guestInfo : '') + '\\n\\n*Menu*\\n' + menu.map((x) => x.name + ': ' + x.items.join(', ')).join('\\n');\n    const meMsg = '*Shopping list*\\n' + all.filter((i) => !i.basic).map((i) => '- ' + i.n + (i.q ? ', ' + i.q : '')).join('\\n') + '\\n\\n*To do*\\n' + tdAll.map((gr) => gr.when + '\\n' + gr.items.map((x) => '- ' + x.split('|')[0]).join('\\n')).join('\\n');");
    S('      resetAll: () => resetP(),', "      resetAll: () => resetP(), tracks: (PLS[P.world || 0] || PLS[0]).map((x, i) => ({ k: i + 1, n: x[0], a: x[1] })), tableList: tableFor(P), invIntro: invF.invIntro, invTitle: invF.invTitle, invHost: invF.invHost, hostName: invF.hostName, spotifyHref: ((window.__jtapC && window.__jtapC.spotify[P.world]) || LINKS.spotify[P.world]) || 'https://open.spotify.com/search/' + encodeURIComponent(SPOT[P.world] || SPOT[0]), sheinBoard: ((window.__jtapC && window.__jtapC.shein[P.world]) || LINKS.shein[P.world]) || '', addGcal: () => { try { window.open(gcalFor(P, tdAll), '_blank', 'noopener'); } catch (e) {} }, waMsg: this.state.waMsg || '', dlMenu: () => window.__jtapImg.download('menuCard', 'menu.png'), addCal: () => downloadText('party.ics', 'text/calendar', icsFor(P, tdAll)), waGuests: shareInvite, waMe: saveLists, waImg: this.state.waImg || '', waSave: () => { const a = document.createElement('a'); a.href = this.state.waImg; a.download = 'invitation.png'; document.body.appendChild(a); a.click(); a.remove(); }, tableImg: tImg, noTableImg: !tImg, tabLbl: ALL ? 'jump to' : 'show',");
    S('class Component extends DCLogic {', tableScriptMarker());
    // tabs: a clear "jump to" bar
    T(/<div style="display:flex;gap:10px;margin:2px 0 0"><sc-for list="\{\{ tabs \}\}" as="t" hint-placeholder-count="3"><div onClick="\{\{ t\.click \}\}" role="button" style="([^"]*)">\{\{ t\.name \}\}<\/div><\/sc-for><\/div>/, (m, st) => '<style>.tabx:hover{background:#F3D057!important;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}</style><div style="display:flex;align-items:center;gap:8px;margin:2px 0 0"><sc-for list="{{ tabs }}" as="t" hint-placeholder-count="3"><div class="tabx" onClick="{{ t.click }}" role="button" style="' + st.replace('padding:0 20px', 'gap:6px;padding:0 18px') + '">{{ t.name }}<span style="font-size:15px">{{ t.arrow }}</span></div></sc-for></div>');
    S("tabs: ['Plan', 'Party kit', 'Shopping'].map((name, i) => ({ name, click: () => {", "tabs: ['Plan', 'Party kit', 'Shopping'].map((name, i) => ({ name, arrow: ALL ? '\\u2193' : '', click: () => {");
    S("else this.setState({ tab: i }); }", "else { this.setState({ tab: i }); try { sessionStorage.setItem('jtap_tab6', String(i)); } catch (e) {} } }");
    S("this.state = { saveEmail: ''", "this._oc = (e) => { if (!/HomeStep6/.test(location.hash)) return; if (!(e.target && e.target.closest && e.target.closest('.wawrap')) && this.state.waOpen) this.setState({ waOpen: false, waMsg: '', waImg: '' }); if (!(e.target && e.target.closest && e.target.closest('.invpop')) && this.state.invBox) this.setState({ invBox: false, waMsg: '', waImg: '' }); };\n    document.addEventListener('click', this._oc);\n    this.state = { saveEmail: ''");
    S("rem: [false, false], tab: 0,", "rem: [false, false], tab: (() => { try { return +(sessionStorage.getItem('jtap_tab6') || 0); } catch (e) { return 0; } })(),");
    if (name === 'HomeStep6M') T('<div style="width:100%;position:relative"><div onClick="{{ waToggle }}"', '<div class="wawrap" style="width:100%;position:relative"><div onClick="{{ waToggle }}"'); else T('<div style="width:300px;flex:none;position:relative"><div onClick="{{ waToggle }}"', '<div class="wawrap" style="width:300px;flex:none;position:relative"><div onClick="{{ waToggle }}"');
    S("copyList: () => this.setState({ copied: true })", "copyList: () => { copyText(listText.replace(/^\\*[^\\n]*\\*\\n/, '')); this.setState({ copied: true }); }");
  }
  // the calendar, the reminder and the WhatsApp text use the name on the invitation
  if (/^HomeStep6M?$/.test(name)) s = s.split("encodeURIComponent(WORLDS[P.world] || WORLDS[0])").join('encodeURIComponent(partyName(P))').replace('const name = WORLDS[P.world] || WORLDS[0];', 'const name = partyName(P);').split("(WORLDS[P.world] || WORLDS[0]) + ' is tomorrow").join("partyName(P) + ' is tomorrow").replace("'*' + (WORLDS[P.world] || WORLDS[0]) + '*", "'*' + partyName(P) + '*");
  return { t, s };
}
const tableScriptMarker = () => tableScript + 'class Component extends DCLogic {';
export { tableScript, tableArt, TITLES, SPOTIFY };
