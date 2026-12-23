/* 頭髮飾品（2026-12-09）：髮簪、大蝴蝶結（後）、星星髮夾。都是小件、偏女，適合放「配件 2」跟帽子一起戴。
   參考：
   - https://www.pixivision.net/en/a/11362（Pixivision 的簪插畫特輯）：簪頭的花與垂下的「びらびら」金屬垂飾是辨識重點，
     簪身斜插在髮髻後面、只露出兩端。像素版只留「一朵小花＋兩條金色垂飾＋一條斜的金線」。
   - https://pixie.haus/pixelart/432328/kitsune-white-fox-ears-and-tail-design（正面、背面對照的像素角色）：背後的大蝴蝶結
     在正面只從頭的輪廓外面露出翅膀的邊，背面才看到結和兩條垂帶；大蝴蝶結照這個分配，正面不畫結。
   - https://itch.io/post/13319232（LPC 素材的圖層討論）：髮髻／飾品在背面要疊在頭髮上面，正面要放到頭後面，
     不然看起來像黏在額頭。這裡用 ACC_FIT 在正面、左前把跟瀏海重疊的格子擦掉，飾品就像在頭後面。
   座標（部件座標）：頭髮的頭頂 y0 第 10–14 欄、y2 第 6–16 欄、y4 以下第 3–20 欄；頭的外框 y3–18、第 5–18 欄。
   只在一邊的（髮簪、星星髮夾）在角色的右邊（正面畫面左邊）：面向左時是遠側、面向右（rside、rdiag、rbdiag）是近側；
   背面換到畫面右邊。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const add = (name, front, views) => {
    EXTRA.push({ key:"acc", cat:"頭上", g:"偏女", item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...views };
  };
  /* lay(列數, [x, y, 圖], …)：把小圖（空白分隔的列）貼到 24 欄的空白列上，後貼的蓋前面（同 diag-acc.js） */
  const lay = (h, ...items) => {
    const g = Array.from({ length: h }, () => Array(24).fill("."));
    for (const [x, y, art] of items) art.trim().split(/\s+/).forEach((line, r) => {
      for (let c = 0; c < line.length; c++) if (line[c] !== "." && g[y + r] && x + c >= 0 && x + c < 24) g[y + r][x + c] = line[c];
    });
    return g.map(r => r.join(""));
  };
  const flipRows = rows => rows.map(r => r.split("").reverse().join(""));
  /* 亮面 1 與暗面 3 對調（面向右整張翻轉後，亮面才回到畫面左上） */
  const relit = rows => rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1"));
  /* 遠側：整件暗一階 */
  const dim = rows => rows.map(r => r.replace(/[123]/g, c => String(+c + 1)));

  /* ---------- 貼合髮型 ----------
     grid()：把部件攤成 24 欄；crownTop()：頭頂（一列連續 4 格以上的頭髮）在第幾列（同 hair-more.js），平頭、刺刺短髮比較低，整件往下移。
     behind()：在頭後面的飾品，把跟瀏海或頭（素體的頭的外框）重疊的格子擦掉，只露出頭的輪廓外面那一段。 */
  const grid = p => {
    const x0 = p.x || 0, sides = p.mirror === "both" ? [0, 1] : p.mirror === "right" ? [1] : [0];
    return { y0: p.y, g: p.rows.map(row => {
      const o = Array(24).fill(".");
      for (let c = 0; c < row.length; c++) if (row[c] !== ".") for (const f of sides) { const gx = f ? 23 - (x0 + c) : x0 + c; if (gx >= 0 && gx < 24) o[gx] = row[c]; }
      return o;
    }) };
  };
  const crownTop = h => {
    for (let r = 0; r < h.g.length; r++) {
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = h.g[r][c] !== "." ? run + 1 : 0; if (run >= 4) return h.y0 + r; }
    }
    return 0;
  };
  /* 素體的頭（正面、左前同一個外框）：y3 第 8–15 欄、y4 第 6–17 欄、y5–17 第 5–18 欄 */
  const inHead = (x, y) => y === 3 ? x >= 8 && x <= 15 : y === 4 ? x >= 6 && x <= 17 : y >= 5 && y <= 17 && x >= 5 && x <= 18;
  const fit = when => (acc, hair, dir) => {
    const h = grid(hair), dy = Math.max(0, crownTop(h));
    const a = grid(acc), y0 = a.y0 + dy;
    if (when(dir, !!acc.mir)) a.g.forEach((row, r) => {
      const y = y0 + r, hr = h.g[y - h.y0];
      row.forEach((ch, c) => { if (ch !== "." && ((hr && hr[c] !== ".") || inHead(c, y))) row[c] = "."; });
    });
    const { x, mirror, ...rest } = acc;
    return { ...rest, y: y0, rows: a.g.map(r => r.join("")) };
  };

  /* ================= 髮簪 =================
     簪頭一朵小花（配件色，中心金色 G），下面垂兩條金色垂飾、尾端一顆配件色的珠子；簪身是一條斜的金線，從花往另一邊斜插進頭髮。
     花在角色的右上後方：背面在畫面右上、簪身往左下；正面只從頭的左上角露出花和垂飾（簪尖試過從頭的右邊露出兩格，像一道刮痕，拿掉了）。
     面向左時花在遠側（側面、左前只從頭頂後面露出、暗一階），面向右時在近側（整朵在後腦上）。 */
  const FLOWER = `
    .O.O.
    O121O
    .1G2.
    O232O
    .O.O.`;
  const DANGLE = `
    G.G
    G.G
    2.G
    ..2`;
  const STICK_DL = `
    ....GO
    ...GO.
    ..GO..
    .GO...
    3O....`;                                                       // 往左下斜（背面）
  const STICK_DR = `
    OG....
    .OG...
    ..OG..
    ...OG.
    ....O3`;                                                       // 往右下斜
  const kanBack = lay(11, [9, 4, STICK_DL], [15, 0, FLOWER], [16, 5, DANGLE]);
  add("髮簪", { y:0, rows: lay(10, [1, 0, FLOWER], [1, 5, DANGLE]) }, {
    back: { y:0, rows: kanBack },
    side: { y:0, rows: dim(lay(10, [16, 0, FLOWER], [18, 5, DANGLE])) },            // 遠側：花從後腦頂露出、垂飾垂在後腦後面。花與垂飾的相對位置是正面的左右相反（2026-12-23，以前垂飾在花的右邊兩格外，跟花斷開）
    rside: { y:0, rows: lay(10, [12, 4, `.GO GO.`], [14, 0, FLOWER], [15, 5, DANGLE]) },        // 近側：垂飾掛在花下面、蓋在頭髮上（2026-12-12，以前在花右邊、浮在頭外）
    diag: { y:0, rows: dim(lay(10, [16, 0, FLOWER], [18, 5, DANGLE])) },
    rdiag: { y:0, rows: lay(10, [13, 4, `.GO GO.`], [15, 0, FLOWER], [16, 5, DANGLE]) },
    bdiag: { y:0, rows: lay(11, [10, 4, STICK_DL], [16, 0, FLOWER], [17, 5, DANGLE]) },
    rbdiag: { y:0, rows: relit(lay(11, [9, 4, STICK_DR], [4, 0, FLOWER], [4, 5, DANGLE])) },
  });
  /* 頭後面那幾張（正面、面向左的側面與左前），整支簪（花連垂飾）左右挪到垂飾貼著頭髮或頭的外緣（2026-12-12）：
     正面貼頭的左緣、側面與左前貼右緣，以垂飾那幾列（部件第 5 列以下）裡頭髮最寬的一列為準，挪完再照舊擦掉跟瀏海、頭重疊的格子。
     以前固定在原位，頭髮比較寬的列近側那條垂飾被擦掉、另一條跟頭髮隔一格浮在外面；配包包頭時花整朵畫在髮髻上，看起來更像垂飾離開了花；
     正面被擦剩一顆落單的黃點。挪動量限制在部件 24 欄內（爆炸頭這種很寬的頭髮，垂飾停在第 0／23 欄）。 */
  const kanFit = fit((dir, mir) => dir === "front" || (!mir && (dir === "side" || dir === "diag")));
  FIT["髮簪"] = (acc, hair, dir) => {
    if (acc.mir || !(dir === "front" || dir === "side" || dir === "diag")) return kanFit(acc, hair, dir);
    const a = grid(acc), h = grid(hair), y0 = a.y0 + Math.max(0, crownTop(h));
    const cols = r => a.g[r].map((ch, c) => ch !== "." ? c : -1).filter(c => c >= 0);
    const drop = a.g.map((_, r) => r).filter(r => r >= 5 && cols(r).length);
    if (!drop.length) return kanFit(acc, hair, dir);
    const dc = drop.flatMap(cols), c0 = Math.min(...dc), c1 = Math.max(...dc);
    let lo = 99, hi = -1;                                                     // 垂飾那幾列，頭髮或頭的最左、最右欄
    for (const r of drop) { const hr = h.g[y0 + r - h.y0]; for (let c = 0; c < 24; c++) if ((hr && hr[c] !== ".") || inHead(c, y0 + r)) { lo = Math.min(lo, c); hi = Math.max(hi, c); } }
    if (hi < 0) return kanFit(acc, hair, dir);
    let dx = dir === "front" ? lo - 1 - c1 : hi + 1 - c0;
    const all = a.g.flatMap((_, r) => cols(r)); dx = Math.max(-Math.min(...all), Math.min(23 - Math.max(...all), dx));
    const rows = a.g.map(row => { const o = Array(24).fill("."); row.forEach((ch, c) => { if (ch !== ".") o[c + dx] = ch; }); return o.join(""); });
    const { x, mirror, ...rest } = acc, out = kanFit({ ...rest, rows }, hair, dir);
    /* 爆炸頭、刺頭類（2026-12-23，混搭 P3）：頭髮比花還寬還高，花躲在後面只剩幾顆零碎的色點。花瓣與花心（描邊不算）露不到三分之二時，
       改成別在頭髮外緣的上面：不照瀏海擦，整支簪照畫，只擦跟臉（素體的頭）重疊的格子。位置跟上面一樣貼著外緣、不超出畫布。 */
    const petals = g => g.slice(0, 5).reduce((n, row) => n + [...row].filter(ch => ch !== "." && ch !== "O").length, 0);
    if (petals(out.rows) * 3 >= petals(rows) * 2) return out;
    return { ...out, rows: rows.map((row, i) => [...row].map((ch, c) => inHead(c, out.y + i) ? "." : ch).join("")) };
  };

  /* ================= 大蝴蝶結（後） =================
     綁在後腦上方、比頭還寬兩格的大蝴蝶結：背面是兩片翅膀（靠結的那側有一道摺痕 3）、中間的結、兩條往外岔開的垂帶。
     正面在頭後面，只從頭頂兩角和兩側露出翅膀的邊（ACC_FIT 擦掉跟瀏海、頭重疊的格子），不畫結和垂帶。
     側面：結在後腦，近側那片翅膀斜蓋在後腦上、遠側那片從後面露出尖，垂帶垂在後腦後面。 */
  const BOW = [
    "...OOOO..........OOOO...",
    "..O1122OO......OO2233O..",
    ".O112222OO....OO222233O.",
    ".O1222222OOOOOO2222233O.",
    ".O1222223O1222O3222233O.",
    ".O1222233O1223O3322233O.",
    ".O1223333OOOOOO3333333O.",
    "..O12233O.O23O.O33333O..",
    "...OOOOOO23OO32OOOOOO...",
    ".......O23O..O32O.......",
    "......O23O....O32O......",
    ".....O23O......O32O.....",
    ".....OOO........OOO.....",
  ];
  const bowSide = lay(13, [13, 0, `
    ..OOO.....
    .O1122O...
    O112223O..
    O1222233OO
    .O12233O23O
    ..OO33OO32O
    ....OOO.O3O.`], [19, 7, `
    O23O
    O32O
    .O23O
    .O32O
    .OOO`]);
  const bowDiag = lay(13, [4, 0, `
    ...OOO.............
    ..O122OO...........
    .O12222O...........
    O122223O...........
    .OOOOOO............`], [13, 0, `
    ......OOOO.
    ....OO2233O
    ...O222233O
    OOOO222333O
    O122O22333O
    O123O33333O
    OOOO3333OO.
    ...OOOOO...`], [16, 7, `
    O23O
    .O32O
    .O23O
    ..O32O
    ..OOO`]);
  const bowBdiag = lay(13, [0, 0, BOW.map(r => r.slice(0, 9)).join(" ")], [9, 0, `
    OOOOOO
    ......
    ......
    OOOOOO
    O1222O
    O1223O
    OOOOOO
    .O23O.
    O23OO3
    `.replace(/\n\s*\n/g, "\n")], [14, 0, `
    ..OOO...
    OO233O..
    .O2233O.
    O22333O.
    O32333O.
    O33233O.
    O33333O.
    .O3333O.
    OOOOOO..`], [8, 9, `
    O23O.O32O
    O23O...O32O
    O23O.....O32O
    OOO.......OOO`]);
  add("大蝴蝶結（後）", { y:0, rows: BOW.slice(0, 8).map(r => r.slice(0, 9) + "......" + r.slice(15)) }, {
    back: { y:0, rows: BOW },
    side: { y:0, rows: bowSide }, rside: { y:0, rows: relit(bowSide) },
    diag: { y:0, rows: bowDiag }, rdiag: { y:0, rows: relit(bowDiag) },
    bdiag: { y:0, rows: bowBdiag }, rbdiag: { y:0, rows: relit(bowBdiag) },
  });
  /* 正面、左前：擦掉跟瀏海、頭重疊的格子。2026-12-12（混搭檢查 P5）：主角刺頭、爆炸頭比蝴蝶結還寬，整片翅膀幾乎都被擦掉、
     只剩幾顆零碎的色點。改成逐片翅膀（相連的一塊）看擦完剩下最大的一塊，小於 BOW_MIN 格（一般髮型剩 19 格以上，刺刺短髮正面 12–14 格；主角刺頭、爆炸頭只剩 0–10 格）就不照瀏海擦、只擦跟頭重疊的格子，
     切口補描邊：翅膀改從頭的兩角露在頭髮外面（像從頭後面探出來），讀得出是蝴蝶結。左前的遠側那片（第 12 欄以左）
     本來就被頭擋住，不改畫法；只剩不到 BOW_DOT 格的碎點時整片拿掉（一般髮型剩 10 格不動；平頭、光頭、刺刺短髮原本剩 1 格落單的點，也一起拿掉）。一般髮型剩下的塊夠大，照舊。 */
  const BOW_MIN = 12, BOW_DOT = 6;
  const bowFit = fit(dir => dir === "front" || dir === "diag");
  FIT["大蝴蝶結（後）"] = (acc, hair, dir) => {
    const out = bowFit(acc, hair, dir);
    if (dir !== "front" && dir !== "diag") return out;
    const src = grid(acc).g, y0 = out.y, kept = out.rows.map(r => [...r]), H = src.length;
    const on = (g, r, c) => r >= 0 && r < H && c >= 0 && c < 24 && g[r][c] !== ".";
    const flood = (g, r0, c0, inC) => {                                     // 4 向相連的一塊（inC：只在這些格子裡找）
      const st = [[r0, c0]], got = new Set([r0 * 24 + c0]);
      while (st.length) {
        const [r, c] = st.pop();
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const k = (r + dr) * 24 + c + dc;
          if (on(g, r + dr, c + dc) && !got.has(k) && (!inC || inC.has(k))) { got.add(k); st.push([r + dr, c + dc]); }
        }
      }
      return got;
    };
    const done = new Set();
    for (let r = 0; r < H; r++) for (let c = 0; c < 24; c++) {
      if (!on(src, r, c) || done.has(r * 24 + c)) continue;
      const comp = flood(src, r, c);
      comp.forEach(k => done.add(k));
      let best = 0; const left = new Set();
      for (const k of comp) if (!left.has(k) && kept[k / 24 | 0][k % 24] !== ".") { const p = flood(kept, k / 24 | 0, k % 24, comp); p.forEach(q => left.add(q)); best = Math.max(best, p.size); }
      if (dir === "diag" && Math.max(...[...comp].map(k => k % 24)) < 12) {     // 左前遠側那片在頭後面：頭髮大到只剩碎點就整片拿掉
        if (best < BOW_DOT) comp.forEach(k => { kept[k / 24 | 0][k % 24] = "."; });
        continue;
      }
      if (best >= BOW_MIN) continue;
      const keep = k => !inHead(k % 24, y0 + (k / 24 | 0));
      for (const k of comp) {
        const rr = k / 24 | 0, cc = k % 24;
        if (!keep(k)) { kept[rr][cc] = "."; continue; }
        const cut = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => { const q = (rr + dr) * 24 + cc + dc; return comp.has(q) && !keep(q); });
        kept[rr][cc] = cut ? "O" : src[rr][cc];
      }
    }
    return { ...out, rows: kept.map(r => r.join("")) };
  };

  /* ================= 星星髮夾 =================
     頭側（角色的右邊、耳朵上方）一顆金色星星（G 底、W 高光），描邊是配件色，所以配件選黃色時描邊是深黃褐。
     面向左時在遠側：側面看不到，左前、左後只從頭的邊緣露出側著的半顆；面向右時在近側，整顆貼在頭側。背面由規則換到畫面右邊。 */
  const STAR = `
    ...O...
    ..OWO..
    OOGWGOO
    OGGGGGO
    .OGGGO.
    .OGOGO.
    .OO.OO.`;
  const STAR_EDGE = `
    ..O.
    .OWO
    OGGO
    OGGO
    .OGO
    .OO.`;                                                                         // 側著看：窄一半
  add("星星髮夾", { y:3, rows: lay(7, [1, 0, STAR]) }, {
    side: null,
    rside: { y:3, rows: lay(7, [12, 0, STAR]) },
    diag: { y:4, rows: lay(6, [2, 0, STAR_EDGE]) },
    rdiag: { y:3, rows: lay(7, [14, 0, STAR]) },
    bdiag: { y:4, rows: flipRows(lay(6, [2, 0, STAR_EDGE])) },
    rbdiag: { y:3, rows: lay(7, [3, 0, STAR]) },
  });
  /* 配光頭（2026-12-12，混搭檢查 P8）：星星的位置是照一般髮型（頭髮寬到第 3、20 欄）定的，光頭只有素體的頭（第 5–18 欄），
     正面、背面的星星大半浮在頭外。這兩個方向把星星左右挪到中心落在頭的外框往內一格（以星星中間那列量），一半壓在頭上。
     斜向、側面的星星本來就貼著頭，不動；其他髮型不動。 */
  FIT["星星髮夾"] = (acc, hair, dir) => {
    if ((hair.mir || hair.name) !== "光頭" || (dir !== "front" && dir !== "back")) return acc;
    const a = grid(acc), cols = a.g.flatMap(r => r.map((ch, c) => ch !== "." ? c : -1)).filter(c => c >= 0);
    if (!cols.length) return acc;
    const c0 = Math.min(...cols), c1 = Math.max(...cols), mid = (c0 + c1) / 2, y = a.y0 + (a.g.length >> 1);
    let lo = 99, hi = -1;
    for (let c = 0; c < 24; c++) if (inHead(c, y)) { lo = Math.min(lo, c); hi = Math.max(hi, c); }
    if (hi < 0) return acc;
    const dx = Math.round(mid < 12 ? Math.max(0, lo + 1 - mid) : Math.min(0, hi - 1 - mid));
    if (!dx) return acc;
    const { x, mirror, ...rest } = acc;
    return { ...rest, y: a.y0, rows: a.g.map(row => { const o = Array(24).fill("."); row.forEach((ch, c) => { if (ch !== ".") o[c + dx] = ch; }); return o.join(""); }) };
  };
})();
