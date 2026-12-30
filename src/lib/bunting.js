// The hand-drawn bunting, coloured on the spot with the three flag colours from the admin.
// /bunting-line.png = the drawing without the colour of the flags; /bunting-flags.png = how much of colour 1, 2, 3 (R, G, B) each pixel gets.
const W = 2880, H = 1040, SHADE = 1.35;
let art = null; const done = {};
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const px = (i) => { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
export async function loadBunting() {
  try { const [a, b] = await Promise.all([img('/bunting-line.png'), img('/bunting-flags.png')]); art = [px(a), px(b)]; } catch (e) {}
}
// step pages cut the first flag, which hangs off the edge of the picture
export function buntingUrl(colors, step) {
  if (!art) return '/blob/bc184ff2e33f0665a4f770661f0f33a9.png';
  const k = colors.join() + step; if (done[k]) return done[k];
  const C = colors.map((c) => { const n = parseInt((/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#F3D057').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; });
  const [line, flags] = art; const w = line.width, h = line.height; const out = new ImageData(new Uint8ClampedArray(line.data), w, h); const o = out.data, f = flags.data;
  const cut = step ? 902 * 2 - (W - w) : 0; const s = SHADE / 255;
  for (let i = 0; i < o.length; i += 4) {
    if (cut && (i / 4) % w < cut) { o[i + 3] = 0; continue; }
    if (!(f[i] | f[i + 1] | f[i + 2])) continue;
    for (let c = 0; c < 3; c++) o[i + c] += (C[0][c] * f[i] + C[1][c] * f[i + 1] + C[2][c] * f[i + 2]) * s;
  }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').putImageData(out, W - w, 0);
  return (done[k] = cv.toDataURL('image/png'));
}
