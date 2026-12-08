/* 禮帽（高筒禮帽 top hat，2026-12-09）：頭上配件，中性，顏色用配件色，緞帶用領結／腰帶色（R、r）。配燕尾服、單片眼鏡。
   參考：
   - LPC Gentleman（https://opengameart.org/content/lpc-gentleman）：LPC 紙娃娃的紳士套裝，禮帽是獨立的帽子層、蓋在任何髮型上。
     借鏡：帽身是直的圓筒，寬度接近頭寬，不做上寬下窄的喇叭形，小尺寸才不會鋸齒。
   - pixie.haus 的黑色禮帽（https://pixie.haus/pixelart/353293）：純黑的帽子只靠幾格亮色高光就讀得出圓筒。
     借鏡：帽身左緣一條直的亮面、右緣兩欄暗面，帽身就有圓柱感；深色配件也看得出形狀。
   - Pocket Wanderers（https://ionlyghost.itch.io/pocket-wanderers）：小尺寸俯視角色的禮帽是「高帽身＋一條緞帶＋窄帽簷」三段。
     借鏡：緞帶用不同顏色的一整條橫帶，帽簷只比帽身寬兩三格，跟寬簷的魔女帽、牛仔帽分得開。
   畫法：帽頂一條平的描邊；帽身（左亮右暗）；帽身最下面兩列是緞帶（R 一列、r 一列，r 那列兩邊是帽簷上緣的描邊）；
   帽簷三列：上緣亮暗、下面一整列 4（帽簷底面最暗），最後一列描邊。帽簷比帽身每邊寬三格。
   三頭身：帽頂受畫布上緣 y=-2 限制，帽身只有三列＋緞帶兩列；兩頭半、兩頭身用 window.TALL 把帽身加到八列（y-7 起）。
   面向右的 r 版照 fantasy.js 的 withR()：輪廓照原圖，亮面 1 與暗面 3 對調（帽簷底面用 4，不會被換亮）。
   座標：頭頂 y0、兩側到第 3、20 欄；眼睛 y11–14。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {}, TALL = window.TALL = window.TALL || {};
  const NAME = "禮帽";
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });

  /* 一列：第 l 到 r 欄放 s（s 的長度要等於 r-l+1），其餘透明 */
  const at = (l, s) => ".".repeat(l) + s + ".".repeat(24 - l - s.length);
  /* 帽身第 cl–cr 欄（含描邊）、帽簷第 bl–br 欄，帽身 n 列（不含帽頂描邊與緞帶） */
  const hat = (cl, cr, bl, br, n) => {
    const w = cr - cl - 1;                                   // 帽身內寬
    const body = "O" + "1" + "2".repeat(w - 3) + "33" + "O";
    const rows = [at(cl, "O".repeat(w + 2))];
    for (let i = 0; i < n; i++) rows.push(at(cl, body));
    rows.push(at(cl, "O" + "R".repeat(w) + "O"));
    rows.push(at(bl, "O".repeat(cl - bl + 1) + "r".repeat(w) + "O".repeat(br - cr + 1)));
    rows.push(at(bl, "O1" + "2".repeat(br - bl - 3) + "3O"));
    rows.push(at(bl, "OO" + "4".repeat(br - bl - 3) + "OO").slice(0, 24));
    rows.push(at(bl + 2, "O".repeat(br - bl - 3)));
    return rows;
  };
  /* 正面、背面：帽身第 5–18 欄（跟頭差不多寬），帽簷第 2–21 欄 */
  const FRONT = hat(5, 18, 2, 21, 4);
  /* 側面（面向左）：帽身往後一格，帽簷前後各多伸一格 */
  const SIDE = hat(6, 18, 2, 22, 4);
  /* 左前：帽身往右一格；左後：往左一格 */
  const DIAG = hat(6, 19, 3, 22, 4);
  const BDIAG = hat(4, 17, 1, 20, 4);

  EXTRA.push({ key:"acc", cat:"頭上", item:{ name: NAME, y:-2, rows: FRONT } });
  V["acc|" + NAME] = { ...(V["acc|" + NAME] || {}), ...withR({
    side: { y:-2, rows: SIDE },
    back: { y:-2, rows: FRONT },
    diag: { y:-2, rows: DIAG },
    bdiag: { y:-2, rows: BDIAG },
  }) };

  /* 兩頭半、兩頭身：帽頂描邊＋三列帽身（前 4 列）換成帽頂描邊＋八列帽身，從 y-7 起 */
  const tall = (cl, cr, bl, br) => ({ cut: 5, rows: hat(cl, cr, bl, br, 9).slice(0, 10) });
  TALL[NAME] = {
    front: tall(5, 18, 2, 21), back: tall(5, 18, 2, 21),
    side: tall(6, 18, 2, 22), diag: tall(6, 19, 3, 22), bdiag: tall(4, 17, 1, 20),
  };

  /* 貼合髮型：頭頂低的髮型（平頭 y2、刺刺短髮 y1）整頂往下移，同 fantasy.js 的神官帽 */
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
  /* 帽子壓在頭上：帽簷以上、帽子輪廓外的頭髮（主角刺頭、刺刺短髮的髮尖，蓬蓬捲、爆炸頭鼓起來的頂）擦掉（maskHair()） */
  window.MASK_HAIR = Object.assign(window.MASK_HAIR || {}, { [NAME]: true });
  FIT[NAME] = (acc, hair) => { const k = crownTop(hair); return k > 0 ? { ...acc, y: acc.y + k } : acc; };
})();
