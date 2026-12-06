"""Cut the knight out of its white studio background.

Reads client/public/art/knight.jpg (left unchanged) and writes
client/public/art/knight-cutout.png at the same size with an alpha channel.
Edge pixels are un-blended from white so no pale fringe shows on a dark page;
the faint watermark on the white ground is dropped with the background.
"""
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src, cv2.IMREAD_COLOR).astype(np.float32)
h, w = img.shape[:2]

# How far each pixel is from white (0 = white).
dist = (255 - img.min(axis=2)) / 255.0

# Core: clearly not white. Keep the large connected parts (figure, sword).
core = (dist > 0.3).astype(np.uint8)
n, labels, stats, _ = cv2.connectedComponentsWithStats(core, 8)
keep = np.zeros_like(core)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] > 1500:
        keep[labels == i] = 1
# Fill holes inside the figure (between arm and body there is real background,
# so only fill small enclosed holes).
inv = 1 - keep
n2, l2, s2, _ = cv2.connectedComponentsWithStats(inv, 4)
for i in range(1, n2):
    x, y, ww, hh, area = s2[i]
    touches = x == 0 or y == 0 or x + ww == w or y + hh == h
    hole = l2 == i
    # Fill holes inside the figure (bright highlights on the armour), but leave
    # enclosed pockets of studio background transparent: only those reach
    # pure white.
    if not touches and area < 1200 and dist[hole].min() >= 0.03:
        keep[hole] = 1

# The grey studio floor under the boot and cape is not part of the figure.
floor = np.zeros_like(keep)
floor[680:, :] = 1
keep[(floor == 1) & (dist < 0.55)] = 0

# Near the hem of the cape a small patch of grey cloth is cut off from the
# rest of the figure by a shadow line and would be dropped as an island; keep it.
hem = np.zeros((h, w), np.uint8)
hem[672:694, 484:510] = 1
keep[(hem == 1) & (dist > 0.3)] = 1

# Soft band around the core where the edge blends into white.
band = cv2.dilate(keep, np.ones((7, 7), np.uint8))
alpha = np.where(keep == 1, 1.0, np.clip((dist - 0.08) / 0.32, 0, 1) * band).astype(np.float32)
# Pull the edge in by a pixel: the outermost ring is mostly white light
# wrapped around the armour, which reads as a pale outline on a dark page.
alpha = np.minimum(alpha, cv2.erode(alpha, np.ones((3, 3), np.uint8)))
# Grey, unsaturated floor along the bottom edge (between the boot and the cape).
mx, mn = img.max(axis=2), img.min(axis=2)
grey_floor = (mx - mn < 0.16 * np.maximum(mx, 1)) & (mn > 78)
region = np.zeros_like(grey_floor)
region[672:, 370:458] = True  # the strip of floor between the boot and the cape
grey_floor &= region
alpha[grey_floor] = 0
alpha = cv2.GaussianBlur(alpha, (3, 3), 0.7)

# Un-blend from white: P = a*C + (1-a)*255  =>  C = (P - (1-a)*255) / a
a = np.clip(alpha, 1e-3, 1)[..., None]
color = np.clip((img - (1 - a) * 255) / a, 0, 255)

rgba = np.dstack([color, alpha[..., None] * 255]).astype(np.uint8)
cv2.imwrite(out, rgba)
print("ok", int((alpha > 0.5).sum()))
