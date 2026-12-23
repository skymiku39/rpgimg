/* 頭上配件：學士帽、警帽（2026-12-09）。格式同 fantasy.js（EXTRA、VIEWS、withR、ACC_FIT），中性。
   參考：
   - https://icons8.com/icons/set/graduation-cap （pixels 風格的學士帽圖示）：方帽頂板畫成扁的菱形／梯形，中間一顆扣，
     流蘇從扣拉到板緣再垂下來，末端比繩子寬一格；帽身只是一圈貼頭的帶子。
   - https://pixie.haus/pixelart/330679/joyful-red-panda-graduation-attire （穿學士服的像素角色）：小人戴的時候頂板比頭寬、
     流蘇垂在臉旁邊，顏色用金色才跟深色帽子分得開。
   - https://opengameart.org/content/officer-character （CC0，32×32 警察行走圖）、https://elthen.itch.io/2d-pixel-art-cop-sprites ：
     小尺寸警帽靠「帽頂比頭寬的扁圓＋一條深色帽帶＋最深的帽簷」三層明度辨認，正前方一點亮色徽章就讀得出是警察；
     側面帽簷是一條往前斜的短線，背面看不到帽簷。
   座標：頭的外框 y3–18、第 5–18 欄；一般髮型的頭頂在 y0、兩側到第 3、20 欄。三頭身 y<-2 會被裁掉，所以兩頂帽子都從 y-2 起。
   顏色：主體用配件色（1 亮、2 中、3 暗、4 最暗、O 描邊），流蘇、扣、徽章用金色 G。沒有固定的黑色字元，
   警帽的帽簷用 O（配件色的描邊色）填、中間一條 4 當反光，配件選深藍、黑色時就是黑帽簷。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const add = (name, front, views) => {
    EXTRA.push({ key:"acc", cat:"頭上", item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...views };
  };
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });
  /* 把幾塊小圖疊到 h 列、24 欄的格子上（後疊的蓋前面的） */
  const lay = (h, ...items) => {
    const g = Array.from({ length: h }, () => Array(24).fill("."));
    for (const [x, y, art] of items) art.trim().split(/\s+/).forEach((line, r) => {
      for (let c = 0; c < line.length; c++) if (line[c] !== "." && g[y + r] && x + c >= 0 && x + c < 24) g[y + r][x + c] = line[c];
    });
    return g.map(r => r.join(""));
  };
  /* 左右相反，亮面仍在左邊（1、3 對調） */
  const flipLit = rows => rows.map(r => [...r].reverse().join("").replace(/[13]/g, c => c === "1" ? "3" : "1"));

  /* ================= 學士帽 =================
     頂板 y-2–y3：從正面稍微俯看是一條扁的菱形（y1 最寬，第 1–22 欄），前緣一列暗面是板子的厚度；
     帽身 y4–y5 是貼著額頭的一圈帶子，頭頂的頭髮被頂板蓋住，兩側的頭髮從帽身下面照常露出來。
     扣在板面正中（y-1），流蘇的繩子沿板面拉到右前角（角色的左邊），從第 21 欄垂到 y9，末端兩格寬。 */
  const BOARD = [
    "..........OOOO..........",
    "......OOO11GGG2OOO......",
    "..OOO1111111112GGG22OOO.",
    ".O11111111112222222GGGO.",
    "..OO3333333333333333OO..",
    "....OOOOOOOOOOOOOOOO....",
  ];
  const SKULL = [
    "....O12222222222223O....",
    "....OOOOOOOOOOOOOOOO....",
  ];
  /* 流蘇：從 y2 的板緣垂下來（x 是繩子那欄的左邊一格） */
  const TASSEL = `OGO OGO OGO OGO OGO OGGO OGGO .OO.`;
  const grad = (board, skull, tx) => lay(12, [0, 0, board.join(" ")], [0, 6, skull.join(" ")], [tx, 4, TASSEL]);
  const GRAD_FRONT = grad(BOARD, SKULL, 20);
  /* 背面：左右相反，流蘇在畫面左邊（還是角色的左邊）。板面亮暗（1、2）換回左亮右暗，前緣的厚度（3）不動 */
  const rev = r => [...r].reverse().join("");
  const BOARD_BACK = BOARD.map((r, i) => i <= 3 ? rev(r).replace(/[12]/g, c => c === "1" ? "2" : "1") : rev(r));
  const GRAD_BACK = lay(12, [0, 0, BOARD_BACK.join(" ")], [0, 6, flipLit(SKULL).join(" ")], [0, 4, `OGO OGO OGO OGO OGO OGGO OGGO .OO.`]);
  /* 側面（面向左）：頂板是一條兩列厚的平板，比頭前後都寬；扣在板上正中，流蘇垂在後腦（畫面右邊） */
  const GRAD_SIDE = lay(12,
    [10, 1, `OGO`],
    [0, 2, `
      .OOOOOOOOOOOOOOOOOOOOOO.
      .O11111111112222222GGGO.
      .OOOOOOOOOOOOOOOOOOOOOO.
      ....O1222222222223O.....
      ....O1222222222223O.....
      ....OOOOOOOOOOOOOOO.....`],
    [20, 5, `OGO OGO OGO OGGO OGGO .OO.`]);
  /* 左前：頂板轉成菱形、尖角朝左前方；扣在板面中間偏右（頭的中線往右一格），流蘇從右後角垂下來。
     板子下緣那一列（y4）跟帽身一樣寬（第 5–19 欄），右邊往後收的那幾格是板子底下的影子 4（2026-12-23，以前空著，露出一段頭髮） */
  const GRAD_DIAG = lay(12,
    [0, 0, `
      ............OOOO........
      ........OOOO11GG2OOO....
      ....OOOO11111111GG22OO..
      .OOO1111111111112222GGO.
      ..OO1111111111122222OGO.
      ....OO3333333333OOOOO...
      .....OOOOOOOOOOO444O....`],
    [0, 7, `
      .....O1222222222223O....
      .....OOOOOOOOOOOOOOO....`],
    [20, 5, `OGO OGO OGO OGO OGGO OGGO .OO.`]);
  /* 面向右的左前（rdiag，2026-12-12）：照面向左的座標畫「鏡像後的角色」，流蘇在角色的右邊＝遠側，
     所以繩子從扣往左拉到板子左邊的尖角、從第 1–3 欄垂下來（翻轉後在畫面右邊）。以前沿用 diag 整張翻轉，流蘇跑到畫面左邊。 */
  const put = (rows, r, c, s) => { rows[r] = rows[r].slice(0, c) + s + rows[r].slice(c + s.length); };
  const GRAD_RDIAG = GRAD_DIAG.slice();
  put(GRAD_RDIAG, 2, 16, "12"); put(GRAD_RDIAG, 3, 20, "22"); put(GRAD_RDIAG, 4, 21, "..");   // 拿掉右邊的繩子
  put(GRAD_RDIAG, 5, 21, "..");
  for (let r = 6; r < 12; r++) put(GRAD_RDIAG, r, 20, "....");
  put(GRAD_RDIAG, 2, 10, "GG"); put(GRAD_RDIAG, 3, 2, "GGGG"); put(GRAD_RDIAG, 4, 1, "OGO");   // 繩子往左拉到尖角
  for (let r = 5; r < 9; r++) put(GRAD_RDIAG, r, 1, "OGO");
  put(GRAD_RDIAG, 9, 0, "OGGO"); put(GRAD_RDIAG, 10, 0, "OGGO"); put(GRAD_RDIAG, 11, 0, ".OO.");
  /* 左後：同背面（頂板比頭寬，往左移一格流蘇會撞到板緣，跟騎士頭盔一樣不移）。
     面向右的左後（rbdiag）：鏡像後的角色流蘇在右邊＝遠側，就是正面那張（流蘇在畫面右邊，翻轉後在畫面左邊）。 */
  add("學士帽", { y:-2, rows: GRAD_FRONT }, withR({
    side: { y:-2, rows: GRAD_SIDE },
    back: { y:-2, rows: GRAD_BACK },
    diag: { y:-2, rows: GRAD_DIAG },
    bdiag: { y:-2, rows: GRAD_BACK },
  }));
  Object.assign(V["acc|學士帽"], { rdiag: relit({ y:-2, rows: GRAD_RDIAG }), rbdiag: relit({ y:-2, rows: GRAD_FRONT }) });

  /* ================= 警帽 =================
     大盤帽：帽頂 y-1–y3 是比頭寬的扁圓（第 0–23 欄），往下收到帽帶 y4（最暗的 4）；y5 一條金色帽繩把帽帶和帽簷分開，
     帽簷 y6–y7 比帽帶寬、往前下方彎，用描邊色 O 填、中間一條 4 當反光（配件選深藍、黑色時就是黑帽簷），蓋住額頭的瀏海上緣、停在眼睛上面。
     正前方一塊金色徽章（y2 四格、y3 兩格，盾形）在帽頂正面、帽帶上面。 */
  const POLICE_TOP = [
    "...OOOOOOOOOOOOOOOOOO...",
    ".OO111112222222222233OO.",
    "O1111122222222222222333O",
  ];
  const POLICE_FRONT = POLICE_TOP.concat([
    "O122222222GGGG222222333O",
    ".OO12222222GG22222233OO.",
    "..O444444444444444444O..",
    "..OGGGGGGGGGGGGGGGGGGO..",
    ".OOOO44444444444444OOOO.",
    "...OOOOOOOOOOOOOOOOOO...",
  ]);
  const POLICE_BACK = POLICE_TOP.concat([
    "O1222222222222222222333O",
    ".OO122222222222222233OO.",
    "..O444444444444444444O..",
    "..OOOOOOOOOOOOOOOOOOOO..",
  ]);
  add("警帽", { y:-1, rows: POLICE_FRONT }, withR({
    /* 側面：帽頂前高後低一點、往後鼓；徽章在前緣；帽簷從帽帶下緣往前下方伸出去 */
    side: { y:-1, rows: [
      "....OOOOOOOOOOOO........",
      "..OO111112222222OOOO....",
      ".O1111122222222222233OO.",
      ".OG12222222222222223333O",
      "..OGG222222222222333OO..",
      "...O4444444444444444O...",
      ".OOGGGGGOOOOOOOOOOOO....",
      "O4444OO.................",
      "OOOO....................",
    ] },
    back: { y:-1, rows: POLICE_BACK },
    /* 左前：整頂往右一格，徽章在第 9–12 欄（臉的中線那側），帽簷往左前方伸、右後被帽帶擋住 */
    diag: { y:-1, rows: [
      "....OOOOOOOOOOOOOOOOOO..",
      "..OO111112222222222233OO",
      ".O111112222222222222333O",
      ".O1222222GGGG2222222333O",
      "..OO122222GG22222233OO..",
      "...O44444444444444444O..",
      "..OGGGGGGGGGGGGGGOOOOO..",
      ".OOO44444444444OOO......",
      "..OOOOOOOOOOOOO.........",
    ] },
    /* 左後：背面，左緣露出一點帽簷 */
    bdiag: { y:-1, rows: POLICE_BACK.slice(0, 6).concat([
      ".OOOOOOOOOOOOOOOOOOOOO..",
      ".OO.....................",
    ]) },
  }));

  /* ================= 貼合髮型（ACC_FIT） =================
     同 hair-more.js 的 sink：頭頂（第 6–17 欄裡一列連續 4 格以上的頭髮）比一般髮型低幾列，整頂往下移幾列（平頭 2 列、刺刺短髮 1 列）。 */
  const crownTop = p => {
    const x0 = p.x || 0, sides = p.mirror === "both" ? [0, 1] : p.mirror === "right" ? [1] : [0];
    for (let r = 0; r < p.rows.length; r++) {
      const o = Array(24).fill(".");
      for (let c = 0; c < p.rows[r].length; c++) if (p.rows[r][c] !== ".") for (const f of sides) { const gx = f ? 23 - (x0 + c) : x0 + c; if (gx >= 0 && gx < 24) o[gx] = "#"; }
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = o[c] !== "." ? run + 1 : 0; if (run >= 4) return p.y + r; }
    }
    return 0;
  };
  const sink = (acc, hair) => { const k = crownTop(hair); return k > 0 ? { ...acc, y: acc.y + k } : acc; };
  FIT["學士帽"] = sink;
  FIT["警帽"] = sink;
})();
