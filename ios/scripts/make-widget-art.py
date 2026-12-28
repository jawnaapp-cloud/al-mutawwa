"""Draws the built-in background pictures of the widgets' "image" style (no photos, no people or animals):
night sky with crescent, desert dunes at sunset, arabesque star pattern, dawn horizon.

  python scripts/make-widget-art.py   -> native/ios/FawzIslam/Widgets/Art/fawz_bg_<name>.jpg (1000 x 1000)
                                       native/android/widgets/res/drawable-nodpi/fawz_wp_<kind>.png (picker previews)

iOS bundles them in the widget extension (scripts/wire-ios-targets.rb); Android copies them to
res/drawable-nodpi (scripts/patch-android-widgets.py). Deterministic: the same files every run.
"""
import math, pathlib, random
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'native' / 'ios' / 'FawzIslam' / 'Widgets' / 'Art'
S = 1000


def hexc(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def vgrad(stops, size=S):
    """Vertical gradient from [(pos 0..1, '#rrggbb'), ...]."""
    img = Image.new('RGB', (size, size))
    px = img.load()
    cols = [(p, hexc(c)) for p, c in stops]
    for y in range(size):
        t = y / (size - 1)
        for i in range(len(cols) - 1):
            if cols[i][0] <= t <= cols[i + 1][0]:
                a, b = cols[i], cols[i + 1]
                k = (t - a[0]) / max(1e-6, b[0] - a[0])
                c = tuple(round(a[1][j] + (b[1][j] - a[1][j]) * k) for j in range(3))
                break
        for x in range(size):
            px[x, y] = c
    return img


def glow(img, cx, cy, r, color, alpha):
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    c = hexc(color)
    steps = 40
    for i in range(steps, 0, -1):
        rr = r * i / steps
        a = int(alpha * (1 - i / steps) ** 1.6)
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=c + (a,))
    return Image.alpha_composite(img.convert('RGBA'), layer.filter(ImageFilter.GaussianBlur(r / 10)))


def noise(img, amount=5, seed=1):
    """Fine grain against gradient banding."""
    rnd = random.Random(seed)
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            n = rnd.randint(-amount, amount)
            p = px[x, y]
            px[x, y] = tuple(max(0, min(255, v + n)) for v in p[:3]) + ((p[3],) if len(p) == 4 else ())
    return img


def night():
    img = vgrad([(0, '#070d22'), (0.55, '#13234a'), (1, '#24305e')]).convert('RGBA')
    img = glow(img, 500, 1150, 700, '#5a6fb8', 120)
    rnd = random.Random(7)
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for _ in range(420):
        x, y = rnd.uniform(0, S), rnd.uniform(0, S * 0.9) ** 1.05
        r = rnd.choice([0.7, 0.9, 1.1, 1.4, 1.8, 2.4]) * (1.0 if y < 700 else 0.7)
        a = rnd.randint(90, 255)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 250, 235, a))
    soft = layer.filter(ImageFilter.GaussianBlur(2.5))
    img = Image.alpha_composite(img, soft)
    img = Image.alpha_composite(img, layer)
    moon = Image.new('RGBA', img.size, (0, 0, 0, 0))
    md = ImageDraw.Draw(moon)
    cx, cy, r = 760, 230, 110
    md.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 236, 190, 255))
    md.ellipse([cx - r + 52, cy - r - 30, cx + r + 52, cy + r - 30], fill=(0, 0, 0, 0))
    img = glow(img, cx - 30, cy + 20, 260, '#ffe7b0', 70)
    img = Image.alpha_composite(img, moon.filter(ImageFilter.GaussianBlur(1.2)))
    return noise(img.convert('RGB'), 3, 2)


def dunes():
    img = vgrad([(0, '#3b2152'), (0.35, '#b24f4f'), (0.62, '#f2a35e'), (1, '#f7d08a')]).convert('RGBA')
    img = glow(img, 330, 560, 330, '#fff1c2', 200)
    layers = [(600, 70, '#d98a4e', 0.006, 1.3), (680, 60, '#b8683c', 0.0045, 2.1), (770, 70, '#8d4a2d', 0.0035, 0.4),
              (870, 55, '#5e2f22', 0.005, 3.0)]
    for base, amp, col, f, ph in layers:
        layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        pts = [(x, base + amp * math.sin(x * f + ph) + amp * 0.45 * math.sin(x * f * 2.3 + ph * 1.7)) for x in range(0, S + 10, 10)]
        d.polygon(pts + [(S, S), (0, S)], fill=hexc(col) + (255,))
        img = Image.alpha_composite(img, layer.filter(ImageFilter.GaussianBlur(1.5)))
    return noise(img.convert('RGB'), 4, 3)


def star_points(cx, cy, r, inner):
    pts = []
    for i in range(16):
        a = math.pi / 8 * i - math.pi / 2
        rr = r if i % 2 == 0 else r * inner
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts


def arabesque():
    img = vgrad([(0, '#0b3b2e'), (1, '#04201a')]).convert('RGBA')
    img = glow(img, 820, 120, 520, '#1f7a5c', 150)
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    gold = hexc('#e3bd6b')
    step = 125
    for gy in range(-1, S // step + 2):
        for gx in range(-1, S // step + 2):
            cx, cy = gx * step + (step / 2 if gy % 2 else 0), gy * step * 0.866 * 1.15
            d.polygon(star_points(cx, cy, 52, 0.62), outline=gold + (70,), width=2)
            d.ellipse([cx - 20, cy - 20, cx + 20, cy + 20], outline=gold + (40,), width=2)
            sq = 36
            d.polygon([(cx - sq, cy), (cx, cy - sq), (cx + sq, cy), (cx, cy + sq)], outline=gold + (35,), width=1)
    img = Image.alpha_composite(img, layer.filter(ImageFilter.GaussianBlur(0.6)))
    return noise(img.convert('RGB'), 3, 4)


def dawn():
    img = vgrad([(0, '#14223f'), (0.45, '#3d4f7a'), (0.75, '#d6896b'), (1, '#f6c58c')]).convert('RGBA')
    img = glow(img, 500, 1000, 520, '#ffd9a0', 230)
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = [(x, 905 + 18 * math.sin(x * 0.004 + 0.8) + 9 * math.sin(x * 0.013)) for x in range(0, S + 10, 10)]
    d.polygon(pts + [(S, S), (0, S)], fill=hexc('#2a2031') + (255,))
    rnd = random.Random(11)
    for _ in range(90):
        x, y = rnd.uniform(0, S), rnd.uniform(0, 380)
        r = rnd.choice([0.7, 1.0, 1.3])
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 245, 230, rnd.randint(60, 180)))
    img = Image.alpha_composite(img, layer)
    return noise(img.convert('RGB'), 4, 5)


OUT.mkdir(parents=True, exist_ok=True)
for name, fn in [('night', night), ('dunes', dunes), ('arabesque', arabesque), ('dawn', dawn)]:
    p = OUT / f'fawz_bg_{name}.jpg'
    fn().save(p, 'JPEG', quality=84, optimize=True, progressive=False)
    print(p.name, p.stat().st_size // 1024, 'KB')


PREV = ROOT / 'native' / 'android' / 'widgets' / 'res' / 'drawable-nodpi'
GOLD, CREAM, MUTED = (227, 189, 107), (244, 241, 232), (244, 241, 232, 150)


def font(size, bold=True):
    from PIL import ImageFont
    for f in (['segoeuib.ttf', 'arialbd.ttf'] if bold else ['segoeui.ttf', 'arial.ttf']):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def card(w, h, light=False):
    im = vgrad([(0, '#0d4a37'), (1, '#06281e')], max(w, h)).resize((w, h)) if not light else Image.new('RGB', (w, h), (250, 248, 242))
    d = ImageDraw.Draw(im, 'RGBA')
    cx, cy, r = w - 40, 40, 110
    pts = []
    for i in range(16):
        a = math.pi / 8 * i - math.pi / 2
        rr = r if i % 2 == 0 else r * 0.63
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, outline=(217, 178, 95, 50), width=2)
    d.ellipse([cx - r * 0.5, cy - r * 0.5, cx + r * 0.5, cy + r * 0.5], outline=(217, 178, 95, 40), width=2)
    return im, d


def bar(d, x, y, w, h, color):
    d.rounded_rectangle([x, y, x + w, y + h], radius=h // 2, fill=color)


def arc(d, x, y, w, h, t=0.55):
    pts = []
    rr = h / 2 + w * w / (8 * h)
    half = math.asin(min(1, (w / 2) / rr))
    for i in range(41):
        ph = -half + 2 * half * i / 40
        pts.append((x + w / 2 + rr * math.sin(ph), y + rr - rr * math.cos(ph)))
    d.line(pts, fill=(244, 241, 232, 90), width=3)
    k = int(40 * t)
    d.line(pts[:k + 1], fill=GOLD + (255,), width=6)
    for i in range(5):
        px, py = pts[i * 10]
        d.ellipse([px - 7, py - 7, px + 7, py + 7], fill=GOLD + (255,) if i * 10 <= k else (244, 241, 232, 90))
    sx, sy = pts[k]
    d.ellipse([sx - 14, sy - 14, sx + 14, sy + 14], fill=(255, 227, 154, 255))


def previews():
    PREV.mkdir(parents=True, exist_ok=True)
    out = {}
    im, d = card(400, 400); bar(d, 34, 40, 120, 26, (255, 255, 255, 28)); d.text((34, 120), '12:15', font=font(64), fill=CREAM)
    d.text((34, 205), '01:23:45', font=font(46), fill=GOLD); arc(d, 34, 290, 332, 60); out['next'] = im
    im, d = card(640, 300); bar(d, 30, 30, 200, 24, (255, 255, 255, 60))
    for i, t in enumerate(['4:58', '6:12', '12:15', '3:38', '6:05', '7:20']):
        x = 24 + i * 100
        d.rounded_rectangle([x, 90, x + 88, 250], radius=18, fill=(255, 255, 255, 70 if i == 3 else 22))
        d.text((x + 10, 170), t, font=font(30), fill=GOLD if i == 3 else CREAM)
    out['day'] = im
    im, d = card(400, 400); bar(d, 34, 40, 140, 24, GOLD + (255,)); d.text((34, 100), '28', font=font(130), fill=CREAM)
    bar(d, 34, 270, 200, 26, (255, 255, 255, 120)); bar(d, 34, 330, 230, 18, (255, 255, 255, 60)); out['date'] = im
    for kind in ('ayah', 'hadith', 'dhikr'):
        im, d = card(640, 300); bar(d, 30, 30, 160, 22, GOLD + (255,))
        for i, wdt in enumerate([560, 520, 580, 300]):
            bar(d, 640 - 40 - wdt, 90 + i * 40, wdt, 18, (255, 255, 255, 110))
        bar(d, 30, 250, 180, 18, GOLD + (200,))
        if kind == 'dhikr':
            bar(d, 500, 240, 110, 38, (255, 255, 255, 50))
        out[kind] = im
    im, d = card(400, 400); bar(d, 110, 40, 180, 26, (255, 255, 255, 150))
    d.ellipse([90, 100, 310, 320], outline=(255, 255, 255, 40), width=14); d.arc([90, 100, 310, 320], -90, 120, fill=GOLD + (255,), width=14)
    d.text((158, 165), '21', font=font(70), fill=CREAM); bar(d, 130, 350, 140, 18, (255, 255, 255, 80)); out['tasbih'] = im
    im, d = card(400, 400); bar(d, 34, 40, 120, 24, GOLD + (255,))
    d.ellipse([34, 110, 214, 290], outline=(255, 255, 255, 40), width=12); d.arc([34, 110, 214, 290], -90, 60, fill=GOLD + (255,), width=12)
    d.text((80, 170), '42%', font=font(44), fill=CREAM); bar(d, 34, 330, 220, 26, (255, 255, 255, 120)); out['quran'] = im
    im, d = card(400, 400); bar(d, 34, 40, 120, 24, GOLD + (255,)); d.text((34, 110), '17', font=font(120), fill=CREAM)
    bar(d, 34, 280, 170, 18, (255, 255, 255, 100))
    for i in range(7):
        x = 34 + i * 40
        d.ellipse([x, 330, x + 24, 354], fill=GOLD + (255,) if i != 2 else (255, 255, 255, 50))
    out['streak'] = im
    def plain(w, h):
        im = Image.new('RGB', (w, h), (28, 28, 30))
        return im, ImageDraw.Draw(im, 'RGBA')
    im, d = plain(400, 400); bar(d, 250, 30, 110, 22, GOLD + (255,))
    for i, t in enumerate(['4:58', '6:13', '12:04', '3:21', '5:48', '7:02']):
        y = 75 + i * 52
        d.text((40, y), t, font=font(34), fill=GOLD if i == 3 else (255, 255, 255))
        bar(d, 250, y + 10, 110, 20, GOLD + (255,) if i == 3 else (255, 255, 255, 200))
    out['mday'] = im
    im, d = plain(400, 400); bar(d, 250, 34, 110, 22, GOLD + (255,)); bar(d, 170, 150, 190, 54, (255, 255, 255, 230))
    d.text((40, 225), '3:21', font=font(96), fill=GOLD); bar(d, 200, 345, 160, 18, (255, 255, 255, 120)); out['mnext'] = im
    im, d = plain(400, 400); bar(d, 250, 34, 110, 22, GOLD + (255,)); d.text((40, 110), '9', font=font(150), fill=(255, 255, 255))
    bar(d, 160, 290, 200, 30, (255, 255, 255, 230)); bar(d, 240, 340, 120, 18, (255, 255, 255, 120)); out['mdate'] = im
    im, d = plain(400, 400); bar(d, 260, 34, 100, 24, GOLD + (255,)); d.text((40, 110), '111', font=font(120), fill=(255, 255, 255))
    bar(d, 120, 285, 240, 24, (255, 255, 255, 220)); bar(d, 180, 335, 180, 18, (255, 255, 255, 120)); out['occasion'] = im
    for kind, im in out.items():
        p = PREV / f'fawz_wp_{kind}.png'
        mask = Image.new('L', im.size, 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width - 1, im.height - 1], radius=36, fill=255)
        rgba = im.convert('RGBA')
        rgba.putalpha(mask)
        rgba.save(p, 'PNG', optimize=True)
        print(p.name, p.stat().st_size // 1024, 'KB')


previews()
