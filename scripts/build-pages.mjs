// Converts design/canvas-sources/*.dc.html into JS modules the DC runtime can render.
import fs from 'node:fs';
import path from 'node:path';
const SRC = 'design/canvas-sources', OUT = 'src/dc/pages';
const blobs = {};
for (const f of fs.readdirSync('public/blob')) blobs[f.split('.')[0]] = f;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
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
  fs.writeFileSync(path.join(OUT, name + '.js'), 'export default ' + JSON.stringify({ name, template, script }) + ';\n');
  names.push(name);
}
fs.writeFileSync(path.join(OUT, 'index.js'), names.map((n) => `import ${JSON.stringify(n).replace(/[^\w]/g, '_').replace(/^_|_$/g, 'P_')} from './${n}.js';`).join('\n') + '\n' +
  'export default {' + names.map((n) => JSON.stringify(n) + ':' + JSON.stringify(n).replace(/[^\w]/g, '_').replace(/^_|_$/g, 'P_')).join(',') + '};\n');
console.log(names.length, 'pages');
