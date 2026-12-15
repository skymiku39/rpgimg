/* 護目鏡（配件・中性，2026-12-09）：蒸汽龐克的雙圓鏡片護目鏡兩件——「護目鏡（頭上）」推到額頭／頭髮上，「護目鏡（戴上）」戴在眼睛上。
   參考：
   - https://opengameart.org/content/goggles （LPC／Cabbit 角色用的 goggles 外衣層，64×64、48×64）：
     護目鏡做成獨立的一層，四個方向都畫；從背後看只剩一條橫過後腦的帶子。借鏡：背面只畫帶子和扣環，側面鏡片變成往前凸的短筒。
   - https://terraria.wiki.gg/wiki/Steampunk_Goggles （Terraria 的 Steampunk Goggles，小尺寸裝飾品）：
     黃銅色的粗圓框、兩片鏡片中間一小段鼻橋、鏡片左上一格反光。借鏡：框用金色 G（不管配件選什麼顏色都讀得出是黃銅），
     鏡片用淺藍 T 加一格白色 W 反光，框外再包一圈描邊，淺色皮膚上才看得到框。
   - https://origin.pixie.haus/pixelart/656157/young-adventurer-goggles-idle-animation-106x106 （頭頂推著飛行護目鏡的冒險者）：
     推到頭上的護目鏡壓在瀏海上面、比戴上時扁（鏡片朝上，看到的是斜的），帶子沿著頭髮外框繞過頭。
     借鏡：頭上版鏡片只畫五列高、下緣一列描邊當鏡框的厚度；帶子在頭髮外框外面一格收尾（同頭帶）。
   顏色：框與鏡橋 G（金）、鏡片 T（淺藍）＋W（反光）、帶子用配件色（2 上緣、3 下緣、O 描邊；選棕色最像皮帶）。
   方向：五個方向手畫；面向右的 rside、rdiag、rbdiag 照 fantasy.js 的 withR()（輪廓照原圖、亮面 1 與暗面 3 對調）。
   貼合髮型（window.ACC_FIT）：
   - 帶子那兩列：每個方向指定帶子從哪一欄（錨點）往外接，主程式傳進來的頭髮（已轉好方向）在那一列最外面一格的外面一格收尾（描邊 O），
     蓬蓬捲、鮑伯頭這種寬的頭髮帶子跟著拉長，頭髮窄的至少留一格帶子。
   - 頭上版另外照頭頂高度整副往下移（平頭 2 列、刺刺短髮 1 列，同魔女帽、貝雷帽）。
   座標：頭的外框 y3–18、第 5–18 欄；眼睛 y11–14（第 6–8、15–17 欄），嘴 y15–16 第 11–12 欄；左前遠側眼睛第 6–7 欄、近側第 11–13 欄、嘴第 9–10 欄；
   側面眼睛第 7–9 欄、嘴第 6–7 欄。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });
  const add = (name, cat, front, views) => {
    EXTRA.push({ key:"acc", cat, item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...withR(views) };
  };

  /* ---------- 貼合髮型 ---------- */
  const grid = p => {                                     // 部件攤成 24 欄（照 hair-more.js 的 grid()）
    const x0 = p.x || 0, sides = p.mirror === "both" ? [0, 1] : p.mirror === "right" ? [1] : [0];
    return { y0: p.y, g: p.rows.map(row => {
      const o = Array(24).fill(".");
      for (let c = 0; c < row.length; c++) if (row[c] !== ".") for (const f of sides) { const gx = f ? 23 - (x0 + c) : x0 + c; if (gx >= 0 && gx < 24) o[gx] = row[c]; }
      return o;
    }) };
  };
  const crownTop = h => {                                 // 頭頂：一列裡第 6–17 欄連續 4 格以上的頭髮
    for (let r = 0; r < h.g.length; r++) { let n = 0; for (let c = 6; c <= 17; c++) { n = h.g[r][c] !== "." ? n + 1 : 0; if (n >= 4) return h.y0 + r; } }
    return 0;
  };
  const HEAD = y => y === 3 ? [8, 15] : y === 4 ? [6, 17] : y >= 5 && y <= 16 ? [5, 18] : null;   // 頭的外框
  /* STRAP[名稱][方向] = { ys:[帶子的列], L:左邊的錨點欄, R:右邊的錨點欄 }：錨點那欄（含）往外重畫成帶子 */
  const STRAP = {};
  const fitStrap = (name, sinkIt) => (acc, hair, dir) => {
    const sp = STRAP[name][dir]; if (!sp) return acc;
    const h = grid(hair), dy = sinkIt ? Math.max(0, crownTop(h)) : 0;
    const a = grid(acc), rows = a.g.map(r => r.slice());
    for (const y0 of sp.ys) {
      const y = y0 + dy, row = rows[y0 - a.y0]; if (!row) continue;          // 整副往下移 dy，帶子在部件裡還是同一列
      const hr = h.g[y - h.y0] || [], hd = HEAD(y) || [12, 11];
      let L = hd[0], R = hd[1];
      hr.forEach((ch, c) => { if (ch !== ".") { L = Math.min(L, c); R = Math.max(R, c); } });
      /* 正面、背面頭髮比鏡片窄（平頭）時帶子藏到頭後面，不畫；其他方向帶子是橫過頭髮的，至少畫到錨點 */
      const fb = dir === "front" || dir === "back";
      if (sp.L != null) {
        const A = sp.L, ch = row[A], t = Math.max(0, fb ? L - 1 : Math.min(L - 1, A - 1));
        for (let c = 0; c <= A; c++) row[c] = c < t ? "." : c === t ? "O" : ch;
      }
      if (sp.R != null && sp.edge) {
        /* 斜向（2026-12-16，混搭 U13）：帶子是繞到頭後面去的，收在頭髮或頭的外框上（描邊 O 蓋在外框那格），不伸出輪廓。
           sp.edge[i] 是第 i 條帶子列的頭外框欄（左前 18；左後耳朵那兩列 19、20）；頭髮比頭寬時收在頭髮最外面那格。 */
        const A = sp.R, ch = row[A], t = Math.min(23, Math.max(R, sp.edge[sp.ys.indexOf(y0)]));
        for (let c = Math.min(A, t); c < 24; c++) row[c] = c > t ? "." : c === t ? "O" : c >= A ? ch : row[c];
      } else if (sp.R != null) {
        const A = sp.R, ch = row[A], t = Math.min(23, fb ? R + 1 : Math.max(R + 1, A + 1));
        for (let c = A; c < 24; c++) row[c] = c > t ? "." : c === t ? "O" : ch;
      }
    }
    return { ...acc, x: 0, mirror: undefined, y: a.y0 + dy, rows: rows.map(r => r.join("")) };
  };

  /* ================= 護目鏡（戴上） =================
     正面：兩片 7×6 的圓鏡片蓋住眼睛（第 4–10、13–19 欄，y10–15），框 G、外圈描邊，鏡片左上一格 W 反光；
     鼻橋 y12 第 11–12 欄；帶子 y12–13 從鏡片外側接到頭髮外框。 */
  const ON = "護目鏡（戴上）";
  add(ON, "臉上", { y:10, rows: [
    "......OOO......OOO......",
    ".....OGGGO....OGGGO.....",
    "..O2OGWTTGOGGOGWTTGO2O..",
    "..O3OGTTTGO..OGTTTGO3O..",
    ".....OGGGO....OGGGO.....",
    "......OOO......OOO......",
  ] }, {
    /* 側面：鏡片變成往前凸的短筒：前緣 W／T 是鏡面、一欄金框 G，後面的眼罩筒用配件色（1 亮、2、3 暗，像皮革），帶子從筒的後面一路到後腦 */
    side: { y:10, rows: [
      "....OOOOOO..............",
      "...OWG112O..............",
      "...OTG222O22222222222O..",
      "...OTG333O33333333333O..",
      "....OOOOOO..............",
    ] },
    /* 背面：帶子橫過後腦，正中一個金色扣環 */
    back: { y:11, rows: [
      "..........OOOO..........",
      "..O2222222OGGO2222222O..",
      "..O3333333OGGO3333333O..",
      "..........OOOO..........",
    ] },
    /* 左前：遠側鏡片窄（第 5–9 欄）、近側鏡片完整（第 10–16 欄，外緣到耳朵），帶子從近側鏡片後面接到後腦 */
    diag: { y:10, rows: [
      "......OOO...OOO.........",
      ".....OGGGO.OGGGO........",
      ".....OTTGOOGWTTGO2222O..",
      ".....OTTGOOGTTTGO3333O..",
      ".....OGGGO.OGGGO........",
      "......OOO...OOO.........",
    ] },
    /* 左後：左緣（臉那側）露出近側鏡片的邊，帶子橫過後腦，扣環偏右 */
    bdiag: { y:10, rows: [
      "....OO..................",
      "...OGGO....OOOO.........",
      "...OGG22222OGGO222222O..",
      "...OGG33333OGGO333333O..",
      "...OGGO....OOOO.........",
      "....OO..................",
    ] },
  });
  STRAP[ON] = {
    front: { ys:[12, 13], L:3, R:20 },
    side:  { ys:[12, 13], R:20 },
    back:  { ys:[12, 13], L:9, R:14 },
    diag:  { ys:[12, 13], R:19, edge:[18, 18] },
    bdiag: { ys:[12, 13], R:20, edge:[19, 20] },
  };
  FIT[ON] = fitStrap(ON, false);

  /* ================= 護目鏡（頭上） =================
     正面：推到額頭上，鏡片朝上所以扁一點（五列高，下緣一列描邊是框的厚度），y2–6 壓在瀏海上；帶子 y4–5 接到頭髮外框。 */
  const UP = "護目鏡（頭上）";
  add(UP, "頭上", { y:2, rows: [
    "......OOO......OOO......",
    ".....OGGGO....OGGGO.....",
    "..O2OGWTTGOGGOGWTTGO2O..",
    "..O3OGTTTGO..OGTTTGO3O..",
    ".....OOOOO....OOOOO.....",
  ] }, {
    /* 側面：鏡片朝上壓在頭頂前緣：最上面是鏡面（W／T），下面一列金框，再下面是配件色的眼罩筒；帶子 y4–5 往後到後腦 */
    side: { y:1, rows: [
      "....OOOO................",
      "...OWTTTO...............",
      "...OGGGGO...............",
      "...O1122O22222222222O...",
      "....OOOOO33333333333O...",
    ] },
    back: { y:3, rows: [
      "..........OOOO..........",
      "..O2222222OGGO2222222O..",
      "..O3333333OGGO3333333O..",
      "..........OOOO..........",
    ] },
    diag: { y:2, rows: [
      "......OOO...OOO.........",
      ".....OGGGO.OGGGO........",
      ".....OTTGOOGWTTGO2222O..",
      ".....OTTGOOGTTTGO3333O..",
      ".....OOOOO.OOOOO........",
    ] },
    bdiag: { y:2, rows: [
      "....OO..................",
      "...OGGO....OOOO.........",
      "...OGG22222OGGO222222O..",
      "...OGG33333OGGO333333O..",
      "....OO.....OOOO.........",
    ] },
  });
  STRAP[UP] = {
    front: { ys:[4, 5], L:3, R:20 },
    side:  { ys:[4, 5], R:19 },
    back:  { ys:[4, 5], L:9, R:14 },
    diag:  { ys:[4, 5], R:19 },
    bdiag: { ys:[4, 5], R:20 },
  };
  FIT[UP] = fitStrap(UP, true);
})();
