const DEFAULT_SLOTS = [1, 2, 7, 8, 9, 10, 13, 14];
const BUDGETS = [[40, 60, 'Cozy'], [60, 100, 'Comfortable'], [100, 160, 'Go all out']];
const shek = (n) => '₪' + Math.round(n).toLocaleString('en-US');
const fmtClock = (m) => { m = ((m % 1440) + 1440) % 1440; let h = Math.floor(m / 60); const mm = m % 60; const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; };
const WORLDS = ['Italian night', 'Greek night', 'Disco night', 'Birthday caf\u00e9', 'Garden party', 'Wine tasting', 'Coquette day'];
const MENUS = [[1, 2, 17, 7, 18, 10, 12, 14], DEFAULT_SLOTS, [4, 16, 1, 8, 5, 19, 9, 11, 13, 15]];
const THEMES = [
  { name: 'Italian Summer', img: '/_blob/f1348c38d3d9dde8960c4ee0a3625f80', cap: 'Long table, red wine, nobody leaves.', acc: '#B3202A', rgb: '179,32,42', pat: 'g', cheer: 'buon appetito', table: 'What goes on the long table?', lead: 'Antipasti first, tiramisu last.' },
  { name: 'Greek Summer', img: '/_blob/f8f19836c6920e04d905afeece6c8479', cap: 'Sun, shared plates, one very long lunch.', acc: '#2F5DA8', rgb: '47,93,168', pat: 's', cheer: 'opa', table: 'What goes on the shared table?', lead: 'Meze first, one long lunch.' },
  { name: 'Disco Night', img: '/_blob/2534d7fed16a6544f3fc51401c81c4ac', cap: 'Dim the lights. Find the groove.', acc: '#161319', rgb: '22,19,25', pat: 'p', cheer: 'let us dance', table: 'What fuels the dance floor?', lead: 'Bites and drinks that keep up.' },
  { name: 'Birthday Caf\u00e9', img: '/_blob/eadef097d819afd71d781a357350d88c', cap: 'Pastries first. Candles later.', acc: '#522B1A', rgb: '82,43,26', pat: 'p', cheer: 'cheers', table: 'What is on the caf\u00e9 counter?', lead: 'Pastries first, candles later.' },
  { name: 'Garden Party', img: '/_blob/b2080b5d08032ad1cbea5cb5c2cf01fe', cap: 'Golden hour, lemonade, bare feet.', acc: '#8BB080', rgb: '139,176,128', pat: 'g', cheer: 'in bloom', table: 'What goes on the garden table?', lead: 'Light, fresh and outdoors.' },
  { name: 'Wine Tasting', img: '/_blob/911a1fefa771dd356280094c8144c3c6', cap: 'Swirl, sip, pretend you taste cherry.', acc: '#C99A12', rgb: '201,154,18', pat: 's', cheer: 'cheers', table: 'What goes with the wine?', lead: 'Plates built around the glass.' },
  { name: 'Coquette', img: '/_blob/2346eb6139110a2813053e86457c1107', cap: 'Pink drinks, bows on everything.', acc: '#E07FA9', rgb: '224,127,169', pat: 'p', cheer: 'bows on', table: 'What goes on the pink table?', lead: 'Pretty plates, pink drinks.' },
];
function themeVals(P) {
  const T = THEMES[P.world] || THEMES[0];
  const c = (a) => 'rgba(' + T.rgb + ',' + a + ')';
  let bg;
  if (T.pat === 'g') bg = 'background-color:#FBF3E4;background-image:repeating-linear-gradient(90deg,' + c(0.085) + ' 0 28px,transparent 28px 56px),repeating-linear-gradient(0deg,' + c(0.085) + ' 0 28px,transparent 28px 56px);';
  else if (T.pat === 's') bg = 'background-color:#FBF3E4;background-image:repeating-linear-gradient(90deg,' + c(0.085) + ' 0 30px,transparent 30px 60px);';
  else bg = 'background-color:#FBF3E4;background-image:radial-gradient(circle,' + c(0.12) + ' 7px,transparent 8px);background-size:44px 44px;';
  return { party: WORLDS[P.world] || WORLDS[0], wName: T.name, wImg: T.img, wCap: T.cap, wAcc: T.acc, wBunt: ['/_blob/76b635450ce0881d11e4d4d345ae8664','/_blob/c691e976c2a1072a7d898c9439ae850a','/_blob/3f6da4865290b1f35c95c94c43cae516','/_blob/212e9f4db9262492727f9d0212f7b5a1','/_blob/fc66d75bbc4b70eeaf8ceb387aa66af0','/_blob/2efc7bc6d8709268d986cf6e06f89d16','/_blob/0404b6bfccb092cc55fcad95e6227476'][P.world] || '/_blob/76b635450ce0881d11e4d4d345ae8664', wCheer: T.cheer, wTable: T.table, wLead: T.lead, wBgCss: bg, isItalian: P.world === 0, budName: BUDGETS[P.bud][2] };
}
const SKEY = 'jtap2';
const DEFAULTS = { world: 0, guests: 12, occ: 0, bud: 1, food: 1, eff: 1, diet: [0, 0, 0, 0], allergy: '', start: 1200, slots: DEFAULT_SLOTS, extras: [], ready: {}, picked: null, parking: '', entry: '', dress: '', chipOn: false, chiplink: '' };
function loadP() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(SKEY) || '{}'); if (s.t && Date.now() - s.t > 3 * 3600 * 1000) s = {}; } catch (e) { s = {}; }
  return Object.assign({}, DEFAULTS, s);
}
function saveP(patch) {
  try { const s = JSON.parse(localStorage.getItem(SKEY) || '{}'); Object.assign(s, patch); s.t = Date.now(); localStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) {}
}
function resetP() { try { localStorage.removeItem(SKEY); } catch (e) {} }
