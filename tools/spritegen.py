"""行走圖的共用基礎：形狀、色階、畫布、配件與企鵝。角色本體的畫法在 chibi.py。"""
import colorsys

import numpy as np
from PIL import Image, ImageDraw

W = 48
yy, xx = np.mgrid[0:W, 0:W]
CXD = np.abs(xx - 23.5)


# ---------- 基本形狀 ----------
def ell(cx, cy, rx, ry):
    return ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1.0


def rect(x0, y0, x1, y1):
    return (xx >= x0) & (xx <= x1) & (yy >= y0) & (yy <= y1)


def poly(pts):
    im = Image.new("L", (W, W), 0)
    ImageDraw.Draw(im).polygon([(float(x), float(y)) for x, y in pts], fill=1)
    return np.array(im, dtype=bool)


def sh(m, dx, dy):
    """把遮罩內容平移 (dx, dy)，空出來的地方補 False。"""
    out = np.zeros_like(m)
    ys0, ys1 = max(0, dy), min(W, W + dy)
    xs0, xs1 = max(0, dx), min(W, W + dx)
    out[ys0:ys1, xs0:xs1] = m[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx]
    return out


def shear(x0, x1, y0, y1, dx):
    """上緣在 x0..x1、往下逐漸偏移 dx 的斜長條。"""
    m = np.zeros((W, W), bool)
    n = max(1, y1 - y0)
    for y in range(y0, y1 + 1):
        off = int(round(dx * (y - y0) / n))
        m |= rect(x0 + off, y, x1 + off, y)
    return m


# ---------- 色階 ----------
def _hsv(h, s, v):
    r, g, b = colorsys.hsv_to_rgb(h % 1, min(1, max(0, s)), min(1, max(0, v)))
    return (int(round(r * 255)), int(round(g * 255)), int(round(b * 255)))


def _toward(h, t, amt):
    d = ((t - h + 0.5) % 1) - 0.5
    return (h + max(-amt, min(amt, d))) % 1


_ramps = {}


def ramp(c):
    """由底色產生 亮/底/暗/更暗/描邊 五階，暗部色相偏冷、亮部偏暖。"""
    c = tuple(c)
    if c in _ramps:
        return _ramps[c]
    h, s, v = colorsys.rgb_to_hsv(*[k / 255 for k in c])
    if s < 0.08:
        r = dict(hi=_hsv(0.12, 0.03, v + (1 - v) * 0.55), base=c,
                 sh=_hsv(0.64, 0.12 + 0.08 * (1 - v), v * 0.83),
                 sh2=_hsv(0.68, 0.22, v * 0.66), ln=_hsv(0.70, 0.30, v * 0.46))
    else:
        r = dict(hi=_hsv(_toward(h, 0.13, 0.05), s * 0.62, v + (1 - v) * 0.55), base=c,
                 sh=_hsv(_toward(h, 0.72, 0.035), s * 1.1 + 0.05, v * 0.82),
                 sh2=_hsv(_toward(h, 0.72, 0.06), s * 1.15 + 0.08, v * 0.63),
                 ln=_hsv(_toward(h, 0.72, 0.08), max(s * 1.1 + 0.10, 0.42), v * 0.46))
    _ramps[c] = r
    return r


def mix(a, b, t):
    return tuple(int(round(a[i] * (1 - t) + b[i] * t)) for i in range(3))


WHITE = (250, 250, 252)
GOLD = (255, 208, 70)


# ---------- 畫布 ----------
class Cv:
    def __init__(self):
        self.rgb = np.zeros((W, W, 3), np.uint8)
        self.ln = np.zeros((W, W, 3), np.uint8)
        self.a = np.zeros((W, W), bool)
        self.ox = 0
        self.oy = 0

    def part(self, m, color, shade=2, edge=True, hi=None):
        if self.ox or self.oy:
            m = sh(m, self.ox, self.oy)
            if hi is not None:
                hi = sh(hi, self.ox, self.oy)
        if not m.any():
            return
        R = ramp(color)
        self.rgb[m] = R["base"]
        if shade:
            inner = sh(m, -shade, 0) & sh(m, 0, -shade)
            self.rgb[m & ~inner] = R["sh"]
        if hi is not None:
            self.rgb[m & hi] = R["hi"]
        if edge:
            allin = sh(m, 1, 0) & sh(m, -1, 0) & sh(m, 0, 1) & sh(m, 0, -1)
            self.rgb[m & ~allin] = R["sh2"] if shade != 1 else R["sh"]
        self.a |= m
        self.ln[m] = R["ln"]

    def px(self, x, y, c, solid=False):
        x += self.ox
        y += self.oy
        if 0 <= x < W and 0 <= y < W and (solid or self.a[y, x]):
            self.rgb[y, x] = c
            if not self.a[y, x]:
                self.ln[y, x] = ramp(c)["ln"]
            self.a[y, x] = True

    def finish(self):
        allin = sh(self.a, 1, 0) & sh(self.a, -1, 0) & sh(self.a, 0, 1) & sh(self.a, 0, -1)
        sil = self.a & ~allin
        self.rgb[sil] = self.ln[sil]
        out = np.zeros((W, W, 4), np.uint8)
        out[..., :3] = self.rgb
        out[..., 3] = self.a * 255
        return Image.fromarray(out, "RGBA")


# ---------- 配件 ----------
def acc(cv, ch, view, step, layer):
    for a in ch.get("acc", []):
        name = a if isinstance(a, str) else a[0]
        col = None if isinstance(a, str) else a[1]
        f = ACC.get(name)
        if f:
            f(cv, ch, view, step, layer, col)


def a_ribbon(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or (220, 45, 60)
    if view == "side":
        cv.part(poly([(27, 7), (34, 2), (35, 11)]), col)
        cv.part(poly([(25, 7), (19, 3), (19, 10)]), col)
        cv.part(rect(24, 5, 27, 8), col, shade=1)
    else:
        cv.part(poly([(22, 7), (14, 2), (14, 11)]), col)
        cv.part(poly([(25, 7), (33, 2), (33, 11)]), col)
        cv.part(rect(22, 5, 25, 8), col, shade=1)


def a_bunny(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or WHITE
    inner = (255, 170, 185)
    keep = cv.oy
    if ch.get("bald"):
        cv.oy += 6
    _bunny(cv, view, col, inner)
    cv.oy = keep


def _bunny(cv, view, col, inner):
    if view == "side":
        cv.part(ell(28, 3.5, 2.4, 5.5), col, shade=1)
        cv.part(ell(22.5, 3.5, 2.4, 5.5), col, shade=1)
        for y in range(1, 6):
            cv.px(22, y, inner)
    else:
        for cx in (17.5, 29.5):
            cv.part(ell(cx, 3.5, 2.6, 5.5), col, shade=1)
            if view == "front":
                for y in range(1, 6):
                    cv.px(int(cx), y, inner)
                    cv.px(int(cx + 0.6), y, inner)


def a_cat(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or ch["hair"]["c"]
    inner = (255, 170, 185)
    if view == "side":
        cv.part(poly([(27, 7), (32, 1), (34, 10)]), col, shade=1)
        cv.part(poly([(16, 10), (19, 2), (24, 7)]), col, shade=1)
    else:
        cv.part(poly([(12, 13), (14, 2), (22, 7)]), col, shade=1)
        cv.part(poly([(35, 13), (33, 2), (25, 7)]), col, shade=1)
        if view == "front":
            for x, y in [(15, 6), (15, 7), (16, 7), (15, 8), (16, 8), (17, 8)]:
                cv.px(x, y, inner)
                cv.px(47 - x, y, inner)


def a_tail(cv, ch, view, step, layer, col):
    col = col or ch["hair"]["c"]
    s = step
    if view == "front" and layer == "behind":
        cv.part(poly([(29, 38), (34, 36), (37 + s, 30), (39 + s, 31), (37, 39), (31, 42)]), col, shade=1)
    elif view == "back" and layer == "top":
        cv.part(poly([(22, 38), (25, 38), (28 + s, 33), (31 + s, 28), (33 + s, 29), (30 + s, 36), (26, 42)]),
                col, shade=1)
    elif view == "side" and layer == "behind":
        cv.part(poly([(26, 37), (30, 36), (34 + s, 30), (37 + s, 31), (35, 38), (29, 41)]), col, shade=1)


def a_horns(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or (200, 50, 50)
    if view == "side":
        cv.part(poly([(18, 10), (16, 3), (21, 8)]), col, shade=1)
    else:
        cv.part(poly([(15, 10), (14, 3), (19, 8)]), col, shade=1)
        cv.part(poly([(32, 10), (33, 3), (28, 8)]), col, shade=1)


def a_crown(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or GOLD
    x0 = 22 if view == "side" else 21
    cv.part(rect(x0, 5, x0 + 5, 7), col, shade=1)
    for k in (0, 2, 3, 5):
        cv.px(x0 + k, 4, col, solid=True)
    for k in (0, 5):
        cv.px(x0 + k, 3, ramp(col)["hi"], solid=True)
    cv.px(x0 + 2, 6, (230, 60, 80))


def a_witch(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or (70, 50, 110)
    cx = 25 if view == "side" else 23.5
    cv.part(poly([(cx - 8, 9), (cx + 8, 9), (cx + 4, 2), (cx + 6, -3), (cx + 1, -1)]), col)
    cv.part(ell(cx, 10, 15.5, 3.2), col)
    for x in range(int(cx - 7), int(cx + 8)):
        cv.px(x, 8, GOLD)


def a_headdress(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or WHITE
    cx = 25 if view == "side" else 23.5
    cap = ell(cx, 17.5, 13.5, 12)
    m = cap & (yy >= 7) & (yy <= 9) & (np.abs(xx - cx) < 8)
    cv.part(m | (cap & (yy == 6) & (np.abs(xx - cx) < 8) & (xx % 2 == 0)), col, shade=0)


def a_glasses(cv, ch, view, step, layer, col):
    if layer != "face":
        return
    col = mix(col or (60, 60, 80), ch["skin"], 0.25)
    if view == "front":
        for x in list(range(15, 21)) + list(range(27, 33)):
            cv.px(x, 24, col)
        for y in (21, 22, 23):
            cv.px(15, y, col)
            cv.px(32, y, col)
        for x in range(21, 27):
            cv.px(x, 22, col)
    elif view == "side":
        for k in range(5):
            cv.px(13 + k, 24, col)
        for y in (21, 22, 23):
            cv.px(18, y, col)
        for x in range(19, 24):
            cv.px(x, 22, col)


def a_ahoge(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    c = ch["hair"]["c"]
    cx = 25 if view == "side" else 23
    for x, y in [(0, 6), (0, 5), (1, 4), (2, 3), (3, 3), (4, 4)]:
        cv.px(cx + x, y, c, solid=True)


def a_cape(cv, ch, view, step, layer, col):
    col = col or (170, 40, 50)
    oy = 1 if step else 0
    if view == "front" and layer == "behind":
        cv.part(poly([(17, 29 + oy), (30, 29 + oy), (34 + step, 43), (13 + step, 43)]), col)
    elif view == "back" and layer == "body":
        cv.part(poly([(17, 29 + oy), (30, 29 + oy), (34 + step, 43), (13 + step, 43)]), col)
        for x in (19, 24, 28):
            for y in range(33, 42):
                cv.px(x, y, ramp(col)["sh"])
    elif view == "side" and layer == "behind":
        cv.part(poly([(25, 29 + oy), (29, 29 + oy), (35 + step, 43), (27 + step, 43)]), col)


def a_scarf(cv, ch, view, step, layer, col):
    if layer != "body":
        return
    col = col or (220, 60, 60)
    oy = 1 if step else 0
    if view == "side":
        cv.part(rect(19, 28 + oy, 28, 30 + oy), col, shade=1)
        cv.part(rect(27, 30 + oy, 29, 35 + oy), col, shade=1)
    else:
        cv.part(rect(18, 28 + oy, 29, 30 + oy), col, shade=1)
        if view == "front":
            cv.part(rect(25, 30 + oy, 27, 35 + oy), col, shade=1)
        else:
            cv.part(rect(20, 30 + oy, 22, 35 + oy), col, shade=1)


def a_halo(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    cx = 25 if view == "side" else 23.5
    ring = ell(cx, 3, 7, 2.2) & ~ell(cx, 3, 5, 1.0)
    cv.part(ring, col or (255, 235, 120), shade=0, edge=False)


def a_wings(cv, ch, view, step, layer, col):
    col = col or WHITE
    f = 1 if step else 0
    if view in ("front",) and layer == "behind" or view == "back" and layer == "top":
        for sg in (-1, 1):
            cx = 23.5
            pts = [(cx + sg * 4, 31), (cx + sg * 14, 24 - f), (cx + sg * 17, 30), (cx + sg * 13, 33),
                   (cx + sg * 14, 37), (cx + sg * 9, 36), (cx + sg * 5, 36)]
            cv.part(poly(pts), col)
    elif view == "side" and layer == "behind":
        cv.part(poly([(26, 31), (36, 24 - f), (39, 30), (35, 33), (36, 37), (31, 36), (27, 36)]), col)


def a_demon_wings(cv, ch, view, step, layer, col):
    a_wings(cv, ch, view, step, layer, col or (90, 40, 110))


ACC = dict(ribbon=a_ribbon, bunny=a_bunny, cat=a_cat, tail=a_tail, horns=a_horns, crown=a_crown, witch=a_witch,
           headdress=a_headdress, glasses=a_glasses, ahoge=a_ahoge, cape=a_cape, scarf=a_scarf, halo=a_halo,
           wings=a_wings, dwings=a_demon_wings)


# ---------- 吉祥物 ----------
def draw_penguin(ch, d, f):
    step = (-1, 0, 1)[f]
    flip = {"right": "left", "downright": "downleft", "upright": "upleft"}
    if d in flip:
        return draw_penguin(ch, flip[d], f).transpose(Image.FLIP_LEFT_RIGHT)
    q = d in ("downleft", "upleft")           # 斜向：臉往左偏
    front = d in ("down", "downleft")
    fx = -3 if q else 0
    body = ch.get("body", (62, 74, 110))
    belly = WHITE
    beak = (255, 170, 50)
    dark = (30, 30, 50)
    cv = Cv()
    cv.ox = step if d != "left" else 0
    lift = lambda sg: 1 if step == sg else 0
    if d != "left":
        B = ell(23.5, 28, 12.5, 16.5)
        for sg, x0 in ((-1, 16), (1, 26)):
            x0 += -1 if q else 0
            cv.part(rect(x0, 44 - lift(sg), x0 + 5, 46 - lift(sg)), beak, shade=1)
        if q and not front:
            cv.part(rect(8, 23, 13, 25), beak, shade=1)
        for sg in (-1, 1):
            far = q and sg == (-1 if front else 1)
            cv.part(ell(23.5 + sg * (11.5 if far else 12.5), 30 + (1 if step == sg else 0), 2.8, 7.5), body,
                    shade=1)
        cv.part(B, body, hi=ell(18, 16, 4, 2.5))
        if front:
            cv.part(ell(23.5 + fx * 0.7, 32, 8.5 - (1 if q else 0), 11.5) & B, belly, edge=False)
            ex = (16, 24) if q else (19, 28)
            cv.part((ell(ex[0] + (0.5 if q else 0), 21, 2.9 if q else 3.4, 3.4) | ell(ex[1], 21, 3.4, 3.4)) & B,
                    belly, shade=0, edge=False)
            for x in ex:
                for y in (19, 20, 21):
                    cv.px(x, y, dark)
                cv.px(x, 19, WHITE)
            cv.part(rect(21 + fx - (1 if q else 0), 23, 26 + fx - (1 if q else 0), 25), beak, shade=1)
            for x in ((14, 26, 27) if q else (16, 17, 30, 31)):
                cv.px(x, 25, (255, 170, 180))
            if ch.get("bow"):
                for x, y in [(21, 28), (22, 28), (25, 28), (26, 28), (23, 28), (24, 28), (21, 29), (26, 29),
                             (21, 27), (26, 27)]:
                    cv.px(x + fx, y, ch["bow"])
        else:
            if q:
                cv.part(ell(13.5, 22, 2.6, 3.2) & B, belly, shade=0, edge=False)
                cv.px(13, 21, dark)
                cv.px(13, 22, dark)
            cv.part(poly([(21, 43), (26, 43), (23.5, 47)]) if not q else poly([(23, 43), (28, 43), (26.5, 47)]),
                    body, shade=0)
    else:
        b = 1 if step else 0
        cv.part(rect(17 - 2 * step, 44, 23 - 2 * step, 46), beak, shade=1)
        if step:
            cv.part(rect(21 + 2 * step, 43, 27 + 2 * step, 45), beak, shade=1)
        cv.oy = b
        cv.part(ell(24.5, 28, 11.5, 16.5), body, hi=ell(21, 16, 4, 2.5))
        cv.part(ell(17, 32, 6.5, 11) & ell(24.5, 28, 10.5, 15.5), belly, edge=False)
        cv.part(ell(17.5, 21, 3.4, 3.4) & ell(24.5, 28, 10.5, 15.5), belly, shade=0, edge=False)
        for y in (19, 20, 21):
            cv.px(17, y, (30, 30, 50))
        cv.px(17, 19, WHITE)
        cv.px(18, 20, (30, 30, 50))
        cv.part(rect(10, 23, 15, 25), beak, shade=1)
        cv.px(19, 25, (255, 170, 180))
        cv.px(20, 25, (255, 170, 180))
        cv.part(poly([(25, 25), (29, 27), (30 - step * 2, 38), (26 - step * 2, 38), (24, 30)]), body, shade=1)
        if ch.get("bow"):
            for x, y in [(15, 28), (16, 28), (17, 28), (16, 29), (16, 27)]:
                cv.px(x, y, ch["bow"])
    return cv.finish()
