"""Pre-render the film-grain tile used over every page.

Writes client/public/textures/grain.png: a 256x256 seamless tile of warm white
with random alpha. It replaces an SVG feTurbulence background, which Chrome
re-filtered on every frame of scrolling and halved the frame rate.
"""
import sys
import cv2
import numpy as np

rng = np.random.default_rng(7)
n = 256
# Fine grain plus a softer layer, both wrap-around so the tile is seamless.
fine = rng.random((n, n))
big = np.tile(rng.random((n, n)), (3, 3))
soft = cv2.GaussianBlur(big, (0, 0), 1.2)[n:2 * n, n:2 * n]
soft = (soft - soft.min()) / (soft.max() - soft.min())
a = np.clip(0.6 * fine + 0.4 * soft, 0, 1)
a = np.clip((a - 0.2) / 0.7, 0, 1) * 0.9
rgba = np.zeros((n, n, 4), np.uint8)
rgba[..., 0], rgba[..., 1], rgba[..., 2] = 217, 242, 255  # BGR for warm white (255, 242, 217)
rgba[..., 3] = (a * 255).astype(np.uint8)
cv2.imwrite(sys.argv[1], rgba)
print("ok")
