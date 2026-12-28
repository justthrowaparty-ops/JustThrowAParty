// One table for the whole site: baseline from data/table.json, edits ("overrides") from the database on top.
import base from '../../data/table.json';
import { sb } from './supabase';
import { WORLDS } from './themes';
import { buildDishData } from './dishes';

export const WORLD_ORDER = base.worlds.map((w) => w.id);
// Which entity a row belongs to. Overrides are stored as (entity, row_id, field, value).
const TABLE = { world: base.worlds, dish: base.dishes, decor: base.decor };
let over = {}; // `${entity}|${row}|${field}` -> value
let listeners = [];
export const onContent = (f) => { listeners.push(f); return () => { listeners = listeners.filter((x) => x !== f); }; };
const fire = () => { publish(); listeners.forEach((f) => f()); };

export const rows = (entity) => (TABLE[entity] || []).map((r) => get(entity, r));
export function get(entity, rowOrId) {
  const r = typeof rowOrId === 'string' ? TABLE[entity].find((x) => x.id === rowOrId) : rowOrId;
  const out = { ...r };
  for (const k of Object.keys(out)) { const o = over[`${entity}|${r.id}|${k}`]; if (o !== undefined) out[k] = parseVal(o, r[k]); }
  for (const k of Object.keys(over)) { const [e, id, f] = k.split('|'); if (e === entity && id === r.id && !(f in out)) out[f] = parseVal(over[k]); }
  return out;
}
const parseVal = (v, like) => { if (typeof like === 'object' && like !== null) { try { return JSON.parse(v); } catch (e) { return like; } } if (typeof like === 'number') return v === '' ? null : Number(v); if (typeof like === 'boolean') return v === 'true'; return v; };
const ser = (v) => (typeof v === 'object' && v !== null ? JSON.stringify(v) : v == null ? '' : String(v));

// Newly added rows (dishes / decor) are stored as a special field "__row" holding the JSON of the whole row.
export function addRow(entity, row) { TABLE[entity].push(row); }

export async function load() {
  try {
    const raw = localStorage.getItem('jtap_content_local'); if (raw && !sb) over = JSON.parse(raw);
  } catch (e) {}
  if (sb) {
    const { data, error } = await sb.from('content').select('entity,row_id,field,value');
    if (!error && data) {
      over = {};
      data.forEach((r) => {
        if (r.field === '__row') { try { const row = JSON.parse(r.value); if (!TABLE[r.entity].some((x) => x.id === r.row_id)) TABLE[r.entity].push(row); } catch (e) {} }
        else over[`${r.entity}|${r.row_id}|${r.field}`] = r.value;
      });
    }
  }
  fire();
}
export async function save(entity, id, field, value) {
  const v = ser(value);
  over[`${entity}|${id}|${field}`] = v;
  if (sb) { const { error } = await sb.from('content').upsert({ entity, row_id: id, field, value: v, updated_at: new Date().toISOString() }); if (error) return error.message; }
  else try { localStorage.setItem('jtap_content_local', JSON.stringify(over)); } catch (e) {}
  fire(); return '';
}
export async function saveNewRow(entity, row) {
  addRow(entity, row);
  if (sb) { const { error } = await sb.from('content').upsert({ entity, row_id: row.id, field: '__row', value: JSON.stringify(row), updated_at: new Date().toISOString() }); if (error) return error.message; }
  fire(); return '';
}
export async function upload(file, folder) {
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${folder}/${Date.now()}.${ext}`;
  if (!sb) return { error: 'The database is not connected, so uploads are not possible here.' };
  const { error } = await sb.storage.from('media').upload(path, file, { upsert: true, contentType: file.type || undefined });
  if (error) return { error: error.message };
  return { url: sb.storage.from('media').getPublicUrl(path).data.publicUrl };
}

// What the page scripts of the design boards read at runtime.
function publish() {
  const ws = rows('world');
  ws.forEach((w) => { const t = WORLDS.find((x) => x.id === w.id); if (t && /^#[0-9a-f]{6}$/i.test(w.colorMain || '')) { t.acc = w.colorMain; const n = parseInt(w.colorMain.slice(1), 16); t.rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(','); } });
  window.__jtapC = {
    acc: ws.map((w) => w.colorMain), flags: ws.map((w) => [w.flag1, w.flag2, w.flag3]),
    spotify: ws.map((w) => w.spotify || ''), shein: ws.map((w) => w.shein || ''), pinterest: ws.map((w) => w.pinterest || ''),
    img: Object.fromEntries(ws.map((w) => [w.id, { card: w.cardImg, inv: [w.inv1, w.inv2, w.inv3].filter(Boolean) }])),
    cards: ws.map((w) => (w.cardImg && w.cardImg !== 'n/a' ? w.cardImg : '')),
    dishData: (idx, food) => buildDishData(rows('dish'), WORLD_ORDER[idx] || WORLD_ORDER[0], food),
  };
}
publish();

// Field definitions drive the admin editor.
export const WORLD_FIELDS = [
  { g: 'Colours', items: [['colorMain', 'Main colour (headers, buttons)', 'color'], ['flag1', 'Bunting 1 (light background)', 'color'], ['flag2', 'Bunting 2 (main)', 'color'], ['flag3', 'Bunting 3 (contrast)', 'color']] },
  { g: 'Links', items: [['pinterest', 'Pinterest board', 'link'], ['pins', 'Pins on the board', 'num'], ['spotify', 'Spotify playlist', 'link'], ['shein', 'Shein cart (use the board\'s Share link)', 'link']] },
  { g: 'World card and invitations', items: [['cardImg', 'World card', 'image'], ['inv1', 'Invitation 1', 'image'], ['inv2', 'Invitation 2', 'image'], ['inv3', 'Invitation 3', 'image'], ['invPdf', 'Her own invitation', 'pdf'], ['invRefs', 'Your invitation pins on Pinterest (links)', 'long']] },
  { g: 'Print files', items: [['menuImg', 'Menu', 'image'], ['menuPdf', 'Menu', 'pdf'], ['labelsImg', 'Food labels', 'image'], ['labelsPdf', 'Food labels', 'pdf'], ['signImg', 'Entrance sign', 'image'], ['signPdf', 'Entrance sign', 'pdf'], ['bottlesImg', 'Bottle labels', 'image'], ['bottlesPdf', 'Bottle labels', 'pdf']] },
  { g: 'Content', items: [['movie', 'Background movie', 'text'], ['gift', 'End-of-night gift', 'text'], ['activity', 'Suggested activity', 'text'], ['extras', 'Unique extras', 'long'], ['drinks', 'Drinks menu', 'long'], ['cartIdeas', 'Ideas for the Shein cart', 'long'], ['tableMealImg', 'Table photo: full meal', 'image'], ['tableSnackImg', 'Table photo: snacks', 'image'], ['tableDesign', 'Table design', 'long'], ['notes', 'Notes', 'long']] },
];
export const FILE_FIELDS = WORLD_FIELDS.flatMap((g) => g.items).filter((i) => i[2] === 'image' || i[2] === 'pdf' || i[2] === 'link').map((i) => i[0]);
export const missing = (w) => WORLD_FIELDS.flatMap((g) => g.items).filter(([k, , t]) => t !== 'num' && t !== 'color' && k !== 'invPdf' && k !== 'invRefs' && k !== 'notes' && !w[k]).length;
