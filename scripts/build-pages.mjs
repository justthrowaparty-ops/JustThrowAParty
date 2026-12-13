// Converts design/canvas-sources/*.dc.html into JS modules the DC runtime can render.
import fs from 'node:fs';
import path from 'node:path';
const SRC = 'design/canvas-sources', OUT = 'src/dc/pages';
const blobs = {};
for (const f of fs.readdirSync('public/blob')) blobs[f.split('.')[0]] = f;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const HELPERS = `const __MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const __DAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const __iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const nextSat = () => { const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7)); return __iso(d); };
function dateVals(P) {
  const d = new Date((P.date || nextSat()) + 'T12:00:00');
  const dm = d.getDate() + ' ' + __MON[d.getMonth()];
  const place = (P.place || '').trim() || 'My place';
  return { dateIso: __iso(d), dateMin: __iso(new Date()), dateShort: __DAY[d.getDay()].slice(0, 3) + ', ' + dm, dateLong: __DAY[d.getDay()] + ' ' + dm, dateFull: dm + ' ' + d.getFullYear(), dateStack: d.getDate() + '\\n' + __MON[d.getMonth()].toLowerCase() + '\\n' + d.getFullYear(), dateLow: (dm + ' ' + d.getFullYear()).toLowerCase(), placeTxt: place, placeLow: place.toLowerCase() };
}
`;
function tweak(name, t, s) {
  // no footer tagline, no "All vibes" in the nav
  t = t.replace(/<span>Just Throw a Party · Pick a vibe\. We did the rest\.<\/span>/g, '<span></span>');
  t = t.replace(/<a [^>]*>All vibes<\/a>/g, '');
  // date + place come from the plan
  t = t.replace(/Saturday 14 June/g, '{{ dateLong }}').replace(/14 June 2026/g, '{{ dateFull }}').replace(/14 june 2026/g, '{{ dateLow }}').replace(/my house, tlv/g, '{{ placeLow }}');
  t = t.replace(/14\njune\n2026/g, '{{ dateStack }}');
  t = t.replace(/<div style="([^"]*)"><span>Sat, 14 June<\/span>(<span[^>]*>pick<\/span>)<\/div>/, (m, st, pick) => '<div style="' + st + ';position:relative;cursor:pointer"><span>{{ dateShort }}</span>' + pick + '<input type="date" value="{{ dateIso }}" min="{{ dateMin }}" onInput="{{ onDate }}" onClick="{{ openDate }}" aria-label="Pick the date" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border:0"></div>');
  t = t.replace(/<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">My place, Tel Aviv<\/span>/, '<input value="{{ place }}" onInput="{{ onPlace }}" placeholder="Where is it?" aria-label="Where" style="flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:inherit;padding:0">');
  s = HELPERS + s;
  s = s.replace('const DEFAULTS = { world: 0,', "const DEFAULTS = { date: nextSat(), place: 'My place, Tel Aviv', world: 0,");
  s = s.replace('return { party: WORLDS[P.world]', 'return { ...dateVals(P), party: WORLDS[P.world]');
  s = s.replace('timeTxt: fmtClock(P.start),', "place: P.place, onPlace: (e) => this.upd({ place: e.target.value }), onDate: (e) => { if (e.target.value) this.upd({ date: e.target.value }); }, openDate: (e) => { try { e.target.showPicker(); } catch (x) {} }, timeTxt: fmtClock(P.start),");
  return { template: t, script: s };
}
const names = [];
for (const f of fs.readdirSync(SRC).filter((x) => x.endsWith('.dc.html'))) {
  const name = f.replace('.dc.html', '');
  let s = fs.readFileSync(path.join(SRC, f), 'utf8');
  const a = s.indexOf('<x-dc>') + 6, b = s.indexOf('</x-dc>');
  const si = s.indexOf('<script type="text/x-dc"');
  const sa = s.indexOf('>', si) + 1, sb = s.indexOf('</script>', sa);
  let template = s.slice(a, b), script = s.slice(sa, sb);
  const fix = (t) => t
    .replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => { if (!blobs[id]) throw new Error('missing blob ' + id); return '/blob/' + blobs[id]; })
    .replace(/([A-Za-z0-9_-]+)\.dc\.html/g, (m, n) => '#/' + n);
  template = fix(template); script = fix(script);
  ({ template, script } = tweak(name, template, script));
  fs.writeFileSync(path.join(OUT, name + '.js'), 'export default ' + JSON.stringify({ name, template, script }) + ';\n');
  names.push(name);
}
fs.writeFileSync(path.join(OUT, 'index.js'), names.map((n) => `import ${JSON.stringify(n).replace(/[^\w]/g, '_').replace(/^_|_$/g, 'P_')} from './${n}.js';`).join('\n') + '\n' +
  'export default {' + names.map((n) => JSON.stringify(n) + ':' + JSON.stringify(n).replace(/[^\w]/g, '_').replace(/^_|_$/g, 'P_')).join(',') + '};\n');
console.log(names.length, 'pages');
