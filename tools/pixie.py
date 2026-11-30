"""兩頭身／三頭身像素小人（只畫正面）。

畫法參考：大頭小身體、頭髮分成一坨一坨的髮束、帶紫的深色描邊（不同部位交界也描）、
又窄又高的眼睛、三階色塊狀明暗。角色資料沿用 characters.py 的格式。
"""
import numpy as np
from PIL import Image

from spritegen import W, WHITE, GOLD, ell, mix, poly, ramp, rect, sh, xx, yy

INK = (44, 30, 54)
CX = 23.5
D = np.abs(xx - CX)


def mir(m):
    return m[:, ::-1]


def both(m):
    return m | mir(m)


def line_of(c, t=0.72):
    return mix(ramp(c)["ln"], INK, t)


class G:
    """頭部座標轉換：頭的形狀都以兩頭身的座標寫，三頭身時縮小並上移。"""

    def __init__(self, heads, k, cy, by):
        self.heads, self.k, self.cy, self.by = heads, k, cy, by

    def x(self, x):
        return CX + (x - CX) * self.k

    def y(self, y):
        return self.cy + (y - 16) * self.k

    def E(self, cx, cy, rx, ry):
        return ell(self.x(cx), self.y(cy), rx * self.k, ry * self.k)

    def P(self, pts):
        return poly([(self.x(a), self.y(b)) for a, b in pts])

    def R(self, x0, y0, x1, y1):
        return rect(int(round(self.x(x0))), int(round(self.y(y0))), int(round(self.x(x1))), int(round(self.y(y1))))

    def hang(self, L):
        """把角色資料裡的垂下長度（y 座標）換成這個頭身的 y。"""
        return min(L + 2, 43) if self.heads == 2 else min(int(round(20 + (L - 26) * 0.85)), 40)


H2 = G(2, 1.0, 16, 20)
H3 = G(3, 0.62, 10.8, 12)


class Canvas:
    """每次 part() 是一個圖層；完成時在「上層蓋住下層」與外輪廓的交界畫深色線。"""

    def __init__(self):
        self.rgb = np.zeros((W, W, 3), np.uint8)
        self.ln = np.zeros((W, W, 3), np.uint8)
        self.z = np.zeros((W, W), np.int16)
        self.n = 0
        self.t = 0.72          # 描邊往深色靠的程度；衣服用較低的值，線條才不會太黑

    def part(self, m, col, line=None):
        self.n += 1
        self.rgb[m] = col
        self.z[m] = self.n
        self.ln[m] = line or line_of(col, self.t)
        self.cur = m
        self.col = col
        return m

    def tone(self, m, key):
        """在目前圖層內塗明暗：key 為 hi / sh / sh2 或直接給顏色。"""
        c = ramp(self.col)[key] if isinstance(key, str) else key
        self.rgb[m & self.cur & (self.z == self.n)] = c

    def px(self, x, y, c):
        if 0 <= x < W and 0 <= y < W and self.z[y, x]:
            self.rgb[y, x] = c

    def finish(self):
        # 先清掉突出的零散像素：四鄰只有一格（或沒有）相連的就去掉，做兩輪
        for _ in range(2):
            a = (self.z > 0).astype(np.int8)
            nb = sum(sh(a, dx, dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            self.z[(a > 0) & (nb <= 1)] = 0
        a = self.z > 0
        edge = np.zeros((W, W), bool)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nz = sh(self.z, dx, dy)
            edge |= a & (nz < self.z)
        self.rgb[edge] = self.ln[edge]
        out = np.zeros((W, W, 4), np.uint8)
        out[..., :3] = self.rgb
        out[..., 3] = a * 255
        return Image.fromarray(out, "RGBA")


# ---------- 頭髮 ----------
def bang_line(style, g):
    xi = np.arange(W)
    x = CX + (xi - CX) / g.k
    d = np.abs(x - CX)
    if style == "hime":
        l = np.where(np.abs(d - 3.5) < 0.6, 19, 20) + 1
    elif style == "parted":
        l = np.minimum(21, 15 + d * 1.0) + 1
    elif style == "swept":
        l = np.clip(22.5 - (x - 15) * 0.3, 17, 21) + 1
    elif style == "spiky":
        l = 20 + np.array([1, 2, 3, 2])[xi % 4]
    elif style == "open":
        l = np.minimum(19, 15 + d * 0.45) + 1
    else:
        l = np.select([d < 1, d < 2, d < 3, d < 4.6, d < 6.6], [22, 21, 20, 19, 20], 21) + 1
    return np.round(g.by + (l - 22) * g.k).astype(int)


def hair_shade(cv, c, g):
    R = ramp(c)
    k = g.k
    x = np.arange(W)
    yb = np.round(g.y(8.2) + 0.03 / k * (x - CX) ** 2).astype(int)[xx]
    if g.heads == 2:
        band = (yy == yb) | (yy == yb + 1) | ((yy == yb + 2) & (xx % 5 < 2))
    else:
        band = (yy == yb) | ((yy == yb + 1) & (xx % 4 < 2))
    band = band & (D < 10.5 * k) & ((xx + 2) % 6 != 0)
    cv.tone(band, "hi")
    cv.tone(band & (yy == yb) & (np.abs(D - 5 * k) < 1.2), mix(R["hi"], WHITE, 0.6))
    cv.tone((yy > g.y(15)) & (D > 9.5 * k), "sh")
    cv.tone((yy > g.y(21)) & (D > 11 * k), "sh2")


def back_hair(cv, h, g):
    L = h.get("back", 0)
    if not L:
        return
    c = h["c"]
    L = g.hang(L)
    X, top = g.x, g.y(14)
    m = both(poly([(X(9), top), (X(20), top), (X(20), L - 5), (X(17), L - 1), (X(15), L - 4), (X(12), L),
                   (X(9), L - 5), (X(8), max(top + 2, L - 12))]))
    m |= rect(int(round(X(18))), int(round(top)), int(round(X(29))), L - 6)
    cv.part(m, c)
    cv.tone(m, "sh")
    cv.tone(both((xx == int(round(X(14)))) & (yy > g.y(24))), "sh2")


def tail_shape(g, L):
    """一條往下漸細、略微外彎的髮束（畫在左側，右側用鏡射）。"""
    e, y0 = g.x(10.3), g.y(13)
    w = 1.0 if g.heads == 2 else 0.72
    Hh = L - y0
    return poly([(e + 1.5, y0), (e - 3.5 * w, y0 + 1), (e - 6.5 * w, y0 + 0.3 * Hh), (e - 6 * w, y0 + 0.62 * Hh),
                 (e - 3.6 * w, y0 + Hh), (e - 3 * w, y0 + 0.78 * Hh), (e - 1 * w, y0 + 0.88 * Hh),
                 (e - 0.3 * w, y0 + 0.5 * Hh), (e + 1, y0 + 0.3 * Hh)])


def tails(cv, h, g):
    ex = h.get("extra")
    c = h["c"]
    L = min(g.hang(h.get("tail", 34)), 40 if g.heads == 2 else 37)
    tie = h.get("tie", (230, 60, 70))
    ident = lambda m: m
    if ex in ("twin", "sidepony"):
        t = tail_shape(g, L)
        for f in ((ident, mir) if ex == "twin" else (mir,)):
            m = f(t)
            cv.part(m, c)
            cv.tone(m & ~f(sh(t, 2, -1)), "hi")
            cv.tone(m & ~f(sh(t, -2, 1)), "sh")
            cv.tone(m & f(sh(t, -1, 0)) & f(sh(t, 1, 0)) & f((xx + yy) % 5 == 0), "sh")
            cv.part(f(g.R(9, 12, 12, 15)), tie)
    elif ex == "pony":
        X, Y = g.x, g.y
        m = mir(poly([(X(7), Y(12)), (X(12), Y(14)), (X(11), L - 6), (X(8), L - 2), (X(4), L - 8), (X(4), Y(18))]))
        cv.part(m, c)
        cv.tone(m & ~sh(m, -2, 1), "sh")
        cv.tone(m & ~sh(m, 2, -1), "hi")
    elif ex == "buns":
        for f in (ident, mir):
            b0 = g.E(10, 7, 4.6, 4.4)
            m = f(b0)
            cv.part(m, c)
            cv.tone(m & ~f(sh(b0, 2, 2)), "hi")
            cv.tone(m & ~f(sh(b0, -2, -2)), "sh")
            if h.get("tie"):
                cv.part(f(g.R(10, 10, 13, 12)), h["tie"])


def head(cv, ch, g):
    h = ch["hair"]
    skin = ch["skin"]
    c = h["c"]
    R = ramp(c)
    k = g.k
    face = g.E(CX, 22, 9.6, 7.6) if g.heads == 2 else ell(CX, 15.0, 6.0, 5.3)
    cv.part(face, skin, line=mix(ramp(skin)["sh2"], INK, 0.45))
    cv.tone(face & ~sh(face, 0, -1) & (D < 7 * k), "sh")
    line = bang_line(h.get("bangs", "straight"), g)
    lock = min(h.get("lock", 28) + 1, 36 if g.heads == 2 else 31)   # 兩頭身座標；三頭身最長到下巴
    locky = g.y(lock)
    wide = h.get("lockw", 13) >= 14
    lx = 16 if wide else 15
    lxp = int(round(g.x(lx)))                      # 鬢髮蓋到的 x
    win = face & (yy > line[xx]) & (((xx > lxp) & (xx < 47 - lxp)) | (yy > min(locky, g.y(27))))
    cv.tone(win & (yy <= line[xx] + 1), "sh")
    face_details(cv, ch, g)

    cap = g.E(CX, 16, 13.2, 12.2)
    locks = both(g.P([(10, 16), (lx + 0.9, 16), (lx + 0.9, lock - 5), (lx - 1.5, lock), (lx - 3.5, lock - 1),
                      (10.3, lock - 6)])) if lock > 22 else np.zeros((W, W), bool)
    m = (cap & ~win) | locks
    if g.heads == 3:                               # 下巴兩側不留後腦的頭髮，免得像鬍子
        m &= ~((yy >= 18) & (xx > lxp) & (xx < 47 - lxp))
    if h.get("spikes"):
        for pts in ([(12, 20), (7, 17), (12, 13)], [(13, 12), (8, 7), (17, 8)], [(19, 6), (22, 0), (26, 5)],
                    [(12, 26), (8, 27), (11, 21)]):
            m |= both(g.P(pts))
    cv.part(m, c)
    hair_shade(cv, c, g)
    # 髮束之間的分線：從瀏海凹處往上
    sep = line_of(c, 0.25)
    up = 3 if g.heads == 2 else 2
    for x in range(lxp + 1, 47 - lxp):
        if line[x] < line[x - 1] and line[x] <= line[x + 1] or line[x] < line[x + 1] and line[x] <= line[x - 1]:
            for y in range(line[x] - up, line[x] + 1):
                cv.px(x, y, R["sh2"])
    for sx in (lxp, 47 - lxp):
        for y in range(int(round(g.y(16))), int(round(min(locky - 3 * k, g.y(27))))):
            cv.px(sx, y, sep)
    cv.tone(locks & (yy > locky - 4 * k), "sh")


def face3(cv, ch):
    """三頭身的臉：2x3 的眼睛。"""
    skin = ch["skin"]
    eyes = ch.get("eyes", (90, 60, 40))
    if not isinstance(eyes[0], (tuple, list)):
        eyes = (eyes, eyes)
    style = ch.get("eye_style", "normal")
    lash = (52, 34, 52)
    for x0, xo, ec in ((20, 19, eyes[0]), (26, 28, eyes[1])):
        E = ramp(tuple(ec))
        if style == "closed":
            for x in (x0, x0 + 1, xo):
                cv.px(x, 15, lash)
        elif style == "happy":
            lo, hi_ = min(x0, xo), max(x0 + 1, xo)
            cv.px(lo, 15, lash)
            cv.px(lo + 1, 14, lash)
            cv.px(hi_, 15, lash)
        elif style == "dot":
            for y in (14, 15):
                cv.px(x0, y, (40, 34, 52))
                cv.px(x0 + 1, y, (40, 34, 52))
        else:
            for x in (x0, x0 + 1, xo):
                cv.px(x, 13, lash)
            if style == "sharp":
                cv.px(xo, 12, lash)
            for r, key in enumerate(("sh2", "base", "hi")):
                cv.px(x0, 14 + r, E[key])
                cv.px(x0 + 1, 14 + r, E[key])
            cv.px(x0, 14, WHITE)
    if ch.get("blush", True):
        bl = mix(skin, (255, 105, 130), 0.45)
        for x in (19, 20, 27, 28):
            cv.px(x, 17, bl)
    mc = mix(ramp(skin)["sh2"], (190, 60, 70), 0.5)
    mouth = ch.get("mouth", "smile")
    if mouth == "open":
        cv.px(23, 18, (170, 56, 70))
        cv.px(24, 18, (170, 56, 70))
    elif mouth == "cat":
        for x, y in ((22, 18), (23, 19), (24, 18), (25, 19)):
            cv.px(x, y, mc)
    else:
        cv.px(23, 18, mc)
        if mouth != "dot":
            cv.px(24, 18, mc)


def face_details(cv, ch, g=H2):
    if g.heads == 3:
        return face3(cv, ch)
    skin = ch["skin"]
    eyes = ch.get("eyes", (90, 60, 40))
    if not isinstance(eyes[0], (tuple, list)):
        eyes = (eyes, eyes)
    style = ch.get("eye_style", "normal")
    lash = (52, 34, 52)
    y0 = 22
    for x0, ec, out in ((17, eyes[0], -1), (28, eyes[1], 1)):
        E = ramp(tuple(ec))
        xo = x0 if out < 0 else x0 + 2             # 外側那一欄
        if style == "closed":
            for k in range(3):
                cv.px(x0 + k, y0 + 2, lash)
            cv.px(xo + out, y0 + 1, lash)
        elif style == "happy":
            for k, dy in enumerate((2, 1, 2)):
                cv.px(x0 + k, y0 + dy, lash)
        elif style == "dot":
            for k in (0, 1):
                for dy in (1, 2, 3):
                    cv.px(x0 + k + (0 if out < 0 else 1), y0 + dy, (40, 34, 52))
        else:
            # 3x5 的高眼睛：深色上睫毛、往下漸亮的虹膜、左上白色高光
            for k in range(3):
                cv.px(x0 + k, y0 - 1, lash)
            cv.px(xo + out, y0 + (-2 if style == "sharp" else 0), lash)
            cv.px(xo, y0, lash)
            rows = ((E["ln"], E["sh2"], E["sh2"]), (E["sh2"], E["sh"], E["sh"]), (E["sh"], E["base"], E["base"]),
                    (E["base"], E["hi"], E["hi"]))
            for r, row in enumerate(rows):
                for k, col in enumerate(row if out < 0 else row[::-1]):
                    cv.px(x0 + k, y0 + r, col)
            cv.px(xo, y0, lash)
            cv.px(x0 + (1 if out < 0 else 0), y0, WHITE)
            cv.px(x0 + (1 if out < 0 else 0), y0 + 1, mix(E["hi"], WHITE, 0.6))
    if ch.get("blush", True):
        bl = mix(skin, (255, 105, 130), 0.5)
        for x in (15, 16, 31, 32):
            cv.px(x, 26, bl)
        for x in (16, 31):
            cv.px(x, 25, mix(skin, (255, 105, 130), 0.25))
    mc = mix(ramp(skin)["sh2"], (190, 60, 70), 0.5)
    mouth = ch.get("mouth", "smile")
    if mouth == "open":
        for x in (23, 24):
            cv.px(x, 27, (170, 56, 70))
            cv.px(x, 28, (240, 140, 140))
    elif mouth == "cat":
        for x, y in ((22, 27), (23, 28), (24, 27), (25, 28)):
            cv.px(x, y, mc)
    else:
        cv.px(23, 27, mc)
        if mouth != "dot":
            cv.px(24, 27, mc)


# ---------- 身體 ----------
def body2(cv, ch):
    o = ch["outfit"]
    skin = ch["skin"]
    kind = o["top"]
    tc, ac, bc = o["tc"], o.get("ac", WHITE), o.get("bc", o["tc"])
    bottom = o.get("bottom", "skirt")
    socks, sc = o.get("socks"), o.get("sc", WHITE)
    shoes = o.get("shoes", (70, 50, 45))
    tie = o.get("tie")
    slc = o.get("slc", tc)
    sleeve = o.get("sleeve", "long")
    pants = bottom in ("pants", "shorts")

    # 腿與鞋
    leg = both(rect(20, 38, 22, 43))
    if bottom == "pants":
        cv.part(leg, bc)
    else:
        cv.part(leg, skin)
        if socks:
            top = {"ankle": 43, "knee": 41, "tights": 38}[socks]
            cv.part(leg & (yy >= top), sc)
    cv.part(both(rect(19, 44, 22, 45)), shoes)
    cv.tone(both(rect(20, 44, 20, 44)), "hi")

    # 手臂（往外張開的小短手）
    arm = poly([(20.5, 29.5), (18, 29.5), (13, 34.2), (14.6, 36.6), (20.5, 33)])
    hand = ell(13.6, 36, 1.7, 1.7)
    for f in ((lambda m: m), mir):
        cv.part(f(hand), skin)
        if sleeve == "short":
            cv.part(f(arm), skin)
            cv.part(f(arm & (yy <= 32)), slc)
        elif sleeve == "wide":
            cv.part(f(poly([(20.5, 29.5), (18, 29.5), (11.5, 33.5), (12.5, 38.5), (17, 37), (20.5, 33)])), slc)
        else:
            cv.part(f(arm), slc)
        cv.tone(f(sh(arm, 0, 2)), "sh")

    # 下半身
    if pants:
        hip = rect(19, 35, 28, 37 if bottom == "pants" else 39)
        cv.part(hip, bc)
        cv.tone(rect(23, 36, 24, 39), "sh")
    else:
        hem = 44 if bottom == "long" else 41
        k = 0.5 if bottom == "long" else 0.62
        S = (yy >= 33) & (yy <= hem) & (D <= 4.6 + (yy - 33) * k) & ~((yy == hem) & (D > 3.6 + (yy - 33) * k))
        cv.part(S, bc)
        cv.tone(S & (xx % 4 == 1) & (yy >= 36), "sh")
        cv.tone(S & (D > 3.2 + (yy - 33) * k) & (xx > CX), "sh")
        if o.get("hemline"):
            cv.tone(S & (yy == hem - 1), tuple(o["hemline"]))

    # 上衣
    T = rect(20, 29, 27, 34 if not pants else 35)
    cv.part(T, tc)
    cv.tone(T & (xx >= 27), "sh")
    P = lambda pts, c: [cv.px(x, y, c) for x, y in pts]
    if kind == "sailor":
        cv.part(both(poly([(19.5, 28.5), (23.6, 28.5), (23.6, 32.5), (19.5, 30.5)])), ac)
        P([(23, 29), (24, 29), (23, 30), (24, 30)], skin)
        t = tie or (220, 50, 60)
        P([(22, 32), (23, 32), (24, 32), (25, 32), (23, 33), (24, 33), (23, 34)], t)
    elif kind in ("blazer", "cardigan", "coat", "shirt"):
        shirt = o.get("shirt", WHITE)
        P([(22, 29), (23, 29), (24, 29), (25, 29), (23, 30), (24, 30), (23, 31), (24, 31)], shirt)
        if tie:
            if o.get("bow"):
                P([(21, 30), (22, 30), (25, 30), (26, 30), (22, 31), (25, 31)], tie)
                P([(23, 30), (24, 30)], ramp(tuple(tie))["sh2"])
            else:
                P([(23, 30), (23, 31), (23, 32), (24, 30), (24, 31), (24, 32)], tie)
        if kind == "blazer":
            P([(24, 33)], GOLD)
        if kind == "coat":
            cv.part(both(rect(19, 35, 21, 39)), tc)
    elif kind == "gakuran":
        P([(22, 29), (23, 29), (24, 29), (25, 29)], WHITE)
        P([(24, 31), (24, 33)], GOLD)
    elif kind == "tee":
        P([(x, 29) for x in range(21, 27)], ac)
    elif kind == "hoodie":
        cv.part(both(poly([(19, 28.5), (23.6, 28.5), (23.6, 31), (20, 31.5)])), tc)
        P([(22, 32), (25, 32), (22, 33), (25, 33)], WHITE)
    elif kind == "kimono":
        P([(23, 29), (24, 29), (24, 30)], skin)
        P([(21, 29), (22, 30), (23, 31), (24, 32), (26, 29), (25, 30), (25, 31)], ac)
        cv.part(rect(20, 33, 27, 34), ac)
    elif kind == "maid":
        ap = (D < 3.2) & (yy >= 31) & (yy <= 40)
        cv.part(ap | ((D < 4.6) & (yy >= 36) & (yy <= 40)), WHITE)
        cv.tone((yy == 40), "sh")
        t = tie or (220, 50, 60)
        P([(22, 29), (23, 29), (24, 29), (25, 29), (23, 30), (24, 30)], t)
    elif kind == "armor":
        cv.tone(rect(21, 30, 23, 31), "hi")
        cv.part(rect(20, 34, 27, 35), (120, 80, 50))
        cv.part(both(ell(19, 30.5, 2.4, 2.2)), tc)
    elif kind == "robe":
        P([(23, 29), (24, 29)], skin)
        cv.part(rect(20, 33, 27, 33), ac)


def body3(cv, ch):
    """三頭身的身體：肩膀到腳共 25 格，手臂自然下垂。"""
    o = ch["outfit"]
    skin = ch["skin"]
    kind = o["top"]
    tc, ac, bc = o["tc"], o.get("ac", WHITE), o.get("bc", o["tc"])
    bottom = o.get("bottom", "skirt")
    socks, sc = o.get("socks"), o.get("sc", WHITE)
    shoes = o.get("shoes", (70, 50, 45))
    tie = o.get("tie")
    slc = o.get("slc", tc)
    sleeve = o.get("sleeve", "long")
    pants = bottom in ("pants", "shorts")
    ident = lambda m: m

    cv.t = 0.5
    leg = both(rect(20, 33, 22, 43))
    if bottom == "pants":
        cv.part(leg, bc)
    else:
        cv.part(leg, skin)
        if socks:
            cv.part(leg & (yy >= {"ankle": 41, "knee": 39, "tights": 33}[socks]), sc)
    cv.part(both(rect(19, 43, 22, 45)) & ~both(rect(19, 43, 19, 43)), shoes)
    cv.tone(both(rect(20, 43, 21, 43)), "hi")

    # 手臂：細細的、略往外張；短袖是肩膀上的泡泡袖，寬袖是往袖口張開的喇叭形
    arm = poly([(19.5, 21.3), (17.4, 21.5), (14.5, 29.6), (16.9, 30.6), (19.5, 25.5)])
    bell = poly([(19.5, 21.3), (17.4, 21.5), (14.3, 25.5), (13.4, 30.6), (18.4, 30.6), (19.5, 26)])
    hand = ell(15.7, 30.9, 1.5, 1.5)
    for f in (ident, mir):
        cv.part(f(hand if sleeve != "wide" else ell(16.2, 31.6, 1.5, 1.4)), skin)
        if sleeve == "short":
            cv.part(f(arm), skin)
            cv.part(f(ell(17.7, 23.2, 2.5, 2.4)), slc)
            cv.tone(f(ell(17.7, 23.2, 2.5, 2.4)) & (yy >= 24), "sh")
        elif sleeve == "wide":
            cv.part(f(bell), slc)
            cv.tone(f(bell & (yy >= 29)), "sh")
            cv.tone(f(bell & (xx == 16) & (yy >= 25) & (yy < 29)), "sh")
        else:
            cv.part(f(arm), slc)
            cv.tone(f(arm & (yy >= 28)), "sh")
            if o.get("cuff", True) and slc != WHITE:
                cv.tone(f(arm & (yy == 29)), "hi")

    if pants:
        hip = (yy >= 28) & (yy <= (34 if bottom == "pants" else 37)) & (D <= 4.2)
        cv.part(hip, bc)
        cv.tone(rect(23, 33, 24, 37), "sh")
    else:
        hem = 42 if bottom == "long" else 36
        kk = 0.3 if bottom == "long" else 0.5
        wid = 4.0 + (yy - 28) * kk
        S = (yy >= 28) & (yy <= hem) & (D <= wid) & ~((yy == hem) & (D > wid - 1))
        cv.part(S, bc)
        # 百褶：由腰往裙擺散開的暗線，最右側整片偏暗
        for j in (-2, -1, 0, 1, 2):
            px_ = np.round(CX + j * wid / 2.6).astype(int)
            cv.tone(S & (xx == px_) & (yy >= 30), "sh")
        cv.tone(S & (D > wid - 1.6) & (xx > CX), "sh")
        cv.tone(S & (yy == 28), "sh")
        if o.get("hemline"):
            cv.tone(S & (yy == hem - 1), tuple(o["hemline"]))

    # 上衣：肩寬、往腰收
    tw = 4.9 - np.clip((yy - 23) * 0.3, 0, 1)
    T = (yy >= 21) & (yy <= (30 if pants else 28)) & (D <= tw) & ~both(rect(19, 21, 19, 21))
    cv.part(T, tc)
    cv.tone(T & (D > tw - 1.2) & (xx > CX), "sh")
    cv.tone(T & (yy == (30 if pants else 28)), "sh")
    P = lambda pts, c: [cv.px(x, y, c) for x, y in pts]
    row = lambda y, x0, x1: [(x, y) for x in range(x0, x1 + 1)]
    if kind == "sailor":
        col_ = both(poly([(17.8, 20.6), (23.6, 20.6), (23.6, 24.8), (21, 23.6), (17.8, 23.8)]))
        cv.part(col_, ac)
        cv.tone(col_ & ~sh(col_, 0, -1) & (D > 1.5), "sh")
        P(row(21, 23, 24) + row(22, 23, 24), skin)
        t = tie or (220, 50, 60)
        bow_ = both(poly([(23.5, 25.2), (20.4, 23.8), (20.4, 27.2)]))
        cv.part(bow_ | rect(23, 24, 24, 26), t)
        cv.tone(rect(23, 24, 24, 26), "sh2")
        cv.tone(bow_ & (yy >= 26), "sh")
        P([(22, 27), (22, 28), (25, 27), (25, 28)], ramp(tuple(t))["sh"])
    elif kind in ("blazer", "cardigan", "coat", "shirt"):
        shirt = o.get("shirt", WHITE)
        P(row(21, 21, 26) + row(22, 22, 25) + row(23, 22, 25) + row(24, 23, 24) + row(25, 23, 24), shirt)
        if tie:
            if o.get("bow"):
                P([(21, 22), (22, 22), (25, 22), (26, 22), (21, 23), (22, 23), (25, 23), (26, 23)], tie)
                P([(23, 22), (24, 22), (23, 23), (24, 23)], ramp(tuple(tie))["sh2"])
            else:
                P(row(22, 23, 24) + row(23, 23, 24) + row(24, 23, 24) + row(25, 23, 24) + [(23, 26)], tie)
        if kind == "blazer":
            P([(24, 26), (24, 28)], GOLD)
            P([(21, 23), (22, 24), (26, 23), (25, 24)], ramp(tc)["sh2"])
        elif kind == "cardigan":
            P([(23, y) for y in range(26, 29)], ramp(tc)["sh2"])
        elif kind == "coat":
            cv.part((yy >= 28) & (yy <= 37) & (D <= 5.2) & (D >= 1), tc)
            cv.tone(xx >= 27, "sh")
    elif kind == "gakuran":
        P(row(21, 22, 25), WHITE)
        P([(24, 23), (24, 25), (24, 27)], GOLD)
    elif kind == "tee":
        P(row(21, 21, 26), ac)
        P(row(22, 23, 24), skin)
    elif kind == "hoodie":
        cv.part(both(poly([(18.6, 20.6), (23.6, 20.6), (23.6, 23.5), (19.5, 24)])), tc)
        P([(22, 24), (22, 25), (25, 24), (25, 25)], WHITE)
        cv.tone(rect(21, 26, 26, 28), "sh")
    elif kind == "kimono":
        P(row(21, 22, 25) + row(22, 23, 24), skin)
        P([(20, 21), (21, 22), (22, 23), (23, 24), (24, 25), (27, 21), (26, 22), (25, 23), (24, 24)], ac)
        cv.part(rect(20, 25, 27, 27), ac)
        cv.tone(rect(20, 27, 27, 27), "sh")
    elif kind == "maid":
        ap = ((D < 3.4) & (yy >= 23) & (yy <= 35)) | ((D < 5.6) & (yy >= 30) & (yy <= 35))
        cv.part(ap, WHITE)
        cv.tone(yy == 35, "sh")
        t = tie or (220, 50, 60)
        P(row(21, 22, 25) + row(22, 23, 24), t)
    elif kind == "armor":
        cv.tone(rect(20, 22, 23, 24), "hi")
        cv.part(rect(20, 27, 27, 28), (120, 80, 50))
        cv.part(both(ell(18.4, 22.6, 2.7, 2.5)), tc)
        cv.tone(both(ell(17.8, 22, 1.2, 1)), "hi")
    elif kind == "robe":
        P(row(21, 23, 24) + row(22, 23, 24), skin)
        cv.part(rect(20, 26, 27, 27), ac)
    cv.t = 0.72


# ---------- 配件 ----------
def acc_top(cv, ch, g=H2):
    h = ch["hair"]
    k = g.k
    ident = lambda m: m
    for a in ch.get("acc", []):
        name, col = (a, None) if isinstance(a, str) else a
        col = tuple(col) if col else None
        if name in ("ribbon", "bow"):
            c = col or (220, 45, 60)
            w, t = (9, 5) if name == "ribbon" else (6, 3.5)
            wing = g.P([(CX - 1, 6), (CX - w, 6 - t), (CX - w - 1, 6), (CX - w, 6 + t)])
            for f in (ident, mir):
                m = cv.part(f(wing), c)
                cv.tone(m & (yy <= g.y(5)), "hi")
                cv.tone(m & (yy >= g.y(8)), "sh")
            cv.part(g.R(22, 4, 25, 8), c)
            cv.tone(yy >= g.y(7), "sh")
        elif name == "bunny":
            for f in (ident, mir):
                cv.part(f(g.E(16.5, 3.5, 2.8, 6)), col or WHITE)
                cv.tone(f(g.R(16, 1, 17, 6)), (255, 170, 185))
        elif name == "cat":
            for f in (ident, mir):
                cv.part(f(g.P([(11, 12), (12, 2), (20, 6)])), col or tuple(h["c"]))
                cv.tone(f(g.P([(13, 9), (13.5, 5), (17, 7)])), (255, 170, 185))
        elif name == "horns":
            for f in (ident, mir):
                cv.part(f(g.P([(14, 9), (12, 1), (18, 6)])), col or (200, 50, 50))
                cv.tone(f(g.P([(13.5, 6), (12.5, 2), (15, 5)])), "hi")
        elif name == "crown":
            cv.part(g.R(21, 3, 26, 5) | g.R(21, 1, 21, 2) | g.R(26, 1, 26, 2) | g.R(23, 2, 24, 2), col or GOLD)
            cv.px(23, int(round(g.y(4))), (230, 60, 80))
        elif name == "ahoge":
            cv.part(g.P([(23, 6), (22, 2), (26, 0), (28, 2), (25, 3)]), tuple(h["c"]))
        elif name == "headdress":
            cap = g.E(CX, 16, 13.2, 12.2)
            y0, y1 = int(round(g.y(5))), int(round(g.y(8)))
            cv.part(cap & (yy >= y0) & (yy <= y1) & (D < 8 * k) & ~((yy == y0) & (xx % 3 == 0)), col or WHITE)
        elif name == "halo":
            cv.part(g.E(CX, 2, 7, 2.2) & ~g.E(CX, 2, 4.6, 0.9), col or (255, 235, 120))
        elif name == "glasses":
            c = col or (70, 60, 96)
            if g.heads == 2:
                pts = [(x, 26) for x in list(range(16, 21)) + list(range(27, 32))]
                pts += [(x, 24) for x in range(21, 27)] + [(x, 25) for x in (16, 20, 27, 31)]
            else:
                pts = [(x, 17) for x in (19, 20, 21, 26, 27, 28)] + [(x, 15) for x in (22, 23, 24, 25, 18, 29)]
            for x, y in pts:
                cv.px(x, y, c)
        elif name == "hairties" and g.heads == 3:
            for x in (16, 17, 18, 29, 30, 31):
                cv.px(x, 16, WHITE)
                cv.px(x, 17, col or (220, 50, 60))
        elif name == "hairties":
            for f in (ident, mir):
                cv.part(f(g.R(11, 23, 15, 25)), WHITE)
                cv.tone(f(yy == int(round(g.y(24)))), col or (220, 50, 60))
        elif name == "plush" and g.heads == 3:
            for x0, c in ((9, WHITE), (34, (70, 64, 80))):
                cv.part(rect(x0, 1, x0, 3) | rect(x0 + 3, 1, x0 + 3, 3) | rect(x0 - 1, 4, x0 + 4, 8), c)
                e = (40, 34, 52) if c == WHITE else WHITE
                cv.px(x0, 6, e)
                cv.px(x0 + 3, 6, e)
        elif name == "plush":
            for cxp, c in ((6, WHITE), (41, (70, 64, 80))):
                cv.part(g.R(cxp - 3, 1, cxp - 2, 5) | g.R(cxp + 1, 1, cxp + 2, 5) | g.E(cxp, 7.5, 3.6, 3.4), c)
                e = (40, 34, 52) if c == WHITE else WHITE
                cv.px(int(round(g.x(cxp - 1))), int(round(g.y(7))), e)
                cv.px(int(round(g.x(cxp + 1))), int(round(g.y(7))), e)


def acc_behind(cv, ch, g=H2):
    up = lambda pts, dy: [(x, y - dy) for x, y in pts]
    three = g.heads == 3
    for a in ch.get("acc", []):
        name, col = (a, None) if isinstance(a, str) else a
        col = tuple(col) if col else None
        if name in ("wings", "dwings"):
            c = col or (WHITE if name == "wings" else (90, 40, 110))
            pts = [(19, 30), (9, 23), (5, 29), (9, 32), (7, 36), (13, 36), (19, 35)]
            cv.part(both(poly(up(pts, 7 if three else 0))), c)
        elif name == "tail":
            pts = [(28, 39), (34, 37), (38, 31), (41, 32), (38, 40), (31, 43)]
            cv.part(poly(up(pts, 6 if three else 0)), col or tuple(ch["hair"]["c"]))
        elif name == "cape":
            pts = [(18, 21), (29, 21), (34, 40), (13, 40)] if three else [(18, 29), (29, 29), (35, 43), (12, 43)]
            cv.part(poly(pts), col or (170, 40, 50))


def draw(ch, heads=2):
    g = H3 if heads == 3 else H2
    cv = Canvas()
    h = ch["hair"]
    acc_behind(cv, ch, g)
    back_hair(cv, h, g)
    tails(cv, h, g)
    (body3 if heads == 3 else body2)(cv, ch)
    head(cv, ch, g)
    acc_top(cv, ch, g)
    return cv.finish()


if __name__ == "__main__":
    # 用法：python tools/pixie.py [組別...]（預設只畫 redraw）
    # 輸出 output/pixie/2head、output/pixie/3head 與 preview/pixie_<組別>.png（上排兩頭身、下排三頭身）
    import os
    import sys

    from characters import GROUPS

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    keys = sys.argv[1:] or ["redraw"]
    S = 6
    for key, _, chars in GROUPS:
        if key not in keys:
            continue
        chars = [c for c in chars if c.get("kind") != "penguin" and not c.get("bald")]
        im = Image.new("RGBA", (len(chars) * 48 * S, 2 * 48 * S), (120, 160, 130, 255))
        for r, heads in enumerate((2, 3)):
            folder = os.path.join(root, "output", "pixie", f"{heads}head")
            os.makedirs(folder, exist_ok=True)
            for i, ch in enumerate(chars):
                fr = draw(ch, heads)
                fr.save(os.path.join(folder, f"{ch['name']}.png"))
                im.alpha_composite(fr.resize((48 * S, 48 * S), Image.NEAREST), (i * 48 * S, r * 48 * S))
        im.save(os.path.join(root, "preview", f"pixie_{key}.png"))
        print(key, len(chars))
