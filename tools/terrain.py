"""Bake the three ink separations for the cover. Requires Pillow and NumPy."""
import numpy as np
from PIL import Image

W, H, D = 3200, 1100, 900
rng = np.random.default_rng(81)
x = np.linspace(0, 1, W, dtype=np.float32)
z = np.linspace(0, 1, D, dtype=np.float32)[:, None]


def noise(size):
    a = rng.standard_normal((D // size + 2, W // size + 2), dtype=np.float32)
    return np.asarray(Image.fromarray(a).resize((W, D), Image.Resampling.BICUBIC))


def ridge(name, profile, roughness, light, ambient):
    # Project slices of ridged fractal noise towards the viewer.
    elevations = np.interp(x, *zip(*profile)).astype('f')
    height = elevations + 650 * z ** 1.38
    for s in (256, 128, 64, 32, 16, 8, 4, 2):
        height += roughness * s ** .81 * (abs(noise(s)) - .6)
    slope = np.gradient(height, axis=1)
    depth = np.gradient(height, axis=0)
    # Grazing light, with a key falling into the valley from the right.
    normal = (slope * depth * .8 + .23 - depth * .32) / np.sqrt(1 + depth**2 * (1 + slope**2))
    snow = np.maximum(0, normal + .07) ** 1.3
    value = ambient + light * snow * np.maximum(0, 1 - z * 1.45)
    pixels = np.zeros((H, W), dtype='f')
    mask = np.zeros((H, W), dtype='uint8')
    edge = np.full(W, H)
    for j in reversed(range(D)):
        row = height[j].astype(int).clip(0, H)
        span = edge - row
        for k in range(span.max()):
            col = np.flatnonzero(span > k)
            pixels[row[col]+k, col] = value[j, col]
            mask[row[col]+k, col] = 255
        edge = np.minimum(row, edge)
    fade = np.clip((H - np.arange(H)[:, None] - 130) / 420, 0, 1)
    ink = np.clip(pixels * fade, 0, 1)
    dots = (ink > rng.random(ink.shape))
    grain = np.uint8((ink * .34 + dots * .66) * 237 + 10)
    rgba = Image.fromarray(grain).convert('RGBA')
    rgba.putalpha(Image.fromarray(mask))
    return rgba


divide = ridge('divide', [(0,320),(.18,310),(.36,462),(.46,395),(.51,450),(.59,341),
                 (.67,425),(.82,280),(1,270)], .48,.85,.24)
summit = ridge('summit', [(0,230),(.06,260),(.15,110),(.21,275),(.26,215),(.39,507),
                 (.52,629),(.68,431),(.77,226),(.8,293),(.91,66),(1,190)], .76,1.55,.065)
foothills = ridge('foothills', [(0,340),(.08,435),(.13,394),(.32,650),(.44,710),(.59,622),
                    (.76,584),(.95,324),(1,350)], .44,.4,.001)

# Omit hidden stippling, allowing for differential motion between layers.
for name, layer, front in [('divide',divide,summit), ('summit',summit,foothills),
                           ('foothills',foothills,None)]:
    if front:
        silhouette = np.asarray(front.getchannel('A')).argmax(axis=0)
        limit = np.lib.stride_tricks.sliding_window_view(
            np.pad(silhouette, 42, mode='edge'), 85).max(axis=1) + 32
        layer.putalpha(Image.fromarray(np.where(np.arange(H)[:,None] > limit,
                                                0, np.asarray(layer.getchannel('A')))))
    layer.save(name+'.webp', quality=85, method=6)
