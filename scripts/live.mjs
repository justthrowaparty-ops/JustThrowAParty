// Last step of the page build: everything that belongs to a world becomes a {{ hole }} filled from window.__jtapC (src/lib/content.js),
// so the site shows exactly what the admin holds. A missing anchor stops the build: a page must never fall back to fixed text.
const HOMES = ['Piece-2qpu', 'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette'];
const INSPO = ['WorldItalian2', 'WorldGreek', 'WorldDisco', 'WorldCafe', 'WorldGarden', 'WorldWine', 'WorldCoquette'];
const endDiv = (t, i) => { let d = 0; for (let k = i; k < t.length; k++) { if (t.startsWith('<div', k)) d++; else if (t.startsWith('</div>', k)) { d--; if (!d) return k + 6; } } throw new Error('unclosed div'); };
const IF = (v, html) => `<sc-if value="{{ ${v} }}">${html}</sc-if>`;
const FOR = (v, as, html) => `<sc-for list="{{ ${v} }}" as="${as}">${html}</sc-for>`;

const inspo = {}; // one inspiration page for desktop and one for the phone, shared by all the worlds
export function live(name, t, s) {
  const need = (a, c) => { const hit = typeof a === 'string' ? t.includes(a) : a.test(t); if (!hit) throw new Error(`${name}: missing ${String(a).slice(0, 90)}`); t = t.replace(a, typeof c === 'function' ? c : () => c); };
  const needS = (a, c) => { const hit = typeof a === 'string' ? s.includes(a) : a.test(s); if (!hit) throw new Error(`${name}: script missing ${String(a).slice(0, 90)}`); s = s.replace(a, () => c); };
  const card = (v) => { // the framed picture of a world
    need(/background:#[0-9A-Fa-f]{6};([^"]*)">\s*<img src="[^"]*" alt="[^"]* drawing" style="([^"]*?)object-position:[^";]*"\s*\/?>/, (m, st, im) => `background:{{ ${v}.acc }};${st}">` + IF(v + '.img', `<img src="{{ ${v}.img }}" alt="{{ ${v}.name }}" style="${im}object-position:{{ ${v}.pos }}">`));
  };
  const chips = (open) => { // a row of tags: the first one is the pattern for all
    const i = t.search(open); if (i < 0) throw new Error(name + ': no tags row'); const e = endDiv(t, i); const row = t.slice(i, e);
    const one = row.match(/<span style="[^"]*">(?:\s*<svg[\s\S]*?<\/svg>)?/)[0];
    t = t.slice(0, i) + IF('W.hasTags', row.slice(0, row.indexOf('>') + 1) + FOR('W.tags', 'c', one + '{{ c }}</span>') + '</div>') + t.slice(e);
  };
  const vals = (i) => { s = `const JC = window.__jtapC;\nclass Component extends DCLogic { renderVals() { return JC.page(${i}); } }`; };

  // ---- home page of a world (desktop) ----
  if (HOMES.includes(name)) {
    const i = HOMES.indexOf(name);
    card('W');
    need(/(margin:10px 6px 0">)[^<]*(<\/div>)/, (m, a, b) => a + '{{ W.cap }}' + b);
    need(/font-size:84px;([^>]*>)[^<]*(<\/h1>)/, (m, a, b) => 'font-size:{{ W.h1 }}px;' + a + '{{ W.name }}' + b);
    chips(/<div style="display:flex;flex-wrap:wrap;gap:8px;margin:0 0 30px/);
    need(/onClick="\{\{ pick \}\}"/g, 'onClick="{{ W.pick }}"');
    need(/href="#\/World\w+"/, 'href="{{ W.see }}"');
    const a = t.indexOf('<div style="margin-top:14px;display:flex;gap:14px;align-items:flex-end">'); if (a < 0) throw new Error(name + ': no thumbnails');
    t = t.slice(0, a) + '<div style="margin-top:14px;display:flex;gap:14px;align-items:flex-end">' + FOR('vibes', 'v', '<a href="{{ v.home }}" aria-label="Show {{ v.name }}" data-n="{{ v.name }}" style="display:block;text-decoration:none;color:#2A1F1A;flex:none" class="vt"><div style="width:{{ v.px }}px;height:{{ v.px }}px;background:{{ v.acc }};box-sizing:border-box;border:2px solid #2A1F1A;border-radius:14px;box-shadow:{{ v.sh }}px {{ v.sh }}px 0 #2A1F1A;transform:rotate({{ v.tilt }});overflow:hidden">' + IF('v.img', '<img src="{{ v.img }}" alt="" style="display:block;width:100%;height:100%;object-fit:cover;object-position:{{ v.pos }}">') + '</div>' + IF('v.cur', '<svg width="34" height="8" viewBox="0 0 34 8" style="display:block;margin:7px auto 0" fill="none" stroke="#B3202A" stroke-width="3" stroke-linecap="round"><path d="M2 5C8 1 14 7 20 3S28 3 32 4"></path></svg>') + IF('!v.cur', '<div style="height:15px"></div>') + '</a>') + '</div>' + t.slice(endDiv(t, a));
    vals(i);
  }

  // ---- phone home page: one card per world ----
  if (name === 'HomeM') {
    const a = t.indexOf('<div id="v-Italian"'); let e = a; for (let k = 0; k < 7; k++) { e = endDiv(t, t.indexOf('<div', e)); }
    const head = t.slice(0, a), tail = t.slice(e); t = t.slice(a, endDiv(t, a));
    card('v');
    need('id="v-Italian"', 'id="vibe-{{ v.idx }}"');
    need(/onClick="\{\{ pick0 \}\}"/g, 'onClick="{{ v.pick }}"');
    need(/aria-label="Pick the [^"]* vibe"/, 'aria-label="Pick the {{ v.name }} vibe"');
    need(/transform:rotate\(-1\.5deg\);margin:0 auto/, 'transform:rotate({{ v.tilt }});margin:0 auto');
    need(/(line-height:1\.02">)[^<]*(<\/span>)/, (m, x, y) => x + '{{ v.name }}' + y);
    need(/(margin:0 6px 14px">)[^<]*(<\/div>)/, (m, x, y) => x + '{{ v.cap }}' + y);
    need(/href="#\/WorldItalian2"/, 'href="{{ v.see }}"');
    t = head + FOR('vibes', 'v', t) + tail;
    if (/id="v-/.test(t)) throw new Error('HomeM: a world card is left over');
    need(/width:390px;height:\d+px;/, 'width:390px;');
    vals(0);
  }

  // ---- inspiration page ----
  const base = name.replace(/M$/, '');
  if (INSPO.includes(base)) {
    const mob = name !== base;
    if (inspo[mob]) { t = inspo[mob]; vals(INSPO.indexOf(base)); return { t, s }; }
    card('W');
    need(/(<h1 [^>]*>)[^<]*(<\/h1>)/, (m, a, b) => a + '{{ W.name }}' + b);
    need(/(<p style="font-size:(?:22|18)px[^>]*>)[^<]*(<\/p>)/, (m, a, b) => a + '{{ W.desc }}' + b);
    chips(mob ? /<div style="display:flex;flex-wrap:wrap;gap:10px">/ : /<div style="display:flex;flex-wrap:wrap;gap:14px">/);
    need(/<p style="(font-size:(?:17|16)px[^"]*)">[^<]*<\/p>/, (m, st) => IF('W.tagText', `<p style="${st}">{{ W.tagText }}</p>`));
    need(/<div style="font-family:'Reenie Beanie',cursive;[^"]*">you get<\/div>/, (m) => IF('W.hasTags', m));
    // Pinterest: one board link per world, the same sections everywhere
    const first = t.indexOf('<div style="display:flex;align-items:baseline'), last = t.lastIndexOf('<div class="pinslot"'); if (first < 0 || last < first) throw new Error(name + ': no Pinterest sections');
    const sec = mob
      ? `<div data-pinsec="1"><div style="display:flex;align-items:baseline;margin:{{ x.gapM }} 0 14px"><span style="font-family:'Reenie Beanie',cursive;font-size:46px;line-height:1;transform:rotate(-2deg);display:inline-block;color:#B3202A">{{ x.title }}</span></div><div class="pinslot" data-href="{{ x.url }}" data-w="320" style="min-height:380px"></div></div>`
      : `<div data-pinsec="1"><div style="display:flex;align-items:baseline;gap:18px;margin:{{ x.gap }} 0 20px"><span style="font-family:'Reenie Beanie',cursive;font-size:56px;line-height:1;transform:rotate(-2deg);display:inline-block;color:#B3202A">{{ x.title }}</span></div><div class="pinslot" data-href="{{ x.url }}" data-w="1300" style="min-height:420px"></div></div>`;
    t = t.slice(0, first) + FOR('W.sections', 'x', sec) + t.slice(endDiv(t, last));
    need(/<div style="font-family:'Reenie Beanie',cursive;[^"]*">more on the board\.\.\.<\/div>\s*<a href="[^"]*"([^>]*)>Open the (?:full )?board on Pinterest([\s\S]*?<\/a>)/, (m, at, rest) => IF('W.hasBoard', m.slice(0, m.indexOf('</div>') + 6) + `<a href="{{ W.board }}"${at}>Open the full board on Pinterest${rest}`));
    need(/<a href="#\/\w+"([^>]*)>Try [^<]*/, (m, at) => `<a href="{{ N.see }}"${at}>Try {{ N.name }}`);
    t = t.replace(/onClick="\{\{ pick \}\}"/g, 'onClick="{{ W.pick }}"').replace(/color:#[0-9A-F]{6}(;transform:rotate\(-2deg\);margin-bottom:6px">not feeling it)/i, 'color:#B3202A$1').replace(/stroke="#[0-9A-Fa-f]{6}" stroke-width="8"/, 'stroke="#B3202A" stroke-width="8"');
    need(/(width:(?:1440|390)px;)height:\d+px;/, (m, a) => a + 'padding-bottom:70px;');
    t = t.replace('/blob/3c40946c17fc9cfca9dfd1c04276d8e8.png', '/blob/251ef39a3ea972a3ae52b3e91be936c1.png'); // the same bunting on every inspiration page
    if (/pinterest\.com|\/blob\/(?!251ef|bc184)/.test(t)) throw new Error(name + ': fixed picture or link left: ' + t.match(/.{60}(?:pinterest\.com|\/blob\/(?!251ef|bc184)).{60}/));
    inspo[mob] = t; vals(INSPO.indexOf(base));
  }

  // ---- making a party ----
  if (/const WORLDS = \[/.test(s)) s = s.replace(/const WORLDS = \[[^\n]*\];/, 'const WORLDS = JC.names;');
  if (/const THEMES = \[/.test(s)) {
    s = s.replace(/const THEMES = \[\n[\s\S]*?\n\];\n/, '');
    needS(/const T = Object\.assign\(\{\}, THEMES[^\n]*\n/, 'const T = JC.theme(P.world || 0);\n');
    needS(/wBunt: \[[^\]]*\]\[P\.world\] \|\| '[^']*'/, 'wBunt: JC.bunt(P.world || 0)');
  }
  if (base === 'HomeFood') {
    needS("this.chips(['Snacks', 'Full meal'], P.food, 'food')", "this.chips(JC.fullMeal(P.world || 0) ? ['Snacks', 'Full meal'] : ['Snacks'], P.food, 'food')");
    needS("'#/HomeStep3'", "(invCount(P0()) ? '#/HomeStep3' : '#/HomeStep4')");
    s = 'const P0 = () => loadP();\n' + s;
  }
  if (base === 'HomeStep4') {
    need(/href="#\/HomeStep3M?"/g, 'href="{{ backHref }}"');
    needS("nextHref: editBack()", "backHref: invCount(this.state.P) ? '#/HomeStep3' : '#/HomeFood', nextHref: editBack()");
  }
  if (base === 'HomeStep6') {
    const mob = name !== base;
    // the party kit: every part is a card that is there only when this world has it
    const kit = t.indexOf('<div id="sec-kit"'), kitEnd = endDiv(t, kit); const inner = t.slice(kit, kitEnd);
    const cards = []; const re = /<div style="width:(?:468px|100%);box-sizing:border-box;padding:22px 24px 20px;/g; let m;
    while ((m = re.exec(inner))) { const e = endDiv(inner, m.index); cards.push(inner.slice(m.index, e)); re.lastIndex = e; }
    const by = (txt) => { const c = cards.find((x) => x.includes('>' + txt + '</div>')); if (!c) throw new Error(name + ': no card ' + txt); return c; };
    const play = by('the playlist'); const shell = play.slice(0, play.indexOf('>') + 1); const headOf = (txt) => play.slice(shell.length, play.indexOf('the playlist')) + txt + '</div>';
    const link = "font-weight:600;font-size:16px;color:#2A1F1A;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px";
    const playlist = shell + headOf('the playlist') + IF('spotEmbed', '<iframe title="Spotify playlist" src="{{ spotEmbed }}" loading="lazy" allow="encrypted-media; clipboard-write" style="width:100%;min-height:400px;flex:1;border:0;border-radius:12px"></iframe>') + `<div style="margin-top:auto;padding-top:14px"><a href="{{ spotifyHref }}" target="_blank" rel="noopener" style="${link}">Open in Spotify</a></div></div>`;
    const txt = 'font-size:16.5px;line-height:1.45;unicode-bidi:plaintext;text-align:start';
    const extra = shell + headOf('{{ k.name }}') + IF('k.img', '<img src="{{ k.img }}" alt="{{ k.name }}" style="display:block;width:100%;max-height:420px;object-fit:contain;border-radius:12px;margin-bottom:12px">') + IF('k.one', `<div style="${txt}">{{ k.one }}</div>`) + FOR('k.lines', 'l', `<div style="${txt};padding:6px 0;border-bottom:2px dotted rgba(42,31,26,.22)">{{ l.t }}</div>`) + '<div style="display:flex;gap:22px;margin-top:auto">' + IF('k.pdf', `<a href="{{ k.pdf }}" target="_blank" rel="noopener" style="${link};padding-top:12px">Open the PDF</a>`) + IF('k.link', `<a href="{{ k.link }}" target="_blank" rel="noopener" style="${link};padding-top:12px">Open the link</a>`) + '</div></div>';
    let table = by('for the table').replace(/<div style="[^"]*">Find opens a Shein search for that item\.<\/div>/, (x) => IF('hasFind', x));
    t = t.slice(0, kit) + inner.slice(0, inner.indexOf('>') + 1) + `<div style="display:flex;flex-wrap:wrap;gap:${mob ? 18 : 24}px;margin-bottom:24px">` + IF('pInv', by('the invitation')) + IF('showMenu', by('the menu')) + IF('pTable', table) + IF('pPlay', playlist) + FOR('kitCards', 'k', '<div data-cat="{{ k.id }}" style="display:contents">' + extra + '</div>') + '</div></div>' + t.slice(kitEnd);
    // to do and shopping list
    const wrap = (id, v) => { const i = t.indexOf(`<div id="${id}"`); const c = t.indexOf('<div', i + 5); const e = endDiv(t, c); t = t.slice(0, c) + IF(v, t.slice(c, e)) + t.slice(e); };
    wrap('sec-plan', 'pTodo'); wrap('sec-shop', 'pShop');
    // the page grows with its content
    if (!mob) {
      need('height:{{ pageH }}px;', ''); need('height:{{ pageInner }}px;', '');
      need('position:absolute;left:240px;top:130px;width:960px', 'position:relative;margin-left:240px;padding:130px 0 90px;width:960px');
    }
    needS("'Send the invitation to your guests|invite', 'Order the tablecloth, napkins and candles'", "...(invCount(P) ? ['Send the invitation to your guests|invite'] : ['Tell your guests the date and the place']), ...(JC.show(P.world || 0, 'table', P.food) ? ['Order the tablecloth, napkins and candles'] : [])");
    needS("'Put the playlist on. Everything is ready before the guests arrive'", "(JC.show(P.world || 0, 'playlist') ? 'Put the playlist on. ' : '') + 'Everything is ready before the guests arrive'");
  }
  return { t, s };
}
