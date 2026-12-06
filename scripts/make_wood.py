"""Procedural aged-oak textures for the Toolkit cabinet.

oak-planks.jpg  vertical planks (doors, carcass, interior back)
oak-board.jpg   horizontal board (cornice, shelves, plinth, battens)
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1]
rng = np.random.default_rng(7)


def value_noise(h, w, cy, cx, seed):
    """Smooth value noise with cy x cx lattice cells over an h x w image."""
    r = np.random.default_rng(seed).random((cy + 2, cx + 2))
    ys = np.linspace(0, cy, h, endpoint=False)
    xs = np.linspace(0, cx, w, endpoint=False)
    y0 = ys.astype(int); x0 = xs.astype(int)
    fy = ys - y0; fx = xs - x0
    fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
    a = r[y0][:, x0]; b = r[y0][:, x0 + 1]; c = r[y0 + 1][:, x0]; d = r[y0 + 1][:, x0 + 1]
    fx = fx[None, :]; fy = fy[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(h, w, cy, cx, seed, octaves=5):
    out = np.zeros((h, w)); amp = 1; tot = 0
    for o in range(octaves):
        out += amp * value_noise(h, w, cy * 2 ** o, cx * 2 ** o, seed + o * 31)
        tot += amp; amp *= 0.5
    return out / tot


def planks(h, w, n_planks, seed):
    """Vertical-grain planks. Returns an RGB float image in 0..1."""
    rs = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    pw = w / n_planks
    plank = np.minimum((xx // pw).astype(int), n_planks - 1)
    lx = xx - plank * pw  # x within the plank

    warp = fbm(h, w, 3, 2, seed, 4) * 30 + fbm(h, w, 14, 8, seed + 5, 3) * 7

    # Flat-sawn figure: growth rings are the distance from the pith, which
    # lies some depth behind the board; where the depth is small the rings
    # rise into cathedral arches.
    centre = rs.uniform(0.3, 0.7, n_planks)[plank] * pw
    phase = rs.uniform(0, 6.28, n_planks)[plank]
    period = rs.uniform(0.7, 1.4, n_planks)[plank] * h
    depth = 150 + 38 * np.sin(yy / period * 6.28 + phase) + fbm(h, w, 2, 1, seed + 3, 3) * 50
    r = np.sqrt((lx - centre) ** 2 + depth ** 2) + warp
    freq = rs.uniform(0.13, 0.19, n_planks)[plank]
    t = r * freq

    # Knots: their own concentric rings, blended in, with the grain bent around.
    knots = []
    for _ in range(rs.integers(3, 6)):
        kx, ky = rs.uniform(0.06, 0.94) * w, rs.uniform(0.1, 0.9) * h
        rx, ry = rs.uniform(5, 9), rs.uniform(8, 14)
        knots.append((kx, ky, rx, ry))
        rk = np.sqrt(((xx - kx) / rx) ** 2 + ((yy - ky) / ry) ** 2)
        m = np.exp(-((rk / 3.2) ** 2))
        t = t * (1 - m) + (rk * 1.6 + t * 0.4) * m

    ring = t - np.floor(t)
    ring = 0.75 * ring ** 7 + 0.25 * ring ** 2  # thin dark latewood line, wide earlywood
    pores = fbm(h, w, 22, 520, seed + 9, 3)  # long, thin streaks along the grain
    pores = np.clip((pores - 0.5) * 2.6 + 0.5, 0, 1)
    figure = fbm(h, w, 2, 4, seed + 13, 3)  # broad colour drift

    tone = 0.5 * ring + 0.3 * pores + 0.32 * figure
    tone += rs.uniform(-0.12, 0.12, n_planks)[plank]  # each plank its own shade

    light = np.array([164, 113, 66]) / 255
    dark = np.array([46, 27, 14]) / 255
    k = np.clip(tone, 0, 1)[..., None]
    img = light * (1 - k) + dark * k

    # Knot cores: dark, ringed, slightly reddish.
    for kx, ky, rx, ry in knots:
        r = np.sqrt(((xx - kx) / rx) ** 2 + ((yy - ky) / ry) ** 2)
        core = np.clip(1.25 - r, 0, 1)[..., None]
        rings = (0.5 + 0.5 * np.sin(r * 9))[..., None]
        knot = np.array([40, 22, 12]) / 255 * (0.7 + 0.5 * rings)
        img = img * (1 - core) + knot * core
        halo = np.exp(-(r / 2.2) ** 2)[..., None] * 0.35
        img *= 1 - halo

    # Seams between planks: a dark gap with a lit and a shaded edge.
    seam = np.abs(lx - pw / 2) / (pw / 2)  # 1 at the plank edges
    edge = np.clip((seam - 0.985) / 0.015, 0, 1)[..., None]
    img *= 1 - 0.85 * edge
    lit = ((lx > 2) & (lx < 4)).astype(float)[..., None]
    shaded = ((lx > pw - 5) & (lx < pw - 2)).astype(float)[..., None]
    img = img * (1 + 0.25 * lit) * (1 - 0.35 * shaded)

    # Wear: rubbed, paler patches and darker grime toward the ends.
    wear = fbm(h, w, 3, 3, seed + 21, 3)
    img *= (0.86 + 0.28 * wear)[..., None]
    grime = np.clip(1 - np.minimum(yy, h - yy) / (h * 0.12), 0, 1)[..., None]
    img *= 1 - 0.3 * grime
    return np.clip(img, 0, 1), pw


def cracks_and_scratches(img, pw, seed, along="y"):
    """Draw checks (splits along the grain), and fine scratches."""
    rs = np.random.default_rng(seed)
    h, w = img.shape[:2]
    base = Image.fromarray((img * 255).astype(np.uint8))
    shade = Image.new("L", (w, h), 0)
    glint = Image.new("L", (w, h), 0)
    ds, dg = ImageDraw.Draw(shade), ImageDraw.Draw(glint)

    n = int((w if along == "y" else h) / 45)
    for _ in range(n):
        # Splits start at an end of a plank and run along the grain.
        length = rs.uniform(0.15, 0.6) * (h if along == "y" else w)
        if along == "y":
            x = rs.uniform(0, w); y = 0 if rs.random() < 0.5 else h; dy = 1 if y == 0 else -1
        else:
            y = rs.uniform(0, h); x = 0 if rs.random() < 0.5 else w; dx = 1 if x == 0 else -1
        pts = []
        steps = int(length / 6)
        for i in range(steps):
            frac = i / steps
            width = max(1.2, 7.0 * (1 - frac) ** 1.2)
            pts.append((x, y, width))
            if along == "y":
                y += 6 * dy; x += rs.normal(0, 0.9)
            else:
                x += 6 * dx; y += rs.normal(0, 0.9)
        for (x1, y1, wd), (x2, y2, _) in zip(pts, pts[1:]):
            ds.line([(x1, y1), (x2, y2)], fill=245, width=max(1, round(wd)))
            if along == "y":
                dg.line([(x1 + wd / 2 + 1, y1), (x2 + wd / 2 + 1, y2)], fill=120, width=2)
            else:
                dg.line([(x1, y1 + wd / 2 + 1), (x2, y2 + wd / 2 + 1)], fill=120, width=2)

    # Fine hairline checks in the middle of planks.
    for _ in range(n * 3):
        if along == "y":
            x, y = rs.uniform(0, w), rs.uniform(0, h); L = rs.uniform(30, 140)
            ds.line([(x, y), (x + rs.normal(0, 3), y + L)], fill=200, width=2)
        else:
            x, y = rs.uniform(0, w), rs.uniform(0, h); L = rs.uniform(30, 140)
            ds.line([(x, y), (x + L, y + rs.normal(0, 3))], fill=200, width=2)

    # Scratches and nicks at random angles.
    for _ in range(int(w * h / 9000)):
        x, y = rs.uniform(0, w), rs.uniform(0, h)
        a = rs.uniform(0, np.pi); L = rs.uniform(8, 60)
        dg.line([(x, y), (x + np.cos(a) * L, y + np.sin(a) * L)], fill=int(rs.uniform(60, 120)), width=2)
        ds.line([(x + 1.5, y + 1.5), (x + 1.5 + np.cos(a) * L, y + 1.5 + np.sin(a) * L)], fill=70, width=1)
    for _ in range(int(w * h / 40000)):
        x, y = rs.uniform(0, w), rs.uniform(0, h); r = rs.uniform(1.5, 4)
        ds.ellipse([x - r, y - r * 0.6, x + r, y + r * 0.6], fill=170)

    shade = np.asarray(shade.filter(ImageFilter.GaussianBlur(0.6))) / 255
    glint = np.asarray(glint.filter(ImageFilter.GaussianBlur(0.4))) / 255
    out = img * (1 - 0.9 * shade[..., None])
    out = out + (1 - out) * glint[..., None] * 0.55
    return np.clip(out, 0, 1)


def save(img, name, q=84):
    Image.fromarray((img * 255).astype(np.uint8)).save(f"{OUT}/{name}", quality=q, optimize=True, progressive=True)


# Planks: 8 planks across, so each door can show four of them.
p, pw = planks(1000, 1800, 8, 11)
p = cracks_and_scratches(p, pw, 4, "y")
save(p, "oak-planks.jpg")

# Board: a single long plank with horizontal grain.
b, _ = planks(1800, 220, 1, 23)
b = cracks_and_scratches(b, 220, 8, "y")
b = np.rot90(b)
save(np.ascontiguousarray(b), "oak-board.jpg")
print("ok")
