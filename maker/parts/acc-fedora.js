/* 紳士帽（寬簷軟呢帽 fedora，2026-12-23）：頭上配件，中性，顏色用配件色（棕、墨綠最像），緞帶用領結／腰帶色（R、r）。配風衣（偵探）。
   格式同 acc-top-hat.js（EXTRA、VIEWS、ACC_FIT、MASK_HAIR），不需要加高版（TALL）：帽身本來就矮。
   跟禮帽、草帽的分別：帽身只有三列、上窄下寬，帽頂中間捏一道凹痕（正面、背面兩個小尖）；側面前高後低；帽簷寬到比頭每邊多兩三格。
   y-2–y0 帽身、y1–y2 緞帶、y2–y6 帽簷（底面 4 最暗）。帽簷最下面一列要畫得比頭髮寬，不然 maskHair() 會擦掉帽簷兩邊的頭髮。
   面向右的 r 版照 acc-top-hat.js 的 withR()：輪廓照原圖，亮面 1 與暗面 3 對調。
   座標：頭頂 y0、兩側到第 3、20 欄；眼睛 y11–14。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const NAME = "紳士帽";
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });

  /* 正面：帽頂中間凹下去，凹痕（4、3）往下延伸一列 */
  const FRONT = [
    ".......OOOO..OOOO.......",
    "......O1122OO2223O......",
    "......O1222432223O......",
    ".....ORRRRRRRRRRRRO.....",
    "..OOOOrrrrrrrrrrrrOOOO..",
    "OO11222222222222222233OO",
    "O1122222222222222222233O",
    "OO44444444444444444444OO",
    ".OOOOOOOOOOOOOOOOOOOOOO.",
  ];
  /* 背面：凹痕較淺，帽簷後緣微微翹起，看不到底面 */
  const BACK = [
    ".......OOOO..OOOO.......",
    "......O1122OO2223O......",
    "......O1222222223O......",
    ".....ORRRRRRRRRRRRO.....",
    "..OOOOrrrrrrrrrrrrOOOO..",
    "OO11222222222222222233OO",
    "O1122222222222222222233O",
    "OO33333333333333333333OO",
    ".OOOOOOOOOOOOOOOOOOOOOO.",
  ];
  /* 側面（面向左）：帽頂前高後低，帽簷前緣往下壓、後緣翹起 */
  const SIDE = [
    ".......OOOOOO...........",
    "......O112222OOOO.......",
    "......O1222222223O......",
    ".....ORRRRRRRRRRRRO.....",
    ".....OrrrrrrrrrrrrOOOOO.",
    ".OOOO12222222222222233O.",
    "O112222222222222222233O.",
    "O444444444444444444OOOO.",
    ".OOOOOOOOOOOOOOOOOOOOO..",
  ];
  /* 左前：帽身往右一格，凹痕偏向臉那側；左後：往左一格 */
  const DIAG = [
    "........OOO..OOOO.......",
    ".......O112OO22223O.....",
    ".......O12243222223O....",
    "......ORRRRRRRRRRRRO....",
    "..OOOOOrrrrrrrrrrrrOOOO.",
    "OO1122222222222222223OO.",
    "O112222222222222222233O.",
    "O444444444444444444444O.",
    ".OOOOOOOOOOOOOOOOOOOOO..",
  ];
  const BDIAG = [
    "......OOOO..OOO.........",
    ".....O1122OO223O........",
    ".....O1222222223O.......",
    "....ORRRRRRRRRRRRO......",
    ".OOOOrrrrrrrrrrrrOOOOO..",
    ".OO122222222222222223OO.",
    ".O11222222222222222223O.",
    ".O33333333333333333333O.",
    "..OOOOOOOOOOOOOOOOOOOO..",
  ];

  EXTRA.push({ key:"acc", cat:"頭上", item:{ name: NAME, y:-2, rows: FRONT } });
  V["acc|" + NAME] = { ...(V["acc|" + NAME] || {}), ...withR({
    side: { y:-2, rows: SIDE },
    back: { y:-2, rows: BACK },
    diag: { y:-2, rows: DIAG },
    bdiag: { y:-2, rows: BDIAG },
  }) };

  /* 貼合髮型：頭頂低的髮型（平頭 y2、刺刺短髮 y1）整頂往下移，同 acc-top-hat.js */
  const grid = p => {
    const x0 = p.x || 0, sides = p.mirror === "both" ? [0, 1] : p.mirror === "right" ? [1] : [0];
    return { y0: p.y, g: p.rows.map(row => {
      const o = Array(24).fill(".");
      for (let c = 0; c < row.length; c++) if (row[c] !== ".") for (const f of sides) { const gx = f ? 23 - (x0 + c) : x0 + c; if (gx >= 0 && gx < 24) o[gx] = row[c]; }
      return o;
    }) };
  };
  const crownTop = hair => {
    const h = grid(hair);
    for (let r = 0; r < h.g.length; r++) {
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = h.g[r][c] !== "." ? run + 1 : 0; if (run >= 4) return h.y0 + r; }
    }
    return 0;
  };
  /* 帽子壓在頭上：帽簷以上、帽子輪廓外的頭髮擦掉（maskHair()） */
  window.MASK_HAIR = Object.assign(window.MASK_HAIR || {}, { [NAME]: true });
  FIT[NAME] = (acc, hair) => { const k = crownTop(hair); return k > 0 ? { ...acc, y: acc.y + k } : acc; };
})();
