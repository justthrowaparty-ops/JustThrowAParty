// Second round of board edits (plan page, menu step, snack mode, back-to-plan flow). Called from build-pages.mjs.
const TITLES = ['Italian classics, made to be shared', 'Greek flavours, made to be shared', 'Party bites and drinks that keep the night going', 'Pastries, coffee and sweet things', 'Fresh seasonal food for a long garden table', 'Small plates that love a good glass', 'Pretty little bites and pink drinks'];
const SPOTIFY = ['italian dinner party', 'greek dinner party', 'disco party', 'cafe jazz brunch', 'garden party acoustic', 'wine tasting jazz', 'coquette pop'];

const tableScript = `
const SPOT = ${JSON.stringify(SPOTIFY)};
const TBL = [
  { cloth: 'Red gingham', plate: 'White dinner plates', gl: 'Stemmed wine glasses', nap: 'Linen napkins, white or red', can: 'Tall tapers in empty wine bottles', mid: 'A bowl of lemons down the middle', card: 'Handwritten place cards', q: ['red gingham tablecloth', 'linen napkins', 'taper candles', 'lemon bowl centerpiece', 'place cards'] },
  { cloth: 'White cloth with a blue runner', plate: 'White plates, plus small bowls for dips', gl: 'Short tumblers and wine glasses', nap: 'Blue cotton napkins', can: 'Pillar candles in glass jars', mid: 'Olive branches in a jug', card: 'Small cards, written in blue pen', q: ['white tablecloth blue table runner', 'blue cotton napkins', 'pillar candles glass jar', 'faux olive branch', 'place cards'] },
  { cloth: 'Silver or black cloth', plate: 'Black plates, side-plate size', gl: 'Coupe glasses', nap: 'Silver napkins', can: 'LED candles', mid: 'Mini disco balls in mixed sizes', card: 'Glitter name tags', q: ['silver sequin tablecloth', 'silver napkins', 'led candles', 'mini disco balls', 'glitter name tags'] },
  { cloth: 'Brown kraft paper roll', plate: 'Small dessert plates', gl: 'Latte glasses and cups', nap: 'Paper napkins with a cherry-red print', can: 'Number or letter candles for the cake', mid: 'A cake stand for the cake', card: 'Mini menu cards', q: ['kraft paper table roll', 'red paper napkins', 'birthday number candles', 'cake stand', 'mini menu cards'] },
  { cloth: 'Linen cloth in green or white', plate: 'Mixed plates, any pattern', gl: 'Jam jars or stemless glasses', nap: 'Cloth napkins in sage', can: 'Candles in jars', mid: 'Wildflowers in small jars', card: 'Leaf place cards', q: ['linen tablecloth sage green', 'sage green napkins', 'jar candles', 'mason jar vase', 'leaf place cards'] },
  { cloth: 'Dark cloth or bare wood', plate: 'Small plates for cheese and bites', gl: 'One wine glass each, plus water glasses', nap: 'Dark linen napkins', can: 'Low candles', mid: 'A cheese board in the middle', card: 'Tasting note cards', q: ['dark linen tablecloth', 'dark linen napkins', 'tea light candles', 'cheese board', 'tasting note cards'] },
  { cloth: 'Pink gingham cloth', plate: 'White plates with a scalloped edge', gl: 'Coupe or champagne glasses', nap: 'Pink napkins tied with a satin bow', can: 'Pink taper candles', mid: 'Pearl garland and bows down the middle', card: 'Bow place cards', q: ['pink gingham tablecloth', 'pink napkins', 'pink taper candles', 'pearl garland', 'bow place cards'] },
];
function tableFor(P) {
  const w = TBL[P.world] || TBL[0]; const g = P.guests;
  const size = g <= 8 ? '140 x 180 cm' : g <= 14 ? '140 x 260 cm' : '140 x 260 cm each';
  const lk = (q) => 'https://www.shein.com/pdsearch/' + encodeURIComponent(q) + '/';
  const rows = [
    { n: 'Tablecloth', d: w.cloth + ', ' + size, q: g > 14 ? '2' : '1', href: lk(w.q[0]) },
    { n: 'Plates', d: P.food === 0 ? 'Small plates for snacks' : w.plate, q: String(g), href: '' },
    { n: 'Glasses', d: w.gl, q: String(g), href: '' },
    { n: 'Napkins', d: w.nap, q: String(g * 2), href: lk(w.q[1]) },
    { n: 'Candles', d: w.can, q: String(Math.max(6, Math.ceil(g / 2))), href: lk(w.q[2]) },
    { n: 'Centerpiece', d: w.mid, q: '1', href: lk(w.q[3]) },
  ];
  if (g <= 16) rows.push({ n: 'Place cards', d: w.card, q: String(g), href: lk(w.q[4]) });
  return rows;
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
    if (gr.when === 'A week before') ev(name + ': a week to go', gr.items.join('\\n'), at(-7, 18 * 60), 30, '-PT0M');
    else if (gr.when === 'The day before') ev(name + ': the day before', gr.items.join('\\n'), at(-1, 17 * 60), 60, '-PT0M');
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
const waOpenText = (text) => { try { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); } catch (e) {} };
`;

const tableArt = (() => {
  const cx = [90, 220, 350];
  const stroke = 'stroke="#2A1F1A" stroke-width="2" fill="none" stroke-linecap="round"';
  const sets = cx.map((x) => `<g><rect x="${x - 70}" y="30" width="26" height="62" rx="5" fill="{{ wAcc }}" fill-opacity=".35" stroke="#2A1F1A" stroke-width="2"/><circle cx="${x}" cy="62" r="33" fill="#FBF3E4" stroke="#2A1F1A" stroke-width="2"/><circle cx="${x}" cy="62" r="22" fill="none" stroke="#2A1F1A" stroke-opacity=".3" stroke-width="1.5"/><path d="M${x - 50} 38v52M${x - 56} 38v14M${x - 44} 38v14M${x - 56} 52q6 6 12 0" ${stroke}/><path d="M${x + 50} 38v52q8-16 0-36" ${stroke}/><circle cx="${x + 38}" cy="24" r="10" fill="{{ wAcc }}" fill-opacity=".45" stroke="#2A1F1A" stroke-width="2"/></g>`).join('');
  const cand = [155, 285].map((x) => `<g><rect x="${x - 4}" y="48" width="8" height="34" fill="#FBF3E4" stroke="#2A1F1A" stroke-width="2"/><ellipse cx="${x}" cy="40" rx="4" ry="7" fill="#F3D057" stroke="#2A1F1A" stroke-width="1.5"/></g>`).join('');
  return `<svg viewBox="0 0 440 118" width="100%" style="display:block;border:2px solid #2A1F1A;border-radius:12px;margin-bottom:12px;{{ wBgCss }}" aria-hidden="true">${sets}${cand}</svg>`;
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
    T('.mw .mm{display:none}.mw:hover .mm{display:flex}', '.mw{padding:8px 10px;margin:-8px -10px}.mw .mm{display:flex;opacity:0;visibility:hidden;transition:opacity .15s .35s,visibility 0s .5s}.mw:hover .mm{opacity:1;visibility:visible;transition:none}');
    T('position:absolute;right:0;top:24px;z-index:20', 'position:absolute;right:6px;top:100%;margin-top:-4px;z-index:20');
    s = s.split("mmCss: mo ? 'display:flex' : ''").join("mmCss: mo ? 'opacity:1;visibility:visible' : ''");
    S('it.ing = k === 1 ? lines : lines.map((x) => scaleLine(x, k));', 'it.ing = lines.map((x) => scaleIng(x, k));');
    S("catChips: ['Starter', 'Main', 'Dessert', 'Drink'].map((t, i) => ({ t, click:", "catChips: (P.food === 0 ? [['Snack', 0], ['Drink', 3]] : [['Starter', 0], ['Main', 1], ['Dessert', 2], ['Drink', 3]]).map(([t, i]) => ({ t, click:");
    S('guessCat(draft.trim())) ?', '(P.food === 0 ? ((g) => (g === 3 ? 3 : 0))(guessCat(draft.trim())) : guessCat(draft.trim()))) ?');
    S('if (this.state.catSel != null) it.cat = this.state.catSel;', 'if (this.state.catSel != null) it.cat = this.state.catSel; else if (P.food === 0 && it.cat !== 3) it.cat = 0;');
    S('const groups = SECS.map((name, ci) => {', 'const groups = secsFor(P).map((name, ci) => {');
  }

  // ---- plan page ----
  if (base === 'HomeStep6') {
    if (name === 'HomeStep6') { T('left:216px;top:84px;width:1012px;height:410px', 'left:216px;top:84px;width:1012px;height:436px'); S('const PH = 3800;', 'const PH = 3900;'); }
    // two lines: the party in big type, the hint small
    T(/<div style="([^"]*)">\{\{ party \}\} for \{\{ guests \}\} guests, \{\{ dateLong \}\}, \{\{ timeTxt \}\}\. (<a [^>]*>Change the number of guests<\/a>) and everything updates\.<\/div>/, (m, st, a) => '<div style="font-family:\'Gloock\',serif;font-size:' + (name.endsWith('M') ? 22 : 30) + 'px;line-height:1.15;margin-bottom:8px">{{ party }} for {{ guests }} guests, {{ dateLong }}, {{ timeTxt }}</div><div style="font-size:15.5px;line-height:1.4;opacity:.85;margin-bottom:20px">' + a + ' and everything updates.</div>');
    // just the rough cost
    T(/<div><span style="[^"]*">\{\{ perGuest \}\}<\/span><span[^>]*>a guest &middot; \{\{ total \}\} for \{\{ guests \}\}<\/span><\/div><div[^>]*>\{\{ budgetNote \}\}<\/div><div[^>]*>Food, drinks, water and ice\. Table and decor are extra\.<\/div>/, '<div style="font-family:\'Gloock\',serif;font-size:34px;line-height:1">~{{ total }}</div><div style="font-size:14.5px;opacity:.85;margin-top:5px">estimated cost of food and drinks for {{ guests }} guests &middot; {{ perGuest }} each</div>');
    T('Built for the 2 weeks you have. Slow dishes come first, and everything is done before guests arrive at 8:00 pm.', 'Slow dishes come first. Everything is ready before your guests arrive at {{ timeTxt }}.');
    // everything finished before the guests arrive
    S("if (finOnes.length) after.push([A + 45, 'Cook and serve the mains: ' + names(finOnes)]);", "if (finOnes.length) day.push([A - 40, 'Cook the mains: ' + names(finOnes)]);");
    S("if (finD.length) after.push([A + 105, 'Serve the desserts: ' + names(finD)]);", "if (finD.length) day.push([A - 25, 'Finish the desserts: ' + names(finD)]);\n  day.sort((a, b) => a[0] - b[0]);");
    S("'Order the table set and candles on Shein'", "'Order the tablecloth, napkins and candles'");
    // calendar that works
    T(/<a href="#" (style="[^"]*")>Add to my calendar<\/a><span style="[^"]*">[^<]*<\/span>/, (m, st) => '<div onClick="{{ addCal }}" role="button" ' + st.replace('"', '"cursor:pointer;') + '>Add to my calendar</div><span style="font-size:14px;opacity:.75">Downloads a calendar file with the party and each prep step.</span>');
    T(/<div style="margin-top:16px;padding-top:12px;border-top:2px dotted rgba\(42,31,26,\.3\)"><sc-for list="\{\{ reminders \}\}"[\s\S]*?<\/sc-for><\/div>/, '');
    // menu card for snacks too
    S('showMenu: P.food === 1, noMenu: P.food === 0,', "showMenu: true, noMenu: false, menuKinds: (menu.map((x) => x.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.').replace(/^./, (c) => c.toUpperCase()),");
    T('Starters, mains, desserts and drinks.', '{{ menuKinds }}');
    S('const menu = SECS.map(', 'const menu = secsFor(P).map(');
    // the table: a real list, no dead Shein links
    T(/<div style="position:relative;height:150px;[\s\S]*?<\/b> Red gingham cloth[^<]*<\/div>/, tableArt + '<sc-for list="{{ tableList }}" as="c" hint-placeholder-count="6"><div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:2px dotted rgba(42,31,26,.22)"><div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:600">{{ c.n }}</div><div style="font-size:14px;opacity:.78;line-height:1.35">{{ c.d }}</div></div><span style="font-family:\'Reenie Beanie\',cursive;font-size:23px;white-space:nowrap">{{ c.q }}</span><sc-if value="{{ c.href }}" hint-placeholder-val="{{ false }}"><a href="{{ c.href }}" target="_blank" rel="noopener" style="font-size:13.5px;font-weight:600;color:#2A1F1A;text-decoration:underline;text-underline-offset:3px;white-space:nowrap;width:34px">Find</a></sc-if></div></sc-for><div style="font-size:13px;opacity:.7;margin-top:8px">Find opens a Shein search for that item.</div>');
    T(/<div style="flex:1;min-width:0"><div style="font-weight:600;font-size:16px;margin-bottom:4px">Table and decor, from Shein<\/div>[\s\S]*?here is a link for each product\.<\/a><\/div><\/div>/, '');
    T(/<a href="#" (style="[^"]*")>Open in Spotify<\/a>/, (m, st) => '<a href="{{ spotifyHref }}" target="_blank" rel="noopener" ' + st + '>Open in Spotify</a>');
    // whatsapp that really opens whatsapp
    T(/<sc-for list="\{\{ waItems \}\}"[\s\S]*?Open WhatsApp<\/div>/, '<div onClick="{{ waGuests }}" role="button" style="padding:8px 0 10px;cursor:pointer;border-top:2px dotted rgba(42,31,26,.3)"><div style="display:inline-block;font-weight:600;font-size:16px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px">Invite my guests</div><div style="font-size:13.5px;opacity:.8;margin-top:2px">The invitation and the menu, in one message.</div></div><div onClick="{{ waMe }}" role="button" style="padding:8px 0 2px;cursor:pointer;border-top:2px dotted rgba(42,31,26,.3)"><div style="display:inline-block;font-weight:600;font-size:16px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px">Send myself the lists</div><div style="font-size:13.5px;opacity:.8;margin-top:2px">The shopping list and the to-do.</div></div>');
    T('what to send?', 'who is it for?');
    // own dishes: amounts are multiplied and written in one language
    S("out.push({ id: 'e' + e.id + i, n: l, q: '', a: 8, d: [e.t], basic: false })", "{ const r = ingRow(l); out.push({ id: 'e' + e.id + i, n: r.n, q: r.q, a: 8, d: [e.t], basic: false }); }");
    S("this.upd({ extras: P.extras.map((e) => (e.id === tgt.id ? Object.assign({}, e, { ing: lines }) : e)) });", "const kk = P.guests / (tgt.from || tgt.n || P.guests); this.upd({ extras: P.extras.map((e) => (e.id === tgt.id ? Object.assign({}, e, { ing: lines.map((x) => scaleIng(x, kk)) }) : e)) });");
    S("const ownLabel = needExtra ? needExtra.t + ', serves ' + needExtra.n + '. Paste what goes in, one per line.' : '';", "const ownLabel = needExtra ? needExtra.t + '. Write what goes in, one per line, like 200 g dark chocolate' + (needExtra.from && needExtra.from !== needExtra.n ? ' (for ' + needExtra.from + '). We multiply it for ' + needExtra.n + ' guests.' : '.') : '';");
    S("const lst = [['Wine glasses', g], ['Serving platters'", "const lst = [['Serving platters'");
    S('const total = costOf(P);', "const total = costOf(P);\n    const dv = dateVals(P); const hostName = (window.__jtapGlobals && window.__jtapGlobals().uName) || ''; const tdAll = todoOf(P);\n    const guestsMsg = '*' + (WORLDS[P.world] || WORLDS[0]) + '*\\n' + (hostName ? 'Hosted by ' + hostName + '\\n' : '') + dv.dateLong + ', ' + fmtClock(P.start) + '\\n' + dv.placeTxt + (guestInfo ? '\\n' + guestInfo : '') + '\\n\\n*Menu*\\n' + menu.map((x) => x.name + ': ' + x.items.join(', ')).join('\\n');\n    const meMsg = '*Shopping list*\\n' + all.filter((i) => !i.basic).map((i) => '- ' + i.n + (i.q ? ', ' + i.q : '')).join('\\n') + '\\n\\n*To do*\\n' + tdAll.map((gr) => gr.when + '\\n' + gr.items.map((x) => '- ' + x).join('\\n')).join('\\n');");
    S('      resetAll: () => resetP(),', "      resetAll: () => resetP(), tableList: tableFor(P), spotifyHref: 'https://open.spotify.com/search/' + encodeURIComponent(SPOT[P.world] || SPOT[0]), addCal: () => downloadText('party.ics', 'text/calendar', icsFor(P, tdAll)), waGuests: () => waOpenText(guestsMsg), waMe: () => waOpenText(meMsg),");
    S('class Component extends DCLogic {', tableScriptMarker());
  }
  return { t, s };
}
const tableScriptMarker = () => tableScript + 'class Component extends DCLogic {';
export { tableScript, tableArt, TITLES, SPOTIFY };
