// The one source for everything the site shows about a world: baseline in data/table.json, admin edits from the database on top.
// The admin page and the site both read through this file, so they cannot show different things.
import base from '../../data/table.json';
import { sb } from './supabase';
import { buildDishData } from './dishes';
import { loadBunting, buntingUrl } from './bunting';

export const WORLD_ORDER = base.worlds.map((w) => w.id);
// Overrides are stored as (entity, row_id, field, value). "__row" = a row added in the admin, "__del" = a row removed there.
const BASE = { world: base.worlds, dish: base.dishes, titem: base.titems, cat: base.cats, section: base.sections };
const LOCAL = 'jtap_content_local';
let over = {}; // `${entity}|${row}|${field}` -> value
let added = {}; // entity -> rows created in the admin
let listeners = [];
let version = 0; let lastJson = ''; let writes = 0;
export const contentVersion = () => version;
export const onContent = (f) => { listeners.push(f); return () => { listeners = listeners.filter((x) => x !== f); }; };

const parseVal = (v, like) => {
  if (v === 'n/a') return '';
  if (typeof like === 'object' && like !== null) { try { return JSON.parse(v); } catch (e) { return like; } }
  if (typeof like === 'number') return v === '' ? null : Number(v);
  if (typeof like === 'boolean') return v === 'true';
  return v;
};
const NUMS = new Set(['costPerGuestILS', 'workMin', 'waitMin', 'num', 'sort']); // numbers even when the row starts out empty
const ser = (v) => (typeof v === 'object' && v !== null ? JSON.stringify(v) : v == null ? '' : String(v));

let cache = {};
export function rows(entity) {
  if (cache[entity]) return cache[entity];
  const byRow = {};
  Object.keys(over).forEach((k) => { const [e, id, f] = k.split('|'); if (e === entity) (byRow[id] = byRow[id] || {})[f] = over[k]; });
  const have = new Set(BASE[entity].map((r) => r.id));
  const out = [...BASE[entity], ...(added[entity] || []).filter((r) => !have.has(r.id))].filter((r) => !(byRow[r.id] && byRow[r.id].__del)).map((r) => {
    const o = byRow[r.id]; const x = { ...r };
    if (o) Object.keys(o).forEach((f) => { x[f] = parseVal(o[f], NUMS.has(f) ? 0 : r[f]); });
    return x;
  });
  if (entity !== 'world' && entity !== 'dish') out.sort((a, b) => (a.sort ?? 999) - (b.sort ?? 999));
  return (cache[entity] = out);
}

function setRaw(data) {
  over = {}; added = {};
  data.forEach((r) => {
    if (!BASE[r.entity]) return;
    if (r.field === '__row') { try { (added[r.entity] = added[r.entity] || []).push(JSON.parse(r.value)); } catch (e) {} } else over[`${r.entity}|${r.row_id}|${r.field}`] = r.value;
  });
  changed();
}
// tell the site something changed; nothing happens when the content is the same as before
function changed() {
  cache = {};
  const j = JSON.stringify([over, added]);
  if (j === lastJson) return;
  lastJson = j; version += 1; publish(); listeners.forEach((f) => f());
}
const toRows = () => [...Object.keys(over).map((k) => { const [entity, row_id, field] = k.split('|'); return { entity, row_id, field, value: over[k] }; }), ...Object.keys(added).flatMap((e) => added[e].map((r) => ({ entity: e, row_id: r.id, field: '__row', value: JSON.stringify(r) })))];

// all rows, page by page: the database hands out at most 1,000 at a time
async function fetchAll() {
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from('content').select('entity,row_id,field,value').order('entity').order('row_id').order('field').range(from, from + 999);
    if (error) return null;
    out.push(...data); if (data.length < 1000) return out;
  }
}
export async function load() {
  if (!sb) { try { setRaw(JSON.parse(localStorage.getItem(LOCAL) || '[]')); } catch (e) { changed(); } return; }
  const w = writes; const data = await fetchAll();
  if (data && w === writes) setRaw(data); // an edit saved in the meantime wins over what was read before it
}

const chan = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('jtap_content') : null;
async function put(entity, id, field, value) {
  if (sb) { const { error } = await sb.from('content').upsert({ entity, row_id: id, field, value, updated_at: new Date().toISOString() }); if (error) return error.message; } else try { localStorage.setItem(LOCAL, JSON.stringify(toRows())); } catch (e) {}
  if (chan) chan.postMessage(1);
  return '';
}
// Saves one field. When the database refuses, the old value comes back, so the admin never shows something the site does not have.
export async function save(entity, id, field, value) {
  const k = `${entity}|${id}|${field}`; const v = ser(value); const had = k in over; const old = over[k];
  writes += 1; over[k] = v; changed();
  const err = await put(entity, id, field, v);
  if (err && over[k] === v) { if (had) over[k] = old; else delete over[k]; changed(); }
  return err;
}
export async function saveNewRow(entity, row) {
  writes += 1; (added[entity] = added[entity] || []).push(row); changed();
  const err = await put(entity, row.id, '__row', JSON.stringify(row));
  if (err) { added[entity] = added[entity].filter((r) => r !== row); changed(); }
  return err;
}
export const removeRow = (entity, id) => save(entity, id, '__del', '1');

export async function upload(file, folder) {
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}.${ext}`;
  if (!sb) return { error: 'The database is not connected, so uploads are not possible here.' };
  const { error } = await sb.storage.from('media').upload(path, file, { upsert: true, contentType: file.type || undefined });
  if (error) return { error: error.message };
  return { url: sb.storage.from('media').getPublicUrl(path).data.publicUrl };
}

// ---------- what a world shows ----------
const HOMES = ['Piece-2qpu', 'HomeGreek', 'HomeDisco', 'HomeCafe', 'HomeGarden', 'HomeWine', 'HomeCoquette'];
const INSPO = ['WorldItalian2', 'WorldGreek', 'WorldDisco', 'WorldCafe', 'WorldGarden', 'WorldWine', 'WorldCoquette'];
const TILT = ['-3deg', '2deg', '-2deg', '3deg', '-2deg', '2deg', '-3deg'];
const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
const rgbOf = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(','); };
const lines = (v) => (Array.isArray(v) ? v : String(v || '').split('\n')).map((x) => String(x).trim()).filter(Boolean);
export const isOff = (w, key) => w['off_' + key] === true || w['off_' + key] === 'true';

// "Red-checked invite" -> "a red-checked invite"; plurals stay without an article
const withArticle = (tag) => {
  const t = /^[A-Z][a-z]/.test(tag) && !/^(Shein|Spotify|Italian|Greek)\b/.test(tag) ? tag[0].toLowerCase() + tag.slice(1) : tag;
  if (/[֐-׿]/.test(t) || (/s$/i.test(t) && !/ss$/i.test(t)) || /^(a|an|the|some|your)\s/i.test(t)) return t;
  return (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t;
};
export function tagSentence(w) {
  const a = lines(w.tags).map(withArticle);
  if (!a.length) return '';
  const list = a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  return `Pick this vibe and we put it all together for you in the ${w.name} style: ${list}. Change anything you like before it goes out.`;
}

// Categories: the fixed ones are parts of the plan, the rest are cards on the finished plan. Same list for the admin and the site.
export const CORE = [['invitation', 'Invitation'], ['menu', 'Menu card'], ['table', 'For the table'], ['playlist', 'Playlist'], ['shopping', 'Shopping list'], ['todo', 'To do']];
export const catValue = (w, id) => ({ text: lines(w[id]), img: w[id + 'Img'] || '', pdf: w[id + 'Pdf'] || '', link: w[id + 'Link'] || '' });
const catHas = (v) => !!(v.text.length || v.img || v.pdf || v.link);
export const invitesOf = (w) => [1, 2, 3].map((n) => ({ src: w['inv' + n] || '', mode: w['inv' + n + 'Mode'] || '', color: hex(w['inv' + n + 'Color'], '#2A1F1A') })).filter((x) => x.src);
export const tableItems = (w, mode) => rows('titem').filter((x) => x.world === w.id && x.mode === mode && x.name);
const spotEmbed = (u) => { const m = String(u || '').match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(?:embed\/)?(playlist|album)\/([A-Za-z0-9]+)/); return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : ''; };
export const tablePhoto = (w, food) => (food === 0 ? w.tableSnackImg : w.tableMealImg) || '';
export const dishLive = (d) => d.costPerGuestILS > 0 && (d.cats || []).length > 0 && d.hidden !== true;

// Is this part on the finished plan of this world, and if not, why. (Snacks: food 0, full meal: food 1.)
export function partShown(w, key, food) {
  if (isOff(w, key)) return false;
  const foods = food == null ? (w.fullMeal ? [0, 1] : [0]) : [food];
  if (key === 'invitation') return invitesOf(w).length > 0;
  if (key === 'menu') return !!w.menuBg;
  if (key === 'table') return !!w.shein || foods.some((f) => tablePhoto(w, f) || tableItems(w, f === 0 ? 'snacks' : 'meal').length > 0);
  if (key === 'playlist') return !!w.spotify;
  if (key === 'shopping' || key === 'todo') return rows('dish').some((d) => d.world === w.id && dishLive(d));
  return catHas(catValue(w, key));
}

function view(w, i) {
  const acc = hex(w.colorMain, '#6F9B2B');
  const board = w.pinterest ? w.pinterest.trim().split('?')[0].replace(/\/?$/, '/') : '';
  const tags = lines(w.tags);
  const secs = board ? rows('section').filter((x) => x.on && x.slug && x.title).map((x, k) => ({ title: x.title, url: board + x.slug + '/', gap: k ? '50px' : '0', gapM: k ? '34px' : '0' })) : [];
  return {
    id: w.id, idx: i, name: w.name, cap: w.cap || '', desc: w.desc || '', tags, hasTags: tags.length > 0, tagText: tagSentence(w),
    img: w.cardImg || '', noImg: !w.cardImg, pos: String(w.cardImg || '') === String(BASE.world[i].cardImg) ? w.pos : '50% 50%', acc, rgb: rgbOf(acc),
    board, sections: secs, hasBoard: !!board, bunt: buntingUrl([w.flag1, w.flag2, w.flag3], false), buntStep: buntingUrl([w.flag1, w.flag2, w.flag3], true),
    h1: String(w.name).length > 14 ? 64 : 84, home: '#/' + HOMES[i], see: '#/' + INSPO[i], tilt: TILT[i],
    pick: () => { try { localStorage.setItem('jtap2', JSON.stringify({ world: i, t: Date.now() })); } catch (e) {} },
  };
}

function publish() {
  const ws = rows('world'); const memo = {};
  const V = (i) => memo[i] || (memo[i] = view(ws[i] || ws[0], ws[i] ? i : 0));
  window.__jtapC = {
    version, view: V, names: ws.map((w) => w.party || w.name), namesHe: ws.map((w) => w.partyHe || w.party || w.name),
    tags: ws.map((w) => w.invLine || ''), tagsHe: ws.map((w) => (w.invLine ? w.invLineHe || w.invLine : '')), menuTitles: ws.map((w) => w.menuTitle || ''),
    // everything a landing or inspiration page shows for world i
    page: (i) => { const n = (i + 1) % ws.length; return { W: V(i), N: V(n), vibes: ws.map((_, k) => Object.assign({}, V(k), k === i ? { px: 68, sh: 5, cur: true } : { px: 60, sh: 3, cur: false })) }; },
    theme: (i) => { const w = ws[i] || ws[0]; const v = V(i); return { name: w.name, img: v.img, cap: v.cap, acc: v.acc, rgb: v.rgb, pat: w.pat, cheer: w.cheer || '', table: w.menuTitle || '', lead: '' }; },
    bunt: (i) => V(i).buntStep,
    fullMeal: (i) => !!(ws[i] || ws[0]).fullMeal,
    show: (i, key, food) => partShown(ws[i] || ws[0], key, food),
    invites: (i) => { const w = ws[i] || ws[0]; return isOff(w, 'invitation') ? [] : invitesOf(w); },
    menuArt: (i) => { const w = ws[i] || ws[0]; return { bg: w.menuBg || '', head: hex(w.menuHead, '#B3202A'), text: hex(w.menuText, '#2A1F1A'), area: w.menuArea || 'bottom' }; },
    spotify: (i) => { const w = ws[i] || ws[0]; return { href: w.spotify || '', embed: spotEmbed(w.spotify) }; },
    shein: (i) => (ws[i] || ws[0]).shein || '',
    tablePhoto: (i, food) => tablePhoto(ws[i] || ws[0], food),
    tableItems: (i, food) => tableItems(ws[i] || ws[0], food === 0 ? 'snacks' : 'meal'),
    cards: (i) => { const w = ws[i] || ws[0]; return rows('cat').filter((c) => c.name && partShown(w, c.id)).map((c) => { const v = catValue(w, c.id); return { id: c.id, name: c.name.toLowerCase(), one: v.text.length === 1 ? v.text[0] : '', lines: v.text.length > 1 ? v.text.map((t) => ({ t })) : [], img: v.img, pdf: v.pdf, link: v.link }; }); },
    dishData: (idx, food) => buildDishData(rows('dish'), WORLD_ORDER[idx] || WORLD_ORDER[0], food),
  };
}
publish();

// started once, as soon as the site loads; the pages wait for it (see App.jsx)
export const contentReady = typeof window !== 'undefined' ? Promise.all([load(), loadBunting()]).then(() => { version += 1; publish(); listeners.forEach((f) => f()); }) : Promise.resolve();
// an open page follows the admin: another tab at once, another device when you come back to the page or open the next one
if (typeof window !== 'undefined') {
  if (chan) chan.onmessage = () => load();
  const again = () => { if (document.visibilityState === 'visible') load(); };
  document.addEventListener('visibilitychange', again); window.addEventListener('focus', again);
}
let last = Date.now();
export const refreshSoon = () => { if (Date.now() - last > 5000) { last = Date.now(); load(); } };
