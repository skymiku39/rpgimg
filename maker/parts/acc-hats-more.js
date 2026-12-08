/* 更多帽子（2026-12-09）：毛帽、草帽（配件，頭上，中性）。格式同 fantasy.js（EXTRA、VIEWS、ACC_FIT、MASK_HAIR）。
   參考：
   - https://padespanaki.itch.io/cozy-beanies（Cozy Beanies，像素毛帽素材）：毛帽靠「圓頂＋一圈比帽身寬一點的反折帽口＋頂上一顆圓毛球」三段輪廓辨認，
     帽口用直條明暗表現羅紋。→ 帽口比圓頂左右各寬一格（看得出反折）、帽口直條 2／3 交替、毛球用白色 W 四格寬兩列。
   - https://pixie.haus/pixelart/195101/straw-boater-hat-floral-ribbon-design（straw boater hat）：草帽是淺黃到棕的明暗，
     編織紋用規律的暗點，帽冠底部一圈緞帶。→ 草帽本體用配件色、交錯的暗點當編織紋，帽冠底部一圈 R（領結色）緞帶。
   - https://pixie.haus/pixelart/195098/sunflower-hat-blue-ribbon-nostalgic-asset（sunflower hat）：緞帶只要一兩列細細一條、
     顏色跟帽子對比就讀得出來；帽簷比帽冠寬很多。→ 緞帶兩列（R、r），帽簷伸到第 0–23 欄，側面帽簷只有一列厚。
   畫法：先畫輪廓字元，再由 fill() 依光源上色（面向右的 r 版用同一個輪廓、光源反過來，翻轉後亮面回到左上）。
     O 描邊、W 白（毛球）、R／r 緞帶；
     # 草：左緣 1、右緣 3，其餘 2，(x + 2y) % 4 === 0 的格子是編織的暗點 3；- 帽簷的下緣（暗一階：3，暗點 4）；
     % 毛帽圓頂：左緣 1、右緣 3、其餘 2；d 圓頂最下面一列的影子 3；k 帽口羅紋：偶數欄 2、奇數欄 3，左緣 1；K 帽口反折的上緣（受光）：偶數欄 1、奇數欄 2。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const add = (name, front, views) => {
    EXTRA.push({ key:"acc", cat:"頭上", item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...views };
  };
  /* rows 用輪廓字元畫，flip = true 是面向右的 r 版（光從右邊來，整張翻轉後回到左上） */
  const fill = (y0, rows, flip) => rows.map((row, r) => {
    const y = y0 + r, out = [...row];
    for (let x = 0; x < 24; x++) {
      const ch = row[x];
      if (!"#-%dkK".includes(ch)) continue;
      const same = c => c !== undefined && "#-%dkK".includes(c);
      const edgeL = !same(row[x - 1]), edgeR = !same(row[x + 1]);
      const lit = flip ? edgeR : edgeL, shade = flip ? edgeL : edgeR;
      const wx = flip ? 23 - x : x, dot = (wx + 2 * y) % 4 === 0;
      if (ch === "#") out[x] = lit ? "1" : shade || dot ? "3" : "2";
      else if (ch === "-") out[x] = dot ? "4" : "3";
      else if (ch === "%") out[x] = lit ? "1" : shade ? "3" : "2";
      else if (ch === "d") out[x] = "3";
      else if (ch === "k") out[x] = lit ? "1" : (flip ? 23 - x : x) % 2 ? "3" : "2";
      else if (ch === "K") out[x] = (flip ? 23 - x : x) % 2 ? "2" : "1";
    }
    return out.join("");
  });
  const shift = (rows, n) => rows.map(r => n > 0 ? (".".repeat(n) + r).slice(0, 24) : (r + ".".repeat(-n)).slice(-n));
  /* 五個方向（front、side、back、diag、bdiag）＋ r 版 */
  const views = (y, shapes) => {
    const v = {};
    for (const d of ["side", "back", "diag", "bdiag"]) v[d] = { y, rows: fill(y, shapes[d], false) };
    for (const d of ["side", "diag", "bdiag"]) v["r" + d] = { y, rows: fill(y, shapes[d], true) };
    return v;
  };

  /* 頭頂（cols 6–17 裡一列連續 4 格以上的頭髮）在第幾列：一般髮型 y0、刺刺短髮 y1、平頭 y2（同 hair-more.js、fantasy.js） */
  const crownTop = p => {
    const x0 = p.x || 0, sides = p.mirror === "both" ? [0, 1] : p.mirror === "right" ? [1] : [0];
    for (let r = 0; r < p.rows.length; r++) {
      const o = Array(24).fill(".");
      for (let c = 0; c < p.rows[r].length; c++) if (p.rows[r][c] !== ".") for (const f of sides) { const gx = f ? 23 - (x0 + c) : x0 + c; if (gx >= 0 && gx < 24) o[gx] = "x"; }
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = o[c] !== "." ? run + 1 : 0; if (run >= 4) return p.y + r; }
    }
    return 0;
  };

  /* ================= 毛帽 =================
     貼著頭頂的圓頂（y0–y3）、反折的羅紋帽口（y4–6，跟圓頂最寬處一樣寬、外框在第 3、20 欄，蓋住兩側鬢角；比圓頂寬會像香菇）、頂上一顆白色毛球（y-2–y0）。
     帽口下緣在 y7，瀏海從 y8 露出來。罩住整個頭頂，加進 MASK_HAIR，帽子輪廓外的頭髮（刺刺短髮的尖、蓬蓬捲的頂）擦掉。 */
  const POM = [
    "..........OOOO..........",
    ".........OWWWWO.........",
  ];
  const BEANIE = [
    ".......OOOWWWWOOO.......",          // y0：毛球下半壓在圓頂上緣
    ".....OO%%%%%%%%%%OO.....",
    "....O%%%%%%%%%%%%%%O....",
    "...O%%%%%%%%%%%%%%%%O...",
    "...OKKKKKKKKKKKKKKKKO...",          // y4：反折的上緣受光
    "...OkkkkkkkkkkkkkkkkO...",
    "...OkkkkkkkkkkkkkkkkO...",
    "...OOOOOOOOOOOOOOOOOO...",
  ];
  const beanie = POM.concat(BEANIE);
  /* 側面：毛球往後腦偏一格（帽子戴得稍微往後），圓頂往後多鼓一格 */
  const beanieSide = shift(POM, 1).concat([
    ".......OOOOWWWWOOO......",
    ".....OO%%%%%%%%%%%OO....",
    "....O%%%%%%%%%%%%%%%O...",
    "...O%%%%%%%%%%%%%%%%O...",
    "...OKKKKKKKKKKKKKKKKO...",
    "...OkkkkkkkkkkkkkkkkO...",
    "...OkkkkkkkkkkkkkkkkO...",
    "...OOOOOOOOOOOOOOOOOO...",
  ]);
  add("毛帽", { y:-2, rows: fill(-2, beanie, false) }, views(-2, {
    side: beanieSide,
    back: beanie,
    diag: shift(beanie, 1),                                 // 左前：頭頂中心往右一格（同貝雷帽）
    bdiag: beanie,
  }));
  /* 頭頂低的髮型（平頭、刺刺短髮）不移：帽口要壓在額頭同一個高度，多出來的空間就是帽子本身的高度，頭髮被 MASK_HAIR 擦掉 */

  /* ================= 草帽 =================
     帽冠 y-2–y3（第 6–17 欄）、帽冠底部兩列緞帶（R、r）、寬帽簷 y3–y6 伸到第 0–23 欄，比頭寬。
     正面的帽簷看得到上面一片（y4），前緣中間那段是帽簷的下緣（-，暗一階）；側面帽簷只有一列厚的一條。
     帽簷蓋住頭髮的上半，帽冠兩側、帽簷以上的頭髮用 MASK_HAIR 擦掉。帽簷最下面一列（y6）要從第 1 欄畫到第 22 欄，
     不然 maskHair() 會把帽簷下緣兩邊的頭髮也當成輪廓外擦掉。 */
  const CROWN = [
    ".........OOOOOO.........",
    ".......OO######OO.......",
    "......O##########O......",
    "......O##########O......",
    "......ORRRRRRRRRRO......",
  ];
  const BRIM = [
    "..OOOOOrrrrrrrrrrOOOOO..",          // y3：緞帶下半＋帽簷後緣
    "OO####################OO",
    "O###----------------###O",           // y5：靠近鏡頭的帽簷前緣，看得到下緣
    ".OOOOOOOOOOOOOOOOOOOOOO.",
  ];
  const straw = CROWN.concat(BRIM);
  /* 側面：帽簷是一列厚的一條，前（左）後一樣長 */
  const strawSide = CROWN.concat([
    "OOOOOOOrrrrrrrrrrOOOOOOO",
    "O######################O",
    ".OOOOOOOOOOOOOOOOOOOOOO.",
  ]);
  /* 左前：帽冠往右一格（頭頂中心），帽簷前緣偏向臉那側（左） */
  const strawDiag = shift(CROWN, 1).concat([
    "..OOOOOOrrrrrrrrrrOOOO..",
    "OO####################OO",
    "O##----------------###O.",
    ".OOOOOOOOOOOOOOOOOOOOO..",
  ]).map(r => r.length < 24 ? (r + "........................").slice(0, 24) : r);
  /* 背面、左後：看到的是帽簷後半，一樣有下緣 */
  add("草帽", { y:-2, rows: fill(-2, straw, false) }, views(-2, {
    side: strawSide,
    back: straw,
    diag: strawDiag,
    bdiag: straw,
  }));
  /* 頭頂低的髮型整頂往下移（同貝雷帽、魔女帽的 sink） */
  FIT["草帽"] = (acc, hair) => { const k = crownTop(hair); return k > 0 ? { ...acc, y: acc.y + k } : acc; };
})();
/* 罩住頭頂的帽子：輪廓外的頭髮擦掉（index.html 的 maskHair） */
window.MASK_HAIR = Object.assign(window.MASK_HAIR || {}, { "毛帽": true, "草帽": true });
