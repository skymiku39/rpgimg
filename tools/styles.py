"""把行走圖轉成不同的整體畫風（調色盤重映射）。"""
import numpy as np
from PIL import Image


def _lum(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def _ramp_map(img, colors):
    """依亮度把每個像素對應到固定色階（復古掌機風）。"""
    a = np.array(img).astype(float)
    l = _lum(a[..., :3])
    idx = np.clip((l / 256 * len(colors)).astype(int), 0, len(colors) - 1)
    out = np.array(colors, dtype=np.uint8)[idx]
    res = np.dstack([out, a[..., 3].astype(np.uint8)])
    return Image.fromarray(res.astype(np.uint8), "RGBA")


def gameboy(img):
    return _ramp_map(img, [(15, 56, 15), (48, 98, 48), (139, 172, 15), (155, 188, 15), (202, 220, 159)])


def pastel(img):
    a = np.array(img).astype(float)
    rgb = a[..., :3]
    l = _lum(rgb)[..., None]
    rgb = l + (rgb - l) * 0.78              # 降飽和
    rgb = rgb * 0.72 + np.array([255, 244, 248]) * 0.28   # 往粉白靠
    dark = (l < 70)                          # 描邊改成柔和的紫褐色
    rgb = np.where(dark, rgb * 0.6 + np.array([120, 84, 110]) * 0.4, rgb)
    a[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def night(img):
    a = np.array(img).astype(float)
    rgb = a[..., :3] * np.array([0.55, 0.62, 0.95]) + np.array([8, 10, 34])
    l = _lum(a[..., :3])
    rim = l > 215                            # 亮部保留一點月光
    rgb = np.where(rim[..., None], rgb + 26, rgb)
    a[..., :3] = np.clip(rgb, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def sepia(img):
    return _ramp_map(img, [(52, 32, 28), (96, 62, 48), (150, 104, 74), (200, 158, 112), (232, 204, 160),
                           (250, 238, 210)])


STYLES = {
    "pastel": ("粉彩", pastel),
    "night": ("夜晚", night),
    "gameboy": ("復古掌機", gameboy),
    "sepia": ("懷舊棕褐", sepia),
}


def apply_style(img, key):
    return STYLES[key][1](img)
