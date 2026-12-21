"""Recolour the hand-drawn bunting so every world gets several colours of its own palette.
Usage: python3 scripts/recolor_bunting.py   (writes public/blob/bunt-*.png)"""
import numpy as np, colorsys
from PIL import Image
from scipy import ndimage as ndi

PAL = {  # three colours per world; flags cycle A B C B A B C (like the original bunting)
  'italian':  ['#F4ECD8', '#2E8B57', '#D0242E'],
  'greek':    ['#F6F1E4', '#2F5DA8', '#86B0E3'],
  'disco':    ['#C9CCD8', '#8E1F33', '#3A3640'],
  'cafe':     ['#F1E3CC', '#B5733B', '#6E3A22'],
  'garden':   ['#F5E3A0', '#8BB080', '#E58FB0'],
  'wine':     ['#F6C9D8', '#E07FA9', '#C0272D'],
  'coquette': ['#F1E3C0', '#B8893A', '#2A1F1A'],
}
ORDER = [0, 1, 2, 1, 0, 1, 2]
hexrgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)

def recolor(src, dst, pal, by_hue):
    im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float)
    rgb = a[..., :3] / 255; mx = rgb.max(-1); mn = rgb.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1e-6)
    mask = (a[..., 3] > 200) & (sat > 0.10) & (mx > 0.35)
    mask = ndi.binary_opening(mask, iterations=2)
    lab, n = ndi.label(mask)
    sizes = ndi.sum(mask, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s > 0.002 * mask.size / 7]
    cx = {i: ndi.center_of_mass(mask, lab, i)[1] for i in keep}
    keep.sort(key=lambda i: cx[i])
    print(src.split('/')[-1], 'flags:', len(keep))
    out = a.copy()
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    core = np.isin(lab, keep)
    DIST, idx = ndi.distance_transform_edt(~core, return_indices=True)
    NL = lab[idx[0], idx[1]]
    Ls = {i: lum[lab == i].mean() for i in keep}
    hue = {i: colorsys.rgb_to_hsv(*(rgb[lab == i].mean(0)))[0] * 360 for i in keep}
    srt = sorted(Ls.values())
    lo, hi = srt[len(srt) // 3], srt[2 * len(srt) // 3]
    for k, i in enumerate(keep):
        m = (NL == i) & (DIST < 90) & (sat > 0.06) & (mx > 0.30) & (a[..., 3] > 0)
        if by_hue:  # original bunting: yellow -> A, pinks -> B, red -> C
            h = hue[i]; slot = 0 if 30 < h < 70 else (2 if (h > 345 or h < 12) and Ls[i] < 120 else 1)
        else:  # tonal bunting: light -> A, mid -> B, dark -> C
            slot = 0 if Ls[i] > hi else (2 if Ls[i] < lo else 1)
        print('  flag', k, round(hue[i]), round(Ls[i]), 'slot', slot)
        tgt = hexrgb(pal[slot])
        L = lum[lab == i].mean()
        r = np.clip(lum / max(L, 1), 0.55, 1.35)
        newc = np.clip(tgt[None, None, :] * r[..., None], 0, 255)
        # soften towards the target's own lightness so pale targets stay pale and dark ones dark
        w = np.clip((sat - 0.06) / 0.2, 0, 1)[..., None]
        out[..., :3] = np.where(m[..., None], out[..., :3] * (1 - w) + newc * w, out[..., :3])
    Image.fromarray(out.astype(np.uint8)).save(dst)

H = 'bc184ff2e33f0665a4f770661f0f33a9'
S = {'greek': 'c691e976c2a1072a7d898c9439ae850a', 'disco': '3f6da4865290b1f35c95c94c43cae516', 'cafe': '212e9f4db9262492727f9d0212f7b5a1',
     'garden': 'fc66d75bbc4b70eeaf8ceb387aa66af0', 'wine': '2efc7bc6d8709268d986cf6e06f89d16', 'coquette': '0404b6bfccb092cc55fcad95e6227476'}
for w, p in PAL.items():
    recolor(f'public/blob/{H}.png', f'public/blob/bunt-h-{w}.png', p, True)
    if w not in S: continue
    recolor(f'public/blob/{S[w]}.png', f'public/blob/bunt-s-{w}.png', p, False)

# the first flag of the step bunting is cut off by the image edge: erase it so no sliver peeks out below the header
import glob
for f in glob.glob('public/blob/bunt-s-*.png'):
    a = np.array(Image.open(f).convert('RGBA')); a[:, :902, 3] = 0; Image.fromarray(a).save(f)
