"""大頭 Q 版畫法（比照 RPG Maker MV 風格）：頭佔一半以上、5x6 漸層大眼、粗短四肢與圓手。

沿用 spritegen 的基本形狀、色階與配件，這裡負責身體、頭、臉與頭髮。
"""
import numpy as np
from PIL import Image

from spritegen import (ACC, CXD, GOLD, W, WHITE, Cv, draw_penguin, ell, mix, poly, ramp, rect, sh, shear,
                       xx, yy)

LASH = (74, 44, 52)
RED = (220, 50, 60)


def mir(m):
    return m[:, ::-1]


class Cv2(Cv):
    def paint(self, m, col):
        """只在已有像素的地方換色（髮絲、陰影用）。"""
        if self.ox or self.oy:
            m = sh(m, self.ox, self.oy)
        self.rgb[m & self.a] = col


def jag(x0, x1, y0, y1, sway=0, rnd=3):
    """底部呈髮束鋸齒狀的長條。"""
    m = np.zeros((W, W), bool)
    for x in range(x0, x1 + 1):
        b = y1 - (0, 1, 2, 1)[x % 4] - max(0, rnd - min(x - x0, x1 - x))
        m |= rect(x, y0, x, b)
    if sway:
        low = m & (yy > y0 + 10)
        m = (m & ~low) | sh(low, sway, 0)
    return m


def hair_hi(cx):
    x = np.arange(W)
    arc = np.round(8.6 + 0.035 * (x - cx) ** 2).astype(int)
    d = np.abs(xx - cx)
    m = ((yy == arc[xx]) | ((yy == arc[xx] + 1) & (np.abs(d - 6) < 2.6))) & (d < 10.6)
    for g in (-3.5, 2.5, 3.5):
        m &= xx != int(cx + g)
    return m


def hair_part(cv, m, c, cx=23.5, strands_from=21, hi=True):
    """頭髮：底色 + 右下陰影 + 高光弧 + 髮絲。"""
    if not m.any():
        return
    R = ramp(c)
    cv.part(m, c, shade=3, hi=hair_hi(cx) if hi else None)
    inner = sh(m, 1, 0) & sh(m, -1, 0) & sh(m, 0, 1) & sh(m, 0, -1)
    # 不規則髮束：每束起點、長度不同，暗線左側配一條亮線做出光澤
    dark = np.zeros((W, W), bool)
    lite = np.zeros((W, W), bool)
    x, i = 1, 0
    while x < W:
        start = strands_from + (0, 4, 1, 6, 2, 5)[i % 6]
        gap = (9, 13, 11)[i % 3]
        col = (xx == x) & (yy >= start) & ((yy - start) % gap < gap - 2)
        dark |= col
        if i % 2 == 0:
            lite |= (xx == x - 1) & (yy >= start + 3) & ((yy - start) % gap < 4)
        x += (3, 5, 4, 3, 4, 5)[i % 6]
        i += 1
    cv.paint(inner & lite, R["hi"])
    cv.paint(inner & dark, R["sh"])
    cv.paint(inner & dark & ~sh(inner, 0, -2), R["sh2"])     # 髮尾加深
    if hi:
        spark = hair_hi(cx) & m & (np.abs(np.abs(xx - cx) - 6) < 1.2) & inner
        cv.paint(spark, mix(R["hi"], WHITE, 0.55))


# ---------- 身體：正面 / 背面 ----------
def legs_fb(cv, o, skin, step, q=False):
    bottom = o.get("bottom", "skirt")
    bc = o.get("bc", o["tc"])
    socks, sc = o.get("socks", "none"), o.get("sc", WHITE)
    shoes = o.get("shoes", (70, 50, 45))
    for side in (-1, 1):
        l = 2 if step == side else 0
        x0 = 19 if side < 0 else 25
        xa, xb = (x0 - 1, x0 + 3) if side < 0 or q else (x0, x0 + 4)
        if bottom == "pants":
            cv.part(rect(x0, 39, x0 + 3, 45 - l), bc, shade=1)
        else:
            cv.part(rect(x0, 39, x0 + 3, 45 - l), skin, shade=1)
            top = {"ankle": 44, "knee": 42, "tights": 39}.get(socks)
            if top:
                cv.part(rect(x0, top - l, x0 + 3, 45 - l), sc, shade=1)
            if bottom == "shorts":
                cv.part(rect(x0, 39, x0 + 3, 41), bc, shade=1)
        cv.part(rect(xa, 45 - l, xb, 47 - l), shoes, shade=1)
        cv.px(xa + 1, 45 - l, ramp(shoes)["hi"])


def body_fb(cv, ch, step, back, q=False):
    o = ch["outfit"]
    oy = 1 if step else 0
    skin = ch["skin"]
    tc, bc = o["tc"], o.get("bc", o["tc"])
    bottom = o.get("bottom", "skirt")
    hem = o.get("hem", 42)
    legs_fb(cv, o, skin, step, q)
    sleeve = o.get("sleeve", "long")
    slc = o.get("slc", tc)
    near = (-1 if back else 1) if q else 0      # 斜向時靠近鏡頭的那一側

    def arm(side):
        aoff = 1 if step == -side else 0
        y0, y1 = 31 + oy, 37 + oy + aoff
        f = (lambda m: m) if side < 0 else mir
        # 一般 / 斜向遠側（躲在身體後）/ 斜向近側（疊在身體前）
        ax, dx = ((15, -2) if not q else (18, -1) if side == near else (16, -1))
        cv.part(f(shear(ax, ax + 3, y0, y1, dx)), skin, shade=1)
        if sleeve == "wide":
            m = np.zeros((W, W), bool)
            for y in range(y0, y1 + 1):
                off = int(round(dx * (y - y0) / (y1 - y0)))
                e = (y - y0) // 2
                m |= rect(ax + off - e // 2, y, ax + 3 + off + (e + 1) // 3, y)
            cv.part(f(m), slc, shade=1)
        else:
            end = y0 + 2 if sleeve == "short" else y1
            cv.part(f(shear(ax, ax + 3, y0, end, dx * (end - y0) / (y1 - y0))), slc, shade=1)
        cv.part(f(ell(ax - 0.5 + dx + 2, y1 + 1.5, 2.3, 2.3)), skin, shade=1)
        if o["top"] == "armor":
            cv.part(f(ell(ax + 1.5, 32 + oy, 3, 2.6)), tc, shade=1)

    if q:
        arm(-near)
    T = rect(18, 31 + oy, 29, 39 + oy) | rect(19, 30 + oy, 28, 30 + oy)
    if q:
        cv.ox -= 1                                # 上半身朝前進方向偏一格
    cv.part(T, tc)
    if q:
        cv.ox += 1
    t = yy - (30 + oy)
    if bottom in ("skirt", "long"):
        k = 0.62 if bottom == "skirt" else 0.42
        if bottom == "long":
            hem = 45
        S = (yy >= 36 + oy) & (yy <= hem + oy) & (CXD <= 6.2 + (yy - 36 - oy) * k)
        cv.part(S, bc)
        R = ramp(bc)
        Si = sh(S, 1, 0) & sh(S, -1, 0) & sh(S, 0, -1)
        cv.paint(Si & (xx % 3 == (0 if step <= 0 else 1)) & (yy >= 38 + oy), R["sh"])
        if o.get("hemline"):
            cv.paint(S & (yy == hem + oy - 1), o["hemline"])
    else:
        cv.part(rect(18, 37 + oy, 29, 39 + oy), bc, shade=1)
    if q:
        cv.ox -= 1
    top_fb(cv, o, T, t, oy, back, hem, skin)
    if q:
        cv.ox += 1

    for side in ((near,) if q else (-1, 1)):
        arm(side)


def top_fb(cv, o, T, t, oy, back, hem, skin):
    kind, tc, ac = o["top"], o["tc"], o.get("ac", WHITE)
    tie = o.get("tie")
    y0 = 30 + oy
    P = lambda pts, c: [cv.px(x, y0 + y, c) for x, y in pts]
    if kind == "sailor":
        if back:
            cv.part(T & (t <= 4), ac, shade=1)
            P([(x, 3) for x in range(19, 29)], o.get("stripe", WHITE))
        else:
            neck = T & (t >= 0) & (CXD < 3 - t)
            cv.part(T & (t <= 3) & ~neck, ac, shade=0)
            cv.part(neck, skin, shade=0, edge=False)
            P([(18, 3), (19, 3), (28, 3), (29, 3), (20, 2), (27, 2)], o.get("stripe", WHITE))
            c = tie or RED
            P([(21, 4), (22, 4), (23, 4), (24, 4), (25, 4), (26, 4), (22, 5), (23, 5), (24, 5), (25, 5), (23, 6),
               (24, 6), (23, 7)], c)
            P([(24, 5), (24, 6)], ramp(c)["sh"])
    elif kind in ("blazer", "cardigan", "coat", "shirt"):
        if not back:
            cv.part(T & (t >= 0) & (t <= 6) & (CXD < 3.5 - t * 0.5), o.get("shirt", WHITE), shade=0, edge=False)
            P([(20 + k, k) for k in range(4)] + [(27 - k, k) for k in range(4)], ramp(tc)["sh2"])
            if tie:
                if o.get("bow"):
                    P([(20, 1), (21, 1), (22, 1), (25, 1), (26, 1), (27, 1), (21, 2), (22, 2), (25, 2), (26, 2),
                       (20, 0), (27, 0)], tie)
                    P([(23, 1), (24, 1), (23, 2), (24, 2)], ramp(tie)["sh2"])
                else:
                    P([(23, y) for y in range(1, 6)], tie)
                    P([(24, y) for y in range(1, 6)], ramp(tie)["sh"])
            if kind == "blazer":
                P([(24, 7), (24, 9)], GOLD)
            if kind == "coat":
                P([(23, y) for y in range(7, 10)], ramp(tc)["sh"])
    elif kind == "gakuran":
        if not back:
            P([(21, 0), (22, 0), (23, 0), (24, 0), (25, 0), (26, 0)], WHITE)
            P([(24, 2), (24, 4), (24, 6), (24, 8)], GOLD)
    elif kind == "tee":
        P([(x, 0) for x in range(20, 28)], ac)
        if not back and o.get("emblem"):
            P([(25, 3), (26, 3), (26, 4)], o["emblem"])
    elif kind == "hoodie":
        if back:
            cv.part(ell(23.5, 32 + oy, 7, 4), tc)
        else:
            P([(22, 1), (22, 2), (22, 3), (25, 1), (25, 2), (25, 3)], WHITE)
            P([(x, 6) for x in range(20, 28)] + [(20, 7), (27, 7)], ramp(tc)["sh2"])
    elif kind == "kimono":
        if not back:
            P([(23, 0), (24, 0), (24, 1)], skin)
            P([(20 + k, k) for k in range(6)] + [(27 - k, k) for k in range(3)], ac)
    elif kind == "maid":
        if back:
            P([(20, 5), (21, 5), (22, 5), (25, 5), (26, 5), (27, 5), (21, 6), (22, 6), (23, 6), (24, 6), (25, 6),
               (26, 6), (22, 7), (25, 7), (21, 8), (26, 8)], WHITE)
            P([(20, 0), (20, 1), (27, 0), (27, 1)], WHITE)
        else:
            ap = ((CXD < 4.5) & (yy >= y0 + 2) & (yy <= hem + oy - 1)) | \
                 ((CXD < 6.5) & (yy >= y0 + 6) & (yy <= hem + oy - 1))
            cv.part(ap, WHITE, shade=1)
            P([(21, 0), (22, 0), (23, 0), (24, 0), (25, 0), (26, 0)], WHITE)
            c = tie or RED
            P([(22, 1), (23, 1), (24, 1), (25, 1), (23, 2), (24, 2)], c)
    elif kind == "armor":
        cv.part(rect(18, 37 + oy, 29, 38 + oy), (120, 80, 50), shade=0)
        if not back:
            P([(20, 2), (21, 2), (20, 3), (21, 3), (22, 2)], ramp(tc)["hi"])
            P([(23, 7), (24, 7)], GOLD)
            P([(23, 4), (24, 4), (23, 5), (24, 5)], ramp(tc)["sh"])
    elif kind == "robe":
        P([(x, 6) for x in range(18, 30)], ac)
        if not back:
            P([(23, 0), (24, 0)], skin)
            P([(23, 6), (24, 6)], GOLD)


# ---------- 身體：側面（面向左） ----------
def body_side(cv, ch, step):
    o = ch["outfit"]
    oy = 1 if step else 0
    skin = ch["skin"]
    tc, ac, bc = o["tc"], o.get("ac", WHITE), o.get("bc", o["tc"])
    bottom = o.get("bottom", "skirt")
    hem = o.get("hem", 42)
    socks, sc = o.get("socks", "none"), o.get("sc", WHITE)
    shoes = o.get("shoes", (70, 50, 45))
    sleeve = o.get("sleeve", "long")
    slc = o.get("slc", tc)
    kind = o["top"]

    def arm(adx):
        y0, y1 = 31 + oy, 37 + oy
        cv.part(shear(22, 25, y0, y1, adx), skin, shade=1)
        if sleeve == "wide":
            m = np.zeros((W, W), bool)
            for y in range(y0, y1 + 1):
                off = int(round(adx * (y - y0) / 6))
                e = (y - y0) // 2
                m |= rect(22 + off - e // 2, y, 25 + off + (e + 1) // 2, y)
            cv.part(m, slc, shade=1)
        else:
            end = y0 + 2 if sleeve == "short" else y1
            cv.part(shear(22, 25, y0, end, adx * (end - y0) / 6), slc, shade=1)
        cv.part(ell(23.5 + adx, y1 + 1.5, 2.3, 2.3), skin, shade=1)
        if kind == "armor":
            cv.part(ell(23.5, 32 + oy, 3.2, 2.6), tc, shade=1)

    def leg(dx, lift):
        foot = 45 - lift
        col = bc if bottom == "pants" else skin
        m = shear(22, 25, 39, foot, dx * (foot - 39) / 6)
        cv.part(m, col, shade=1)
        if bottom != "pants":
            top = {"ankle": 44, "knee": 42, "tights": 39}.get(socks)
            if top:
                cv.part(m & (yy >= top - lift), sc, shade=1)
            if bottom == "shorts":
                cv.part(m & (yy <= 41), bc, shade=1)
        off = int(round(dx * (foot - 39) / 6))
        cv.part(rect(20 + off, foot, 25 + off, foot + 2), shoes, shade=1)

    if step:
        arm(2 * step)
        leg(3 * step, 1 if step > 0 else 0)
        leg(-3 * step, 1 if step < 0 else 0)
    else:
        leg(0, 0)

    T = rect(19, 31 + oy, 28, 39 + oy) | rect(20, 30 + oy, 27, 30 + oy)
    cv.part(T, tc)
    y0 = 30 + oy
    P = lambda pts, c: [cv.px(x, y0 + y, c) for x, y in pts]
    if bottom in ("skirt", "long"):
        k = 0.55 if bottom == "skirt" else 0.4
        if bottom == "long":
            hem = 45
        S = (yy >= 36 + oy) & (yy <= hem + oy) & (xx >= 19 - (yy - 36 - oy) * k) & \
            (xx <= 28 + (yy - 36 - oy) * k)
        cv.part(S, bc)
        Si = sh(S, 1, 0) & sh(S, -1, 0) & sh(S, 0, -1)
        cv.paint(Si & (xx % 3 == 0) & (yy >= 38 + oy), ramp(bc)["sh"])
        if o.get("hemline"):
            cv.paint(S & (yy == hem + oy - 1), o["hemline"])
        if kind == "maid":
            cv.part((S & (xx <= 20) & (yy <= hem + oy - 1)) | rect(19, y0 + 2, 20, 36 + oy), WHITE, shade=0)
            cv.part(rect(28, 35 + oy, 31, 37 + oy), WHITE, shade=1)
    else:
        cv.part(rect(19, 37 + oy, 28, 39 + oy), bc, shade=1)
    tie = o.get("tie")
    if kind == "sailor":
        cv.part(rect(20, y0, 28, y0 + 3), ac, shade=0)
        P([(x, 3) for x in range(21, 28)], o.get("stripe", WHITE))
        P([(20, 4), (20, 5), (21, 5), (20, 6)], tie or RED)
    elif kind in ("blazer", "cardigan", "coat", "shirt"):
        P([(20, y) for y in range(0, 5)], o.get("shirt", WHITE))
        if tie:
            P([(20, 1), (20, 2), (20, 3)], tie)
    elif kind == "hoodie":
        cv.part(ell(29, 31 + oy, 3.4, 3.2), tc, shade=1)
    elif kind == "tee":
        P([(x, 0) for x in range(21, 27)], ac)
    elif kind == "kimono":
        P([(20 + k, k) for k in range(4)], ac)
    elif kind == "armor":
        cv.part(rect(19, 37 + oy, 28, 38 + oy), (120, 80, 50), shade=0)
    elif kind == "robe":
        P([(x, 6) for x in range(19, 29)], ac)
    arm(-2 * step)


# ---------- 臉 ----------
def eye_rows(E):
    hi2 = mix(E["hi"], WHITE, 0.5)
    return [(E["sh2"], E["sh2"], E["ln"], E["sh2"], E["sh2"]),
            (WHITE, WHITE, E["ln"], E["sh"], E["sh"]),
            (E["base"], WHITE, E["ln"], E["base"], E["base"]),
            (E["hi"], E["hi"], E["base"], E["hi"], E["hi"]),
            (None, hi2, hi2, hi2, None)]


def face_front(cv, ch, q=False):
    skin = ch["skin"]
    R = ramp(skin)
    eyes = ch.get("eyes", (90, 60, 40))
    if not isinstance(eyes[0], (tuple, list)):
        eyes = (eyes, eyes)
    style = ch.get("eye_style", "normal")
    y0 = 22
    if ch.get("_mirror") and q:
        eyes = (eyes[1], eyes[0])
    # 斜向：整張臉往左移，遠側的眼睛少一欄
    spec = ((13, eyes[0], 1, range(1, 5)), (23, eyes[1], 4, range(5))) if q else \
        ((16, eyes[0], 0, range(5)), (27, eyes[1], 4, range(5)))
    fx = -2 if q else 0
    for x0, ec, outer, ks in spec:
        far = len(ks) < 5
        if style == "closed":
            for k in ks:
                cv.px(x0 + k, y0 + 3, LASH)
            cv.px(x0 + outer, y0 + 2, LASH)
        elif style == "happy":
            for k in ks:
                cv.px(x0 + k, y0 + (3, 2, 2, 2, 3)[k], LASH)
        elif style == "dot":
            for k in (1, 2, 3):
                for dy in (1, 2, 3):
                    cv.px(x0 + k, y0 + dy, (40, 36, 54))
            cv.px(x0 + 1, y0 + 1, WHITE)
        else:
            for k in ks:
                cv.px(x0 + k, y0, LASH)
            for r, row in enumerate(eye_rows(ramp(ec))):
                for k, c in enumerate(row):
                    if c is not None and k in ks:
                        cv.px(x0 + k, y0 + 1 + r, c)
            cv.px(x0 + outer, y0 + 1, LASH)
            if not far:
                cv.px(x0 + outer + (-1 if outer == 0 else 1), y0 + (-1 if style == "sharp" else 1), LASH)
    if ch.get("blush", True):
        bl = mix(skin, (255, 110, 125), 0.42)
        for x in ((14, 15, 16, 28, 29, 30) if q else (13, 14, 15, 32, 33, 34)):
            cv.px(x, 28, bl)
        for x in ((15, 29) if q else (14, 33)):
            cv.px(x, 27, mix(skin, (255, 110, 125), 0.22))
    mouth = ch.get("mouth", "smile")
    mc = mix(R["sh2"], (190, 60, 70), 0.55)
    if mouth == "open":
        for x in (23, 24):
            cv.px(x + fx, 28, (190, 70, 76))
            cv.px(x + fx, 29, (240, 140, 140))
    elif mouth == "cat":
        for x in (22, 23, 24):
            cv.px(x + fx, 28, mc)
        cv.px(25 + fx, 28, WHITE)
    elif mouth == "dot":
        cv.px(23 + fx, 28, mc)
    else:
        cv.px(23 + fx, 28, mc)
        cv.px(24 + fx, 28, mc)
    if ch.get("snout"):
        cv.px(23 + fx, 26, ch["snout"])
        cv.px(24 + fx, 26, ch["snout"])


def face_side(cv, ch):
    skin = ch["skin"]
    R = ramp(skin)
    eyes = ch.get("eyes", (90, 60, 40))
    if isinstance(eyes[0], (tuple, list)):
        eyes = eyes[0] if ch.get("_mirror") else eyes[1]
    style = ch.get("eye_style", "normal")
    E = ramp(eyes)
    x0, y0 = 14, 22
    if style == "closed":
        for k in range(4):
            cv.px(x0 + k, y0 + 3, LASH)
    elif style == "happy":
        for k, dy in enumerate((3, 2, 2, 3)):
            cv.px(x0 + k, y0 + dy, LASH)
    elif style == "dot":
        for k in (0, 1):
            for dy in (1, 2, 3):
                cv.px(x0 + k, y0 + dy, (40, 36, 54))
        cv.px(x0, y0 + 1, WHITE)
    else:
        hi2 = mix(E["hi"], WHITE, 0.5)
        for k in range(4):
            cv.px(x0 + k, y0, LASH)
        cv.px(x0 + 4, y0 + 1, LASH)
        rows = [(E["ln"], E["sh2"], E["sh2"], E["sh2"]), (E["ln"], E["sh"], WHITE, WHITE),
                (E["ln"], E["base"], WHITE, E["base"]), (E["base"], E["hi"], E["hi"], E["hi"]),
                (hi2, hi2, hi2, None)]
        for r, row in enumerate(rows):
            for k, c in enumerate(row):
                if c is not None:
                    cv.px(x0 + k, y0 + 1 + r, c)
    if ch.get("blush", True):
        bl = mix(skin, (255, 110, 125), 0.42)
        for x in (18, 19, 20):
            cv.px(x, 28, bl)
    cv.px(14, 29, mix(R["sh2"], (190, 60, 70), 0.55))
    if ch.get("snout"):
        cv.px(12, 25, ch["snout"])


# ---------- 頭與頭髮 ----------
def bang_line(style, side=False):
    x = np.arange(W)
    d = np.abs(x - 23.5)
    if side:
        l = {"open": 16, "parted": 18, "swept": 20, "hime": 19}.get(style)
        l = np.full(W, float(l)) if l else 19 + (x % 4 == 1) * 1.0
        if style == "spiky":
            l = 18 + np.array([0, 1, 2, 3, 2, 1])[x % 6]
    elif style == "parted":
        l = np.minimum(20, 14.5 + d * 0.9)
    elif style == "swept":
        l = 21.5 - (x - 13) * 0.28
    elif style == "spiky":
        l = 18 + np.array([0, 1, 2, 3, 2, 1])[(x + 1) % 6]
    elif style == "open":
        l = np.minimum(19, 14 + d * 0.5)
    elif style == "hime":
        l = np.full(W, 19.0)
    else:
        l = 19 + np.array([0, 1, 1, 0, 0])[x % 5]
    return np.round(l).astype(int)


SPIKES = [[(11, 20), (7, 18), (11, 14)], [(12, 12), (8, 8), (16, 8)], [(18, 6), (21, 1), (26, 5)],
          [(11, 26), (8, 27), (10, 21)]]
SPIKES_SIDE = [[(16, 7), (14, 3), (21, 5)], [(23, 5), (27, 1), (30, 5)], [(32, 7), (37, 4), (37, 10)],
               [(38, 14), (42, 14), (39, 19)], [(38, 21), (41, 24), (37, 26)]]


def locks(h, cap_to=99):
    lock = min(h.get("lock", 28), cap_to)
    lw = h.get("lockw", 13)
    return jag(10, lw, 17, lock, rnd=0) | jag(47 - lw, 37, 17, lock, rnd=0)


def back_hair(h, step):
    L = h.get("back", 0)
    if not L:
        return np.zeros((W, W), bool)
    w = h.get("backw", 14)
    return jag(24 - w, 23 + w, 16, L, step if L > 33 else 0)


def head_front(cv, ch, step):
    h = ch["hair"]
    skin = ch["skin"]
    face = ell(23.5, 21.5, 10.5, 9)
    cv.part(face, skin, edge=bool(ch.get("bald")))
    if ch.get("bald"):
        face_front(cv, ch)
        return
    line = bang_line(h.get("bangs", "straight"))
    lock = h.get("lock", 28)
    lw = h.get("lockw", 13)
    win = face & (yy > line[xx]) & (((xx > lw) & (xx < 47 - lw)) | (yy > lock))
    cv.paint(win & (yy <= line[xx] + 2), ramp(skin)["sh"])
    face_front(cv, ch)
    m = (ell(23.5, 17, 13.5, 13) & ~win) | locks(h)
    if h.get("spikes"):
        for pts in SPIKES:
            m |= poly(pts) | mir(poly(pts))
    hair_part(cv, m, h["c"], strands_from=30)
    R = ramp(h["c"])
    for xs in (16, 20, 24, 28, 32):       # 瀏海髮束
        for y in range(line[xs] - 4, line[xs] + 1):
            cv.px(xs, y, R["sh"])
    for y in range(6, 12):
        cv.px(23 if h.get("bangs") != "swept" else 27, y, R["sh"])


def head_back(cv, ch, step):
    h = ch["hair"]
    face = ell(23.5, 21.5, 10.5, 9)
    if ch.get("bald"):
        cv.part(face, ch["skin"])
        return
    m = ell(23.5, 17, 13.5, 13) | face | locks(h, 31) | back_hair(h, step)
    if h.get("spikes"):
        for pts in SPIKES + [[(14, 28), (10, 30), (13, 24)]]:
            m |= poly(pts) | mir(poly(pts))
    hair_part(cv, m, h["c"], strands_from=19)


def head_fq(cv, ch, step):
    """斜前方（面向左下）：臉往左偏、近側（右邊）露出較多頭髮。"""
    h = ch["hair"]
    skin = ch["skin"]
    face = ell(22.5, 21.5, 10.5, 9)
    cv.part(face, skin, edge=bool(ch.get("bald")))
    if ch.get("bald"):
        face_front(cv, ch, q=True)
        return
    style = h.get("bangs", "straight")
    line = np.roll(bang_line(style), -2)
    lock = h.get("lock", 28)
    lw = h.get("lockw", 13)
    fl, nl = lw - 2, 47 - lw - 4             # 遠側鬢髮的右緣、近側鬢髮的左緣
    win = face & (yy > line[xx]) & (((xx > fl) & (xx < nl)) | (yy > lock))
    cv.paint(win & (yy <= line[xx] + 2), ramp(skin)["sh"])
    face_front(cv, ch, q=True)
    m = (ell(24.5, 17, 13.5, 13) & ~win) | jag(11, fl, 17, lock, rnd=0) | jag(nl, 38, 17, lock, rnd=0)
    if h.get("spikes"):
        for pts in SPIKES:
            m |= sh(poly(pts) | mir(poly(pts)), 1, 0)
    hair_part(cv, m, h["c"], cx=24.5, strands_from=30)
    R = ramp(h["c"])
    for xs in (14, 18, 22, 26, 30):
        for y in range(line[xs] - 4, line[xs] + 1):
            cv.px(xs, y, R["sh"])
    for y in range(6, 12):
        cv.px(21 if style != "swept" else 26, y, R["sh"])


def head_bq(cv, ch, step):
    """斜後方（面向左上）：後腦為主，左緣露出一點臉頰與鬢髮。"""
    h = ch["hair"]
    skin = ch["skin"]
    face = ell(22.5, 21.5, 10.5, 9)
    if ch.get("bald"):
        cv.part(face, skin)
        return
    lock = h.get("lock", 28)
    cheek = face & (xx <= 14) & (yy >= 20) & (yy <= 29)
    cv.part(face & (xx <= 16), skin, edge=False)
    cv.px(12, 23, LASH)
    cv.px(12, 24, LASH)
    cv.px(13, 22, LASH)
    m = ell(24.5, 17, 13.5, 13) | sh(ell(23.5, 21.5, 10.5, 9), 1, 0) | sh(back_hair(h, step), 1, 0)
    m |= jag(15, 18, 17, min(lock, 33), rnd=0) | jag(35, 38, 17, min(lock, 31), rnd=0)
    m &= ~cheek
    if h.get("spikes"):
        for pts in SPIKES + [[(14, 28), (10, 30), (13, 24)]]:
            m |= sh(poly(pts) | mir(poly(pts)), 1, 0) & ~cheek
    hair_part(cv, m, h["c"], cx=24.5, strands_from=19)


def head_side(cv, ch, step):
    h = ch["hair"]
    skin = ch["skin"]
    face = ell(22, 21.5, 10, 9)
    cv.part(face, skin, edge=bool(ch.get("bald")))
    if ch.get("bald"):
        face_side(cv, ch)
        return
    line = bang_line(h.get("bangs", "straight"), side=True)
    lock = h.get("lock", 28)
    win = face & (xx <= 20) & (yy > line[xx])
    if lock < 25:
        win |= face & (xx <= 25) & (yy > lock)
    cv.paint(win & (yy <= line[xx] + 2), ramp(skin)["sh"])
    face_side(cv, ch)
    m = (ell(25.5, 17, 13, 13) & ~win) | jag(21, 24, 19, lock, rnd=0)
    L = h.get("back", 0)
    if L:
        s = step if L > 33 else 0
        flow = poly([(27, 16), (39, 14), (41 + s, L - 9), (40 + s, L - 3), (36 + s, L), (31 + s, L - 2),
                     (29, L - 7), (28, 24)])
        m |= flow & ~((yy >= L - 2) & (xx % 4 == 0))
    if h.get("spikes"):
        for pts in SPIKES_SIDE:
            m |= poly(pts)
    hair_part(cv, m, h["c"], cx=25.5, strands_from=20)
    if lock < 25:
        cv.px(25, 23, ramp(skin)["sh"])
        cv.px(25, 24, ramp(skin)["sh"])


def tails(cv, ch, step, view):
    h = ch["hair"]
    ex = h.get("extra")
    c = h["c"]
    s = step
    tie = h.get("tie", (230, 60, 70))
    T = lambda m: hair_part(cv, m, c, strands_from=14, hi=False)
    L = h.get("tail", 36)

    def side_tail():
        T(poly([(26, 11), (32, 12), (36 + s, L - 11), (35 + s, L - 3), (31 + s, L), (28 + s, L - 7), (27, 20)]))
        cv.part(rect(27, 10, 30, 13), tie, shade=1)

    if ex == "twin":
        if view == "side":
            side_tail()
        else:
            for sg in (-1, 1):
                cx = 23.5 + sg * 14
                T(poly([(cx - sg * 2, 10), (cx + sg * 4, 14), (cx + sg * 6.5 + s, L - 10), (cx + sg * 4 + s, L - 2),
                        (cx + s, L), (cx - sg * 3 + s, L - 8), (cx - sg * 3, 20)]))
                cv.part(rect(int(cx - 1.5 + 0.5), 10, int(cx + 1.5), 13), tie, shade=1)
    elif ex == "sidepony":
        if view == "side":
            if not ch.get("_mirror"):
                side_tail()
        else:
            cx = 37.5 if view == "front" else 9.5
            sg = 1 if view == "front" else -1
            T(poly([(cx - sg * 2, 10), (cx + sg * 4, 14), (cx + sg * 6 + s, L - 10), (cx + sg * 4 + s, L - 2),
                    (cx + s, L), (cx - sg * 2 + s, L - 8), (cx - sg * 2, 20)]))
            cv.part(rect(int(cx - 1), 10, int(cx + 1.5), 13), tie, shade=1)
    elif ex == "buns":
        cs = [27.5] if view == "side" else [10.5, 36.5]
        for cx in cs:
            cv.part(ell(cx, 6, 4.6, 4.6), c)
            cv.px(int(cx - 1), 3, ramp(c)["hi"])
            cv.px(int(cx), 3, ramp(c)["hi"])
            if h.get("tie"):
                cv.part(rect(int(cx - 1), 9, int(cx + 1.5), 11), h["tie"], shade=0)
    elif ex == "pony":
        if view == "side":
            T(poly([(36, 10), (41, 11), (44 + s, 20), (43 + s, L - 4), (40 + s, L), (39 + s, L - 8), (37, 18)]))
            cv.part(rect(36, 11, 38, 14), tie, shade=1)
        elif view == "back":
            T(poly([(20, 11), (27, 11), (29 + s, L - 12), (27 + s, L - 2), (23.5 + s, L), (20 + s, L - 2),
                    (18 + s, L - 12)]))
            cv.part(rect(22, 9, 25, 12), tie, shade=1)


def pony_front(cv, ch, step):
    h = ch["hair"]
    if h.get("extra") == "pony":
        L = h.get("tail", 34) - 4
        hair_part(cv, poly([(33, 14), (39, 17), (41 + step, L - 6), (38 + step, L), (35 + step, L - 5)]),
                  h["c"], strands_from=14, hi=False)


# ---------- 配件（覆寫需要配合新比例的） ----------
def a_glasses(cv, ch, view, step, layer, col):
    if layer != "face":
        return
    col = col or (70, 66, 96)
    if view == "front":
        for x in list(range(16, 21)) + list(range(27, 32)):
            cv.px(x, 28, col)
        for x in (21, 26):
            cv.px(x, 27, col)
        for x in range(22, 26):
            cv.px(x, 26, col)
        cv.px(15, 27, col)
        cv.px(32, 27, col)
    elif view == "fq":
        for x in list(range(14, 18)) + list(range(23, 28)):
            cv.px(x, 28, col)
        for x in (18, 22):
            cv.px(x, 27, col)
        for x in range(19, 22):
            cv.px(x, 26, col)
        cv.px(28, 27, col)
    elif view == "side":
        for x in range(14, 19):
            cv.px(x, 28, col)
        cv.px(19, 27, col)
        for x in range(20, 25):
            cv.px(x, 26, col)


def a_bunny(cv, ch, view, step, layer, col):
    if layer != "top":
        return
    col = col or WHITE
    inner = (255, 170, 185)
    keep = cv.oy
    cv.oy += 8 if ch.get("bald") else -1
    if view == "side":
        cv.part(ell(29, 4, 2.6, 6), col, shade=1)
        cv.part(ell(23, 4, 2.6, 6), col, shade=1)
        for y in range(1, 7):
            cv.px(23, y, inner)
    else:
        for cx in (17, 30):
            cv.part(ell(cx, 4, 2.8, 6), col, shade=1)
            if view == "front":
                for y in range(1, 7):
                    cv.px(int(cx), y, inner)
    cv.oy = keep


def a_plush(cv, ch, view, step, layer, col):
    """頭上兩側的小兔子玩偶（白、黑各一）。"""
    if layer != "top":
        return
    spots = {"front": [(8, WHITE), (39, (62, 60, 72))], "back": [(8, (62, 60, 72)), (39, WHITE)],
             "side": [(36, (62, 60, 72)) if not ch.get("_mirror") else (36, WHITE)]}[view]
    for cx, c in spots:
        cv.part(rect(cx - 3, 1, cx - 2, 5) | rect(cx + 1, 1, cx + 2, 5), c, shade=0)
        cv.part(ell(cx, 7, 3.4, 3.2), c, shade=1)
        if view != "back":
            eye = (40, 36, 54) if c == WHITE else WHITE
            cv.px(cx - 1, 7, eye)
            cv.px(cx + 1, 7, eye)


def a_hairties(cv, ch, view, step, layer, col):
    """鬢髮上的紅繩髮飾。"""
    if layer != "top":
        return
    col = col or RED
    xs = [(21, 24)] if view == "side" else [(10, 13), (34, 37)]
    for x0, x1 in xs:
        for y in (22, 23, 27):
            for x in range(x0, x1 + 1):
                cv.px(x, y, col if y == 23 else WHITE)


def a_bow(cv, ch, view, step, layer, col):
    """頭頂的小蝴蝶結（比 ribbon 小）。"""
    if layer != "top":
        return
    col = col or (150, 205, 245)
    cx = 26 if view == "side" else 23.5
    cv.part(poly([(cx - 1, 5), (cx - 7, 1), (cx - 7, 8)]), col, shade=1)
    cv.part(poly([(cx + 1, 5), (cx + 7, 1), (cx + 7, 8)]), col, shade=1)
    cv.part(rect(int(cx - 1), 3, int(cx + 1.5), 6), col, shade=1)


ACC2 = dict(ACC)
ACC2.update(glasses=a_glasses, bunny=a_bunny, plush=a_plush, hairties=a_hairties, bow=a_bow)


QVIEW = {"fq": "front", "bq": "back"}
Q_AWARE = {"glasses"}                      # 自己會畫斜向版本的配件


def acc(cv, ch, view, step, layer):
    for a in ch.get("acc", []):
        name, col = (a, None) if isinstance(a, str) else a
        f = ACC2.get(name)
        if not f:
            continue
        if view in QVIEW and name not in Q_AWARE:
            keep = cv.ox
            cv.ox += {"top": 1, "face": -2}.get(layer, 0)
            f(cv, ch, QVIEW[view], step, layer, col)
            cv.ox = keep
        else:
            f(cv, ch, view, step, layer, col)


# ---------- 組合 ----------
MIRROR = {"right": "left", "downright": "downleft", "upright": "upleft"}


def draw_frame(ch, d, f):
    if ch.get("kind") == "penguin":
        return draw_penguin(ch, d, f)
    step = (-1, 0, 1)[f]
    if d in MIRROR:
        c2 = dict(ch)
        c2["_mirror"] = True
        return draw_frame(c2, MIRROR[d], f).transpose(Image.FLIP_LEFT_RIGHT)
    cv = Cv2()
    oy = 1 if step else 0
    bald = ch.get("bald")
    h = ch["hair"]
    if d == "down":
        acc(cv, ch, "front", step, "behind")
        cv.oy = oy
        if not bald:
            hair_part(cv, back_hair(h, step), h["c"], strands_from=18, hi=False)
            pony_front(cv, ch, step)
        cv.oy = 0
        body_fb(cv, ch, step, False)
        acc(cv, ch, "front", step, "body")
        cv.oy = oy
        if not bald:
            tails(cv, ch, step, "front")
        head_front(cv, ch, step)
        acc(cv, ch, "front", step, "face")
        acc(cv, ch, "front", step, "top")
    elif d == "up":
        body_fb(cv, ch, step, True)
        acc(cv, ch, "back", step, "body")
        cv.oy = oy
        if not bald and h.get("extra") != "pony":
            tails(cv, ch, step, "back")
        head_back(cv, ch, step)
        if not bald and h.get("extra") == "pony":
            tails(cv, ch, step, "back")
        acc(cv, ch, "back", step, "top")
    elif d == "downleft":
        flip = ch.get("_mirror") and h.get("extra") == "sidepony"
        acc(cv, ch, "fq", step, "behind")
        cv.oy = oy
        if not bald:
            cv.ox = 2
            hair_part(cv, back_hair(h, step), h["c"], strands_from=18, hi=False)
            cv.ox = 0
            pony_front(cv, ch, step)
        cv.oy = 0
        body_fb(cv, ch, step, False, q=True)
        acc(cv, ch, "fq", step, "body")
        cv.oy = oy
        if not bald:
            cv.ox = 1
            tails(cv, ch, step, "back" if flip else "front")
            cv.ox = 0
        head_fq(cv, ch, step)
        acc(cv, ch, "fq", step, "face")
        acc(cv, ch, "fq", step, "top")
    elif d == "upleft":
        flip = ch.get("_mirror") and h.get("extra") == "sidepony"
        body_fb(cv, ch, step, True, q=True)
        acc(cv, ch, "bq", step, "body")
        cv.oy = oy
        if not bald and h.get("extra") != "pony":
            cv.ox = 1
            tails(cv, ch, step, "front" if flip else "back")
            cv.ox = 0
        head_bq(cv, ch, step)
        if not bald and h.get("extra") == "pony":
            cv.ox = 2
            tails(cv, ch, step, "back")
            cv.ox = 0
        acc(cv, ch, "bq", step, "top")
    else:
        acc(cv, ch, "side", step, "behind")
        body_side(cv, ch, step)
        acc(cv, ch, "side", step, "body")
        cv.oy = oy
        head_side(cv, ch, step)
        if not bald:
            tails(cv, ch, step, "side")
        acc(cv, ch, "side", step, "face")
        acc(cv, ch, "side", step, "top")
    return cv.finish()


DIRS = ("down", "left", "right", "up")
DIAG = ("downleft", "downright", "upleft", "upright")
DIRS8 = DIRS + DIAG
# 各種八方向外掛的列順序不同，匯出時可選
LAYOUTS = {
    "4dir": DIRS,
    "8dir": DIRS8,                                              # 144x384：四正向 + 四斜向
    "diag": ("downleft", "upleft", "downright", "upright"),     # 144x192：只有斜向（對應 下/左/右/上 列）
}


def make_sheet(ch, layout="4dir"):
    rows = LAYOUTS[layout]
    sheet = Image.new("RGBA", (144, 48 * len(rows)), (0, 0, 0, 0))
    for r, d in enumerate(rows):
        for f in range(3):
            sheet.paste(draw_frame(ch, d, f), (f * 48, r * 48))
    return sheet
