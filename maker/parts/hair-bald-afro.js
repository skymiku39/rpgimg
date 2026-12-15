/* 光頭與爆炸頭（2026-12-09，瀏海與髮型「短髮・蓬鬆」）
   參考：
   - https://pixie.haus/pixelart/597570/muscular-fighter-ready-stance-sprite （光頭武僧：頭頂整片膚色，只在左上點一小塊高光、右側一條暗面，頭形靠描邊就看得出來）
   - https://opengameart.org/content/2d-character-monk （小尺寸的武僧行走圖：光頭兩側露出耳朵，背面的後腦也是膚色，不留髮際線）
   - https://opengameart.org/content/robina-character-sprite （爆炸頭在小尺寸角色上的輪廓：比頭寬一大圈、邊緣一顆顆凸起）
   - https://design.tutsplus.com/tutorials/how-to-draw-natural-afro-textured-hair--cms-31661 （afro 不要畫成完美的圓：輪廓用小捲凸起表現質感、明暗用一團團的捲而不是髮絲）
   借鏡：光頭只用皮膚的字元（S、s、K）加一兩格白色高光（w），不畫任何頭髮色；爆炸頭的輪廓是超橢圓再加週期性的凸起（一顆顆小捲），
   裡面不畫髮絲，改成每隔三格一顆「亮點＋右下暗點」的捲，整體明暗照左上的光源由亮到暗。

   - 光頭：正面頭頂就是素體的膚色，只加高光與右側暗面。背面、側面、斜向主程式會鋪一層頭髮色的後腦（BACKCAP、CAP_SIDE、DIAG_CAP、BDIAG_CAP），
     所以這幾個方向照素體的頭形畫一整片膚色蓋回去（K 是膚色的描邊），側面與背面另畫耳朵。頭頂在 y3，主程式的 ACC_FIT（crownTop）會自動把皇冠、帽子往下移三列。
   - 爆炸頭：頭頂到 y=-2（部件的上限），左右各比頭寬三格（第 1–22 欄），下緣蓋到 y14–16。正面瀏海是一排小捲停在 y8；兩側垂到臉頰。
     頭上的配件照頭頂高度往上抬（見檔案最後的 ACC_FIT）。
   - 面向右：兩種都由同一個產生函式以相反的光向做 rside、rdiag、rbdiag，翻轉後高光仍在左上。 */
(function () {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const put = (id, d) => { V[id] = { ...(V[id] || {}), ...d }; };

  /* ================= 光頭 =================
     素體的頭（y3–16，跟 index.html 的 BASE、DIAG_HEAD、BDIAG_HEAD 同形）。主程式在外掛之後才定義，所以抄一份。 */
  const HEAD = [
    "........OOOOOOOO........",
    "......OOSSSSSSSSOO......",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    "......OSSSSSSSSSSO......",
  ];
  const D_HEAD = HEAD.slice(0, 9).concat([
    ".....OSSSSSSSSSsSSO.....",
    ".....OSSSSSSSSSsOSO.....",
    ".....OSSSSSSSSSSsSO.....",
    ".....OSSSSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSO......",
  ]);
  const B_HEAD = HEAD.slice(0, 9).concat([
    ".....OSsSSSSSSSSSSO.....",
    ".....OSsOSSSSSSSSSO.....",
    ".....OSSsSSSSSSSSSO.....",
    ".....OSSSSSSSSSSSSO.....",
    "......OSSSSSSSSSSO......",
  ]);
  /* 光頭的一個方向：取頭形裡 keep(y, c) 為真的格子，O→K；右側內緣一欄、後頸兩列換成暗面 s；左上一小塊白色高光。
     lit = 1 光從左（照原樣畫）、-1 光從右（r 版，翻轉後回到左上），axis 是左右對調的軸（側面 23、斜向 24） */
  const bald = (head, keep, shine, lit = 1, axis = 23, ears = []) => {
    const g = head.map(r => [...r].map(ch => ch === "O" ? "K" : ch));
    const rows = g.map((r, i) => r.map((ch, c) => {
      const y = 3 + i;
      if (ch === "." || !keep(y, c)) return ".";
      if (ch !== "S") return ch;
      const dark = lit > 0 ? r[c + 1] === "K" : r[c - 1] === "K";        // 背光那側貼著描邊的一欄
      return dark && y >= 5 || y >= 15 ? "s" : "S";
    }));
    for (const [y, c] of shine) { const cc = lit > 0 ? c : axis - c, row = rows[y - 3]; if (row[cc] === "S" || row[cc] === "s") row[cc] = "w"; }
    for (const [y, c, ch] of ears) { const cc = lit > 0 ? c : axis - c; rows[y - 3][cc] = ch; }
    return { y: 3, rows: rows.map(r => r.join("")) };
  };
  const ALL = () => true;
  const SHINE = [[5, 8], [5, 9], [6, 7]];                                   // 正面、背面：頭頂左上
  /* 正面：頭頂兩列（y3–4）與高光、右側暗面，其他交給素體（臉在下面，不能蓋）。y3 整列畫出來，crownTop 才認得頭頂在 y3 */
  const FRONT = bald(HEAD, (y, c) => y <= 4 || (y <= 9 && (c <= 9 || c >= 17)), SHINE);
  /* 背面：耳朵在頭的兩側 y11–14 */
  const EAR_L = [[11, 4, "K"], [12, 3, "K"], [12, 4, "S"], [13, 3, "K"], [13, 4, "s"], [14, 4, "K"]];
  const EAR_B = EAR_L.concat(EAR_L.map(([y, c, ch]) => [y, 23 - c, ch]));
  const BACK = bald(HEAD, ALL, SHINE, 1, 23, EAR_B);
  /* 側面（面向左）：主程式的 CAP_SIDE 蓋第 12 欄以後，照樣蓋回膚色；耳朵在第 11–14 欄 y11–14 */
  /* 耳朵照 hair-more.js 短髮露出的耳朵：前緣接臉頰不描邊，只有後緣一條描邊，不然小尺寸看起來像一個圈 */
  const EAR_S = [[11, 12, "K"], [12, 11, "S"], [12, 12, "s"], [12, 13, "K"], [13, 11, "s"], [13, 12, "S"], [13, 13, "K"], [14, 12, "K"]];
  const sideKeep = (y, c) => c >= 11 || y <= 6;
  const SIDE_SH = [[4, 8], [4, 9], [5, 7]];                                  // 側面：前額上方
  /* 左前：DIAG_CAP 蓋 y≤11 第 15 欄以後、y12–16 第 17 欄以後；近側耳朵（第 15–16 欄）在素體裡已經有了 */
  const diagKeep = (y, c) => (y <= 11 ? c >= 15 : c >= 17) || y <= 6;
  const DIAG_SH = [[5, 7], [5, 8], [6, 6]];
  /* 左後：BDIAG_CAP 蓋整顆頭，只留 y12–16 第 6–8 欄的臉頰與耳朵 */
  const bdiagKeep = (y, c) => !(y >= 12 && c <= 8);
  const BDIAG_SH = [[5, 9], [5, 10], [6, 8]];
  const EAR_BD = [[12, 18, "K"], [12, 19, "K"], [13, 19, "s"], [13, 20, "K"], [14, 19, "K"]];   // 遠側耳朵從右緣露一點

  window.EXTRA.push({ key: "front", cat: "短髮・蓬鬆", g: "偏男", item: { name: "光頭", ...FRONT } });
  put("front|光頭", {
    back: BACK,
    side: bald(HEAD, sideKeep, SIDE_SH, 1, 23, EAR_S),
    diag: bald(D_HEAD, diagKeep, DIAG_SH, 1, 24),
    bdiag: bald(B_HEAD, bdiagKeep, BDIAG_SH, 1, 24, EAR_BD),
    rside: bald(HEAD, (y, c) => sideKeep(y, c), SIDE_SH, -1, 23, EAR_S),
    rdiag: bald(D_HEAD, diagKeep, DIAG_SH, -1, 24),
    rbdiag: bald(B_HEAD, bdiagKeep, BDIAG_SH, -1, 24, EAR_BD),
  });

  /* ================= 爆炸頭 =================
     形狀：以 (cx, cy) 為中心、半徑 rx、ry 的超橢圓（指數 p，比圓飽滿），半徑隨角度加一點週期起伏 → 邊緣一顆顆小捲。
     hole(y, c) 為真的格子是臉（不畫）。描邊：形狀內、四鄰有形狀外的格子。
     明暗：光從左上，L = −dx·0.55 − dy·0.8（r 版 dx 反號）；1 亮、2 底、3 暗、4 最暗。
     捲：每隔三欄、兩列錯開一格放一顆，中心亮一階、右下那格暗一階；亮的那半邊的捲中心直接用 1（點狀高光）。 */
  const Y0 = -2;
  const afro = (o, lit = 1) => {
    const { cx, cy, rx, ry, bottom, hole = () => false, n = 20, br = 1.6, ph = 0 } = o;
    /* 雲朵形：一個橢圓，加上沿著它的邊等距排的 n 顆小圓（半徑 br）＝一顆顆小捲 */
    const lobes = [];
    for (let i = 0; i < n; i++) { const a = ph + i * 2 * Math.PI / n; lobes.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    const H = bottom - Y0 + 1;
    const inside = (y, c) => {
      if (y < Y0 || y > bottom || c < 0 || c > 23 || hole(y, c)) return false;
      if (((c - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) return true;
      return lobes.some(([lx, ly]) => (c - lx) ** 2 + (y - ly) ** 2 <= br * br);
    };
    /* 捲的格點：每四欄一顆，隔列錯開兩欄 */
    const curl = (c, y) => (y - Y0) % 2 === 1 && (c + ((y - Y0 - 1) / 2 % 2) * 2) % 4 === 1;
    const rows = [];
    for (let i = 0; i < H; i++) {
      const y = Y0 + i;
      let s = "";
      for (let c = 0; c < 24; c++) {
        if (!inside(y, c)) { s += "."; continue; }
        if (!inside(y - 1, c) || !inside(y + 1, c) || !inside(y, c - 1) || !inside(y, c + 1)) { s += "O"; continue; }
        const dx = (c - cx) / (rx + br) * lit, dy = (y - cy) / (ry + br);
        let L = -dx * 0.6 - dy * 0.9;
        if (!inside(y + 2, c) || !inside(y, c + 2 * lit)) L -= 0.3;          // 背光那側的外圈暗一點，形狀才圓
        let t = L > 0.45 ? 1 : L > -0.2 ? 2 : L > -0.7 ? 3 : 4;
        if (curl(c, y)) t = Math.max(1, t - 1);                               // 捲的頂端亮一階（亮的那半邊就是點狀高光）
        else if (curl(c, y - 1) || curl(c - lit, y - 1)) t = Math.min(4, t + 1);   // 捲的下緣暗一階
        s += String(t);
      }
      rows.push(s);
    }
    return { y: Y0, rows, afro: true };
  };

  /* 各方向的形狀 */
  /* 瀏海的下緣：y8 一排小捲（每三欄垂一格到 y9） */
  const fringe = (y, c, a, b) => c >= a && c <= b && (y >= 10 || y === 9 && (c - a) % 3 !== 1);
  const FRONT_A = { cx: 11.5, cy: 6.2, rx: 9.6, ry: 7.4, bottom: 16, hole: (y, c) => fringe(y, c, 5, 18) };
  const BACK_A = { cx: 11.5, cy: 6.8, rx: 9.6, ry: 8, bottom: 17 };
  const SIDE_A = { cx: 12.8, cy: 6.6, rx: 9.2, ry: 7.8, bottom: 17, hole: (y, c) => fringe(y, c, 0, 10) };
  const DIAG_A = { cx: 12.2, cy: 6.6, rx: 9.6, ry: 7.8, bottom: 17, hole: (y, c) => fringe(y, c, 5, 15) || c >= 5 && c <= 16 && y >= 14 };
  const BDIAG_A = { cx: 11.8, cy: 6.8, rx: 9.6, ry: 8, bottom: 17, hole: (y, c) => y >= 12 && c <= 8 && c >= 4 };

  window.EXTRA.push({ key: "front", cat: "短髮・蓬鬆", item: { name: "爆炸頭", ...afro(FRONT_A) } });
  put("front|爆炸頭", {
    back: afro(BACK_A),
    side: afro(SIDE_A), diag: afro(DIAG_A), bdiag: afro(BDIAG_A),
    rside: afro(SIDE_A, -1), rdiag: afro(DIAG_A, -1), rbdiag: afro(BDIAG_A, -1),
  });

  /* ================= 頭上配件貼合爆炸頭 =================
     爆炸頭的頭頂（y-2）比一般髮型（y0）高兩列，hair-more.js 的 sink() 只往下移。這裡包一層：頭髮是爆炸頭時，
     皇冠、光環、貓耳、兔耳、惡魔角、貝雷帽、棒球帽、魔女帽、神官帽往上抬，最多兩列、最高抬到 y-2（部件的上限）。
     試過一律抬兩列：三頭身沒有畫布上面的空間，皇冠只剩最下面一列、魔女帽只剩帽簷；兩頭半的加高魔女帽（y-7 起）帽尖也會被切。
     所以只抬到 y-2：貓耳、惡魔角、貝雷帽（y-1）抬一列，從 y-2 起的皇冠、棒球帽、魔女帽不動，嵌在頭髮頂端（像戴在蓬髮上壓下去一點）。 */
  /* 認爆炸頭：部件帶 afro 旗標（方向轉換後沒留下時，退而看形狀：從 y-2 起、第一列第 6–17 欄有連續 4 格以上） */
  const isAfro = hair => !!hair && !!hair.rows && (hair.afro || (hair.mir || hair.name) === "爆炸頭"
    || hair.y === Y0 && /[^.]{4,}/.test((hair.rows[0] || "").slice(6, 18)));
  const lift = acc => Math.max(0, Math.min(2, acc.y - Y0));
  for (const n of ["光環", "皇冠", "貓耳", "兔耳", "惡魔角", "貝雷帽", "魔女帽", "棒球帽", "神官帽"]) {
    const f = FIT[n];
    FIT[n] = (acc, hair, dir) => isAfro(hair) ? { ...acc, y: acc.y - lift(acc) } : f ? f(acc, hair, dir) : acc;
  }
  /* 光環（2026-12-12）：從 y-2 起，照上面的規則不抬，圈直接壓在爆炸頭的頂上（兩頭身正面像一條平線）。
     兩頭半、兩頭身抽列後畫布上面有空位（img.over，5／9 列），所以整圈抬三列到 y-5，跟頭髮之間留一列空隙，同一般髮型浮在頭頂上的樣子。
     三頭身（2026-12-16，P6 剩下的）：主程式 headRoom() 會把整個角色往下移、讓出畫布上面的列，但腳底下最多只剩一列，
     所以只抬一列到 y-3，圈少壓進頭髮一列，背面方向從只剩畫布第 0 列變成露出兩列。厚底鞋、木屐沒有空位，抬上去那列照舊切掉。 */
  const haloFit = FIT["光環"];
  FIT["光環"] = (acc, hair, dir, heads) => isAfro(hair) && heads ? { ...acc, y: acc.y - (heads !== 3 ? 3 : 1) } : haloFit(acc, hair, dir, heads);
})();
