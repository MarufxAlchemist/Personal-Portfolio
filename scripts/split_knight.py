"""Split the knight cut-out into three layers so the sword can move.

Reads client/public/art/knight.jpg and knight-cutout.png (made by
cutout_knight.py) and writes, all at the original 707x736 size so they stack
exactly:

  knight-body.png   the figure without the sword (the arm behind the right
                    end of the crossguard is filled in)
  knight-sword.png  the sword alone, including the part of the grip hidden by
                    the fist (rebuilt from the visible grip)
  knight-hand.png   the gauntlet, drawn on top so the sword stays in the fist

The sword turns about the middle of the fist: x 109, y 150.
"""
import sys
import cv2
import numpy as np

art = sys.argv[1]
src = cv2.imread(f"{art}/knight.jpg", cv2.IMREAD_COLOR)
cut = cv2.imread(f"{art}/knight-cutout.png", cv2.IMREAD_UNCHANGED)
h, w = cut.shape[:2]
alpha = cut[..., 3]


def poly(points):
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.array(points, np.int32)], 1)
    return m


pommel = poly([(86, 26), (129, 26), (129, 64), (121, 66), (121, 119), (97, 119), (97, 66), (86, 64)])
lower_grip = poly([(97, 181), (119, 181), (119, 219), (97, 219)])
guard = poly([(36, 218), (142, 218), (142, 236), (36, 236)])
blade = poly([(84, 234), (128, 234), (127, 600), (122, 690), (106, 710), (92, 690), (87, 600)])
hidden_grip = poly([(98, 117), (120, 117), (120, 183), (98, 183)])
sword = (pommel | lower_grip | guard | blade) & (alpha > 0)

hand = poly([(68, 116), (96, 117), (122, 117), (146, 114), (168, 140), (168, 198), (124, 196), (121, 183), (96, 183), (72, 166)])

# --- Sword layer ---------------------------------------------------------
sw = np.zeros((h, w, 4), np.uint8)
sw[sword == 1, :3] = cut[sword == 1, :3]
sw[sword == 1, 3] = alpha[sword == 1]
# Rebuild the grip inside the fist by repeating the visible wrapped grip.
grip_rows = cut[66:117, 98:121]
for y in range(117, 184):
    row = grip_rows[(y - 117) % grip_rows.shape[0]]
    sw[y, 98:121, :3] = row[:, :3]
    sw[y, 98:121, 3] = np.where(row[:, 3] > 0, 255, 0)

# --- Body layer: remove the sword; fill the arm behind the crossguard -----
body = cut.copy()
body[sword == 1, 3] = 0
# The right half of the crossguard lay in front of the forearm. Where there is
# armour just above and just below the guard, fill the gap with the forearm.
gap = np.zeros((h, w), np.uint8)
for x in range(121, 143):
    if alpha[215, x] > 200 and alpha[238, x] > 200:
        gap[218:237, x] = 1
gap &= sword
fill = cv2.inpaint(src, cv2.dilate(gap, np.ones((3, 3), np.uint8)), 6, cv2.INPAINT_TELEA)
body[gap == 1, :3] = fill[gap == 1]
body[gap == 1, 3] = 255

# --- Hand layer ----------------------------------------------------------
hd = np.zeros((h, w, 4), np.uint8)
m = (hand == 1) & (alpha > 0) & (sword == 0)
hd[m] = cut[m]

for name, im in (("knight-body.png", body), ("knight-sword.png", sw), ("knight-hand.png", hd)):
    cv2.imwrite(f"{art}/{name}", im)
print("ok", int(sword.sum()), int(m.sum()), int(gap.sum()))
