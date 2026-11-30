"""逐格手畫的三頭身樣板（正面）。

pixie.py 用橢圓、多邊形拼出角色，形狀容易太幾何。這裡改成一格一格指定像素，
再依角色換色：每個字母代表一種「部位＋明暗」，由 palette() 換成實際顏色。
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spritegen import mix, ramp  # noqa: E402

INK = (44, 30, 54)

# 長髮、水手服。24 欄 x 44 列，貼到 48x48 時往右 12、往下 2。
# O 描邊  H/L/h/D 頭髮（基本/亮/暗/最暗）  S/s 皮膚  B 腮紅  m 嘴
# w 眼睛高光  e/l 眼睛（深/淺）  W 領子  C/c 上衣  R/r 蝴蝶結
# K/k 裙子  T/t 襪子  F/f 鞋
GIRL_LONG_SAILOR = """
..........OOOOO.........
........OOHHLHHOO.......
......OOHHLLLHHHHO......
.....OHHLLLHHHHHHHO.....
....OHHLLHHHHHHLHHHO....
....OHHLHHHHHHHHLHHO....
...OHHHHHHHHHHHHHHHHO...
...OHHHHHHhHHHHHhHHHO...
...OHHHHhHhHHHhHHhHHO...
...OHhHHhSHhHHhSShHhO...
...OHhHhSSShHhSSSShhO...
...OhHOOOssssssOOOHhO...
...OhHSweSSSSSSweSHhO...
...OhHSeeSSSSSSeeSHhO...
...OhhBllSSSSSSllBhhO...
...OhhSBSSSmmSSSBShhO...
...OhhOSSSSSSSSSSOhhO...
...OhhhOOSSSSSSOOhhhO...
..OhhhhhOOOSSOOOhhhhhO..
..OhhhhOWWWssWWWOhhhhO..
..OhhhOCWWWRRWWWCOhhhO..
..OhhOCCCCRRRRCCCCOhhO..
..OhhOCcCCCRRCCCcCOhhO..
..OhDOCcCCCrrCCCcCODhO..
..OhDOCcCCCCCCCCcCODhO..
.OhhDOCcCCCCCCCccCODhhO.
.OhDOOCOccccccccOCOODhO.
.OhDO.SOKKKKKKKKOS.ODhO.
.OhO..SKKkKKKKkKKS..OhO.
.OO..OKKKkKKKKkKKKO..OO.
.....OKKkKkKKKkKkKO.....
....OKKKkKKkKKkKKkKO....
....OkKKkKKkKKkKKkkO....
.....OOkOOOkkOOOkOO.....
.......OSSO..OSSO.......
.......OTTO..OTTO.......
.......OTTO..OTTO.......
.......OTtO..OTtO.......
.......OTtO..OTtO.......
.......OTtO..OTtO.......
.......OTtO..OTtO.......
......OFFFO..OFFFO......
......OFfFO..OFfFO......
......OOOOO..OOOOO......
"""


def palette(hair, skin, eye, top, skirt, bow, collar=(250, 250, 252), socks=(60, 58, 72), shoes=(96, 56, 52)):
    h, s, e, c, k, r, t, f = (ramp(tuple(x)) for x in (hair, skin, eye, top, skirt, bow, socks, shoes))
    return {
        "O": mix(h["ln"], INK, 0.7),
        "H": h["base"], "L": h["hi"], "h": h["sh"], "D": h["sh2"],
        "S": s["base"], "s": s["sh"], "B": mix(s["base"], (255, 105, 130), 0.45),
        "m": mix(s["sh2"], (190, 60, 70), 0.5),
        "w": (255, 255, 255), "e": e["sh"], "l": e["hi"],
        "W": tuple(collar), "C": c["base"], "c": c["sh"],
        "R": r["base"], "r": r["sh2"],
        "K": k["base"], "k": k["sh"],
        "T": t["base"], "t": t["hi"],
        "F": f["base"], "f": f["hi"],
    }


def render(grid, pal, ox=12, oy=2):
    im = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    for y, row in enumerate(grid.strip().splitlines()):
        for x, ch in enumerate(row):
            if ch != ".":
                im.putpixel((ox + x, oy + y), tuple(pal[ch]) + (255,))
    return im


DEMOS = [
    ("long_sailor_navy", dict(hair=(60, 52, 70), skin=(255, 228, 208), eye=(96, 110, 200), top=(248, 248, 252),
                              skirt=(52, 64, 110), bow=(214, 52, 66), collar=(60, 74, 124))),
    ("long_sailor_pink", dict(hair=(248, 170, 190), skin=(255, 230, 214), eye=(214, 60, 90), top=(250, 190, 205),
                              skirt=(232, 120, 150), bow=(190, 50, 80))),
    ("long_sailor_blonde", dict(hair=(236, 200, 120), skin=(255, 226, 200), eye=(70, 150, 110), top=(250, 250, 250),
                                skirt=(170, 44, 52), bow=(60, 110, 200), collar=(170, 44, 52), socks=(245, 245, 250))),
]

if __name__ == "__main__":
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = os.path.join(root, "output", "handpix")
    os.makedirs(out, exist_ok=True)
    S = 8
    old = Image.open(os.path.join(root, "output", "pixie", "3head", "Rika_Liss.png"))
    frames = [old]
    for name, kw in DEMOS:
        fr = render(GIRL_LONG_SAILOR, palette(**kw))
        fr.save(os.path.join(out, f"{name}.png"))
        frames.append(fr)
    im = Image.new("RGBA", (len(frames) * 48 * S, 48 * S), (120, 160, 130, 255))
    for i, fr in enumerate(frames):
        im.alpha_composite(fr.resize((48 * S, 48 * S), Image.NEAREST), (i * 48 * S, 0))
    im.save(os.path.join(root, "preview", "handpix_compare.png"))
    print("ok", len(frames))
