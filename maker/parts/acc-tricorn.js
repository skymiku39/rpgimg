/* 海盜帽（三角帽 tricorn，2026-12-09）：頭上配件，中性，顏色用配件色。
   參考：
   - LPC Pirates（https://opengameart.org/node/130086）：LPC 紙娃娃把三角帽做成獨立的帽子層，蓋在任何髮型上；帽子壓得低、帽簷寬過頭。
     借鏡：帽簷比頭寬、兩側的角往外上方翹，正面一個尖角往下指，讀起來就是三角帽。
   - Stout Pirate with Tricorne Hat and Skull Emblem（https://pixie.haus/pixelart/392053/stout-pirate-captain-tricorne-hat-ready-stance）：
     小尺寸的船長帽靠「深色帽身＋帽簷上緣一條金邊＋正面一顆白色骷髏」辨認。借鏡：金邊沿著翻起來的帽簷上緣、骷髏放在正面那片帽簷中間。
   - sailors pirates（https://opengameart.org/content/sailors-pirates）：48×64 的船長，帽子在側面是前尖後高的船形。借鏡：側面前緣伸出一個尖、後面翹起。
   畫法：帽頂（圓頂）在後面露出一小截，前面是三片往上翻的帽簷：正面那片的上緣（金邊 G）中間最低、兩側往外上方翹成兩個角（y-1），
   下緣在正面中間收成一個往下的尖（y7），尖上面一顆白色小骷髏（W，眼睛用描邊 O）。
   背面是一整片翻起來的後帽簷，上緣一條平的金邊，兩角一樣往外翹；側面是船形，前緣尖、後面翹起。
   面向右的 r 版照 fantasy.js 的 withR()：輪廓照原圖，亮面 1 與暗面 3 對調。
   座標：頭頂 y0、兩側到第 3、20 欄；眼睛 y11–14。三頭身畫布上緣 y=-2，帽子 y-2–y7，不用 TALL。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const NAME = "海盜帽";
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });

  /* 正面：兩個側角在第 0–1、22–23 欄翹到 y-1；金邊從側角斜下來，y2 橫過帽頂下緣；骷髏在第 9–14 欄 y3–5 */
  const FRONT = [
    ".........OOOOOO.........",
    "OO......O122223O......OO",
    "OGOOOOOO12222223OOOOOOGO",
    "O2GGOOO1222222223OOOGG3O",
    "O222GGGGGGGGGGGGGGGG223O",
    "OO12222222WWWW22222223OO",
    "..O122222WOWWOW222223O..",
    "....OO12222WW22223OO....",
    "......OOO122223OOO......",
    ".........OOOOOO.........",
  ];

  /* 側面（面向左）：船形，前緣（畫面左邊）伸出一個尖在 y3，後面（右邊）翹到 y-1；帽頂在中間偏後 */
  const SIDE = [
    "..........OOOOOO........",
    ".........O122223O....OO.",
    "........O12222223O..OG3O",
    "....OOOOO12222222OOOG23O",
    "..OOGGGGGGGGGGGGGGGG223O",
    "OOG12222222222222222223O",
    ".OO122222222222222223OO.",
    "...OOO12222222222223OO..",
    "......OOOOOOOOOOOOOO....",
  ];

  /* 背面：後帽簷一整片翻起來，上緣一條平的金邊，兩角往外翹 */
  const BACK = [
    ".........OOOOOO.........",
    "OO.....OO122223OO.....OO",
    "OGOOOOO1222222223OOOOOGO",
    "O1GGGGGGGGGGGGGGGGGGGG3O",
    "O1222222222222222222223O",
    ".O12222222222222222223O.",
    "..OO12222222222222223OO.",
    "....OOOOOOOOOOOOOOOO....",
  ];

  /* 左前：正面的尖角轉到第 9–10 欄（臉的中線），遠側（左）那片帽簷短、近側（右）那片長；骷髏跟著到第 7–12 欄 */
  const DIAG = [
    "..........OOOOOO........",
    "OO.......O122223O.....OO",
    "OGOOOOOOO12222223OOOOOGO",
    "O2GOOOOO1222222223OOGG3O",
    "O22GGOOO12222222GGGG223O",
    "O1222GGGGGGGGGGG2222223O",
    ".O122222WWWW2222222223O.",
    "..O1222WOWWOW2222223OO..",
    "...OO122WW22223OOOO.....",
    ".....OOO1223OOO.........",
    "........OOO.............",
  ];

  /* 左後：背面的帽頂往左一格，近側（左）的角大、遠側（右）的角小一點 */
  const BDIAG = [
    "........OOOOOO..........",
    "OO.....O122223O......OO.",
    "OGOOOO12222222OOOOOOOGO.",
    "O1GGGGGGGGGGGGGGGGGGG3O.",
    "O122222222222222222223O.",
    ".O1222222222222222223O..",
    "..OO122222222222223OO...",
    "....OOOOOOOOOOOOOOO.....",
  ];

  EXTRA.push({ key:"acc", cat:"頭上", item:{ name: NAME, y:-2, rows: FRONT } });
  V["acc|" + NAME] = { ...(V["acc|" + NAME] || {}), ...withR({
    side: { y:-2, rows: SIDE },
    back: { y:-2, rows: BACK },
    diag: { y:-2, rows: DIAG },
    bdiag: { y:-2, rows: BDIAG },
  }) };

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
  FIT[NAME] = (acc, hair) => { const k = crownTop(hair); return k > 0 ? { ...acc, y: acc.y + k } : acc; };
})();
