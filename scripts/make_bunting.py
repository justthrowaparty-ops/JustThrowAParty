"""Splits the hand-drawn bunting into its line drawing and a flag map, so src/lib/bunting.js can colour it with any three colours.
Usage: python3 scripts/make_bunting.py   (writes public/bunting-line.png and public/bunting-flags.png)"""
import numpy as np, colorsys
from PIL import Image
from scipy import ndimage as ndi
a = np.asarray(Image.open('public/blob/bc184ff2e33f0665a4f770661f0f33a9.png').convert('RGBA')).astype(float)
rgb = a[..., :3] / 255; mx = rgb.max(-1); mn = rgb.min(-1); sat = (mx - mn) / np.maximum(mx, 1e-6)
mask = ndi.binary_opening((a[..., 3] > 200) & (sat > .10) & (mx > .35), iterations=2)
lab, n = ndi.label(mask); sizes = ndi.sum(mask, lab, range(1, n + 1))
keep = [i + 1 for i, s in enumerate(sizes) if s > .002 * mask.size / 7]
lum = a[..., :3] @ np.array([.299, .587, .114])
core = np.isin(lab, keep); dist, idx = ndi.distance_transform_edt(~core, return_indices=True); near = lab[idx[0], idx[1]]
line = a.copy(); flags = np.zeros(a.shape[:2] + (3,))
for i in keep:
    h = colorsys.rgb_to_hsv(*rgb[lab == i].mean(0))[0] * 360; L = lum[lab == i].mean()
    slot = 0 if 30 < h < 70 else (2 if (h > 345 or h < 12) and L < 120 else 1)  # yellow, pink, red in the original
    m = (near == i) & (dist < 90) & (sat > .06) & (mx > .30) & (a[..., 3] > 0)
    w = np.where(m, np.clip((sat - .06) / .2, 0, 1), 0)
    flags[..., slot] += w * np.clip(lum / max(L, 1), .55, 1.35) / 1.35 * 255
    line[..., :3] *= (1 - w)[..., None]
ys, xs = np.nonzero(a[..., 3]); x0 = xs.min(); y1 = ys.max() + 1
Image.fromarray(line[:y1, x0:].round().astype('uint8')).save('public/bunting-line.png', optimize=True)
Image.fromarray(flags[:y1, x0:].round().clip(0, 255).astype('uint8')).save('public/bunting-flags.png', optimize=True)
print('flags', len(keep), 'cropped to', a.shape[1] - x0, y1)
