"""產生行走圖與預覽圖。

用法：
    python tools/build.py                 只產生 redraw 這一組（四方向 + 八方向）
    python tools/build.py school fantasy  指定要產生的組別
    python tools/build.py --all --styles  全部組別，並輸出畫風變體
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from characters import GROUPS  # noqa: E402
from chibi import draw_frame, make_sheet  # noqa: E402
from styles import STYLES, apply_style  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "output")
PREV = os.path.join(ROOT, "preview")
BG = (104, 150, 104, 255)


def font(size):
    for p in ("C:/Windows/Fonts/msjh.ttc", "C:/Windows/Fonts/msjhbd.ttc"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def contact(sheets, path, scale=3, cols=6, labels=None):
    cw, chh = 144 * scale + 12, 192 * scale + (26 if labels else 8)
    rows = (len(sheets) + cols - 1) // cols
    im = Image.new("RGBA", (cols * cw, rows * chh), BG)
    d = ImageDraw.Draw(im)
    f = font(16)
    for i, s in enumerate(sheets):
        x, y = (i % cols) * cw + 6, (i // cols) * chh + 4
        im.alpha_composite(s.resize((144 * scale, 192 * scale), Image.NEAREST), (x, y))
        if labels:
            d.text((x + 4, y + 192 * scale + 2), labels[i], fill=(255, 255, 255, 255), font=f)
    im.save(path)


def lineup(items, path, scale=4, cols=8):
    """每個角色的四方向站姿排成一覽表。"""
    cw, chh = 48 * scale * 2 + 16, 48 * scale * 2 + 30
    rows = (len(items) + cols - 1) // cols
    im = Image.new("RGBA", (cols * cw, rows * chh), BG)
    d = ImageDraw.Draw(im)
    f = font(15)
    for i, (label, s) in enumerate(items):
        x, y = (i % cols) * cw + 8, (i // cols) * chh + 4
        for k in range(4):
            fr = s.crop((48, k * 48, 96, k * 48 + 48)).resize((48 * scale, 48 * scale), Image.NEAREST)
            im.alpha_composite(fr, (x + (k % 2) * 48 * scale, y + (k // 2) * 48 * scale))
        d.text((x + 2, y + 96 * scale + 2), label, fill=(255, 255, 255, 255), font=f)
    im.save(path)


def walk_gif(items, path, scale=3, cols=8):
    """向下走的動畫預覽。"""
    seq = (0, 1, 2, 1)
    rows = (len(items) + cols - 1) // cols
    frames = []
    for t in range(16):
        d = t // 4          # 每 4 格換一個方向
        im = Image.new("RGBA", (cols * 48 * scale, rows * 48 * scale), BG)
        for i, (_, s) in enumerate(items):
            fx = seq[t % 4]
            fr = s.crop((fx * 48, d * 48, fx * 48 + 48, d * 48 + 48)).resize((48 * scale, 48 * scale),
                                                                             Image.NEAREST)
            im.alpha_composite(fr, ((i % cols) * 48 * scale, (i // cols) * 48 * scale))
        frames.append(im.convert("P", palette=Image.ADAPTIVE, colors=255))
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=180, loop=0)


COMPASS = ("upleft", "up", "upright", "left", None, "right", "downleft", "down", "downright")


def compass(items, path, scale=3, cols=5):
    """八方向站姿排成九宮格（中間留空）。"""
    cw, chh = 144 * scale + 14, 144 * scale + 28
    rows = (len(items) + cols - 1) // cols
    im = Image.new("RGBA", (min(cols, len(items)) * cw, rows * chh), BG)
    d = ImageDraw.Draw(im)
    f = font(15)
    for i, (label, ch) in enumerate(items):
        x, y = (i % cols) * cw + 7, (i // cols) * chh + 4
        for k, dr in enumerate(COMPASS):
            if dr:
                fr = draw_frame(ch, dr, 1).resize((48 * scale, 48 * scale), Image.NEAREST)
                im.alpha_composite(fr, (x + (k % 3) * 48 * scale, y + (k // 3) * 48 * scale))
        d.text((x + 2, y + 144 * scale + 2), label, fill=(255, 255, 255, 255), font=f)
    im.save(path)


def walk8_gif(items, path, scale=3, cols=5):
    """依順時針輪流面向八個方向走路的動畫預覽。"""
    turn = ("down", "downleft", "left", "upleft", "up", "upright", "right", "downright")
    seq = (0, 1, 2, 1)
    cols = min(cols, len(items))
    rows = (len(items) + cols - 1) // cols
    cache = {}
    frames = []
    for t in range(len(turn) * 4):
        im = Image.new("RGBA", (cols * 48 * scale, rows * 48 * scale), BG)
        for i, (_, ch) in enumerate(items):
            key = (i, turn[t // 4], seq[t % 4])
            if key not in cache:
                cache[key] = draw_frame(ch, key[1], key[2]).resize((48 * scale, 48 * scale), Image.NEAREST)
            im.alpha_composite(cache[key], ((i % cols) * 48 * scale, (i // cols) * 48 * scale))
        frames.append(im.convert("P", palette=Image.ADAPTIVE, colors=255))
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=170, loop=0)


def main(argv):
    keys = [a for a in argv if not a.startswith("--")] or ["redraw"]
    if "--all" in argv:
        keys = [k for k, _, _ in GROUPS]
    os.makedirs(PREV, exist_ok=True)
    everything = []
    for key, title, chars in GROUPS:
        if key not in keys:
            continue
        folder = os.path.join(OUT, key)
        os.makedirs(os.path.join(folder, "8dir"), exist_ok=True)
        sheets = []
        for ch in chars:
            s = make_sheet(ch)
            s.save(os.path.join(folder, f"!${ch['name']}.png"))
            make_sheet(ch, "8dir").save(os.path.join(folder, "8dir", f"!${ch['name']}_8dir.png"))
            make_sheet(ch, "diag").save(os.path.join(folder, "8dir", f"!${ch['name']}_diag.png"))
            sheets.append(s)
            everything.append((ch, s))
        contact(sheets, os.path.join(PREV, f"sheets_{key}.png"), labels=[c["zh"] for c in chars])
        lineup([(c["zh"], s) for c, s in zip(chars, sheets)], os.path.join(PREV, f"lineup_{key}.png"),
               cols=5 if len(chars) > 9 else min(len(chars), 5))
        compass([(c["zh"], c) for c in chars], os.path.join(PREV, f"compass8_{key}.png"))
        walk8_gif([(c["zh"], c) for c in chars], os.path.join(PREV, f"walk8_{key}.gif"))

    if "--styles" in argv:
        for skey, (stitle, _) in STYLES.items():
            folder = os.path.join(OUT, "styles", skey)
            os.makedirs(folder, exist_ok=True)
            styled = []
            for ch, s in everything:
                t = apply_style(s, skey)
                t.save(os.path.join(folder, f"!${ch['name']}_{skey}.png"))
                styled.append((ch["zh"], t))
            lineup(styled, os.path.join(PREV, f"style_{skey}.png"), scale=2, cols=10)
    print("groups:", keys, "characters:", len(everything))


if __name__ == "__main__":
    main(sys.argv[1:])
