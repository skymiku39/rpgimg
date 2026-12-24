/* 頭上配件：花冠、頭紗（2026-12-09，偏女）。格式同 fantasy.js（EXTRA、VIEWS），貼合髮型放 window.ACC_FIT。
   五個方向（正面、側面、背面、左前、左後）都是手畫的；面向右的 rside、rdiag、rbdiag 由 relit() 把亮面 1 與暗面 3 對調，整張翻轉後亮面仍在左上。
   座標（部件座標）：一般髮型的頭頂 y0 第 10–14 欄、y1 第 8–16、y2 第 6–17、y3 第 5–18、y4–5 第 4–19、y6 以下第 3–20 欄（鮑伯頭到第 2、21 欄）。
   側面頭髮 y3 第 5–18、y4–8 第 3–20 欄，臉在左邊；左前頭頂中心在第 13 欄，左後在第 12 欄。

   參考：
   - https://opengameart.org/content/pixel-flower-icons（小尺寸的花：一圈花瓣＋一格對比色的花心就讀得出是花，花瓣上亮下暗）
   - https://opengameart.org/comment/69468（戴花冠的像素頭像：花不要排成一直線，高低錯開、花與花之間夾葉子，看起來才像編起來的花圈）
   - https://stardewvalleywiki.com/Bridal_Veil（星露谷的頭紗：小圖示只用白色和一點淺灰，靠輪廓與露出底下顏色的空格表現透明；頭頂一個小飾品標出戴的位置）
   - https://opengameart.org/node/83523（48×64 的新娘行走圖：頭紗從頭頂往後垂、在背面蓋住整個後腦並張開到肩下，正面只在頭的兩側露出一點）
   借鏡：花冠用 3×3 的十字小花（1 亮、2 底、3 暗、花心 G），高低錯開排成弧，空隙放葉子；
   頭紗用實心的 W 描外緣、裡面隔格留空（看得到底下的頭髮和衣服，像半透明的紗），背面加幾條實心的直褶。

   固定色（2026-12-09）：葉子改用固定葉綠 V／v（原本借配色 A／a，預設深藍看起來像藍點）；頭紗的直褶、頭頂皺褶的陰影用固定淺灰 Y。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const add = (name, front, views) => {
    EXTRA.push({ key:"acc", cat:"頭上", g:"偏女", item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...views };
  };
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });

  /* paint(y0, y1, …)：在 y0–y1 列的空白圖上依序畫，每一筆是 (g, y) => {}，g[y][c] = 字元；回傳 { y:y0, rows } */
  const paint = (y0, y1, ...fns) => {
    const g = Array.from({ length: y1 - y0 + 1 }, () => Array(24).fill("."));
    const set = (c, y, ch) => { if (ch !== "." && c >= 0 && c < 24 && y >= y0 && y <= y1) g[y - y0][c] = ch; };
    for (const f of fns) f(set);
    return { y: y0, rows: g.map(r => r.join("")) };
  };

  /* ================= 花冠 =================
     flower(cx, cy)：中心在 (cx, cy) 的十字小花，上瓣亮、右瓣與下瓣暗；small 只畫上、左兩瓣與花心（轉到側面、被頭擋住一半的花）。
     leaf(c, y, ch)：葉子，V 亮、v 暗（固定的葉綠）。bud(c, y)：一格白色小花苞（滿天星），讓花圈不只一種顏色。 */
  const flower = (cx, cy, small) => set => {
    set(cx, cy - 1, "1"); set(cx - 1, cy, "2"); set(cx, cy, "G");
    if (!small) { set(cx + 1, cy, "3"); set(cx, cy + 1, "3"); }
  };
  const leaves = list => set => { for (const [c, y, ch] of list) set(c, y, ch || "v"); };
  const buds = list => set => { for (const [c, y] of list) set(c, y, "W"); };
  const crown = (y0, y1, fl, lv, bd) => paint(y0, y1, leaves(lv), buds(bd || []), ...fl.map(f => flower(...f)));

  /* 正面：六朵花沿頭頂排成往兩邊下垂的弧（中間兩朵 y3、外側 y4、兩端 y5 伸出頭的輪廓一點），花與花之間的下緣是一條暗的葉子，
     縫隙往上冒出亮的葉尖。 */
  const CROWN_FRONT = crown(1, 7,
    [[3, 5], [7, 4], [10, 3], [13, 3], [16, 4], [20, 5]],
    [[5, 4, "V"], [5, 5], [8, 3, "V"], [9, 4], [11, 4], [12, 4], [14, 4], [15, 3, "V"], [18, 5], [18, 4, "V"]],
    [[11, 2]]);
  /* 背面：同一圈的後半，花的位置錯開半朵（看得出是另一邊），兩端一樣伸出頭的輪廓 */
  const CROWN_BACK = crown(1, 7,
    [[4, 5], [8, 4], [11, 3], [15, 4], [19, 5]],
    [[6, 4, "V"], [6, 5], [9, 3, "V"], [10, 4], [12, 4], [13, 3, "V"], [13, 4], [17, 4, "V"], [17, 5]],
    [[13, 2]]);
  add("花冠", CROWN_FRONT, withR({
    back: CROWN_BACK,
    /* 側面（面向左）：花圈側著看是一條斜帶，前面（臉那側）低、後腦高一格；前後兩端伸出頭的輪廓，後腦那端看得到遠側的半朵 */
    side: crown(1, 7,
      [[4, 5], [8, 4], [11, 4], [14, 3], [18, 3], [20, 4, true]],
      [[2, 6], [3, 5, "V"], [6, 4, "V"], [6, 5], [9, 5], [10, 3, "V"], [12, 5], [13, 4], [16, 3, "V"], [16, 4]],
      [[13, 2], [17, 2]]),
    /* 斜向與側面的兩端最多伸出頭髮一格（2026-12-23，T45）：以前遠側、後腦那端多凸 2–3 格，最外面那片葉子跟花圈斷開 */
    /* 左前：弧的頂點跟著頭頂中心（第 13 欄）往右一格；遠側（左、臉那側）的花轉到側面變窄，近側（右）完整、往後腦繞 */
    diag: crown(1, 7,
      [[5, 5, true], [8, 4], [11, 3], [15, 3], [18, 4], [21, 5, true]],
      [[4, 6], [6, 5, "V"], [6, 6], [9, 3, "V"], [10, 4], [12, 4], [13, 3, "V"], [13, 4], [14, 4], [16, 4], [17, 5], [19, 5], [20, 6]],
      [[13, 2], [17, 2]]),
    /* 左後：從背後看，近側（左）完整、遠側（右）窄，中心在第 12 欄 */
    bdiag: crown(1, 7,
      [[4, 5, true], [7, 4], [10, 3], [14, 3], [17, 4], [20, 5, true]],
      [[3, 6], [5, 5, "V"], [5, 6], [8, 3, "V"], [9, 4], [11, 4], [12, 3, "V"], [12, 4], [13, 4], [15, 4], [16, 5], [18, 5], [19, 6]],
      [[12, 2], [16, 2]]),
  }));

  /* 窄版（2026-12-23，T51）：平頭、光頭的頭在花圈那幾列只有第 5–18 欄，一般版兩端整朵花浮在頭外面（凸 2–3 格）。
     少一朵花，兩端往內收到只凸 1 格；y 跟一般版一樣，照樣由 FIT 往下移。 */
  const NARROW = withR({
    front: crown(1, 7,
      [[5, 5], [8, 4], [12, 3], [15, 4], [18, 5]],
      [[6, 4, "V"], [7, 5], [9, 3, "V"], [10, 4], [11, 4], [13, 4], [14, 3, "V"], [16, 5], [17, 4, "V"]],
      [[10, 2]]),
    back: crown(1, 7,
      [[5, 5], [8, 4], [11, 3], [15, 4], [18, 5]],
      [[6, 4, "V"], [7, 5], [9, 3, "V"], [10, 4], [12, 4], [13, 4], [14, 3, "V"], [16, 5], [17, 4, "V"]],
      [[13, 2]]),
    side: crown(1, 7,
      [[5, 5], [8, 4], [11, 4], [14, 3], [17, 3], [19, 4, true]],
      [[4, 6], [6, 4, "V"], [7, 5], [9, 5], [10, 3, "V"], [12, 5], [13, 4], [15, 4], [16, 4]],
      [[12, 2]]),
    diag: crown(1, 7,
      [[5, 5, true], [8, 4], [11, 3], [14, 3], [17, 4], [19, 5, true]],
      [[4, 6], [6, 5, "V"], [6, 6], [9, 3, "V"], [10, 4], [12, 4], [13, 4], [15, 4], [16, 5], [18, 6]],
      [[12, 2]]),
    bdiag: crown(1, 7,
      [[5, 5, true], [8, 4], [11, 3], [14, 3], [17, 4], [19, 5, true]],
      [[5, 6], [6, 5, "V"], [6, 6], [9, 3, "V"], [10, 4], [12, 4], [13, 4], [15, 4], [16, 5], [18, 6]],
      [[13, 2]]),
  });

  /* ================= 頭紗 =================
     gauze(spans, folds, thin)：spans[y] = [[c0, c1, 邊], …]，c0–c1 是紗，邊（"l"、"r"、"lr"）那一側是實心的外緣。
     紗用白色 W（直褶的空格補淺灰 Y），不加描邊；半透明靠留空：一般是細網（四格留一格空、空格逐列錯開成斜的網目，透出底下的頭髮，整片看起來是偏灰的白），
     thin（正面頭兩側那條窄的）與 folds 指定的直褶欄 [欄, 從 y, 到 y]、最下面兩列是隔格的棋盤（透得比較多，褶的影子、下襬變薄）。 */
  const gauze = (spans, folds = [], thin) => set => {
    const ys = Object.keys(spans).map(Number), last = Math.max(...ys);
    for (const y of ys) for (const [c0, c1, e = ""] of spans[y]) for (let c = c0; c <= c1; c++) {
      const edge = (c === c0 && e.includes("l")) || (c === c1 && e.includes("r"));
      const half = thin || y >= last - 1 || folds.some(([fc, a, b]) => fc === c && y >= a && y <= b);
      const fold = folds.some(([fc, a, b]) => fc === c && y >= a && y <= b) && y < last - 1;
      if (edge || (half ? (c + y) % 2 === 0 : !(y % 2 === 0 && c % 2 === (y / 2) % 2))) set(c, y, "W");
      else if (fold) set(c, y, "Y");                                 // 直褶：棋盤的空格補淺灰，褶子是一條白灰相間的實心線（陰影），不透底
    }
  };
  /* 正面左半邊的紗（右半邊照 23 - 欄鏡像）：從頭頂兩側往下張開到肩膀外面 */
  const mirrorSpans = s => Object.fromEntries(Object.entries(s).map(([y, l]) => [y, l.concat(l.map(([a, b, e = ""]) => [23 - b, 23 - a, e.replace(/[lr]/g, m => m === "l" ? "r" : "l")]))]));
  const FRONT_SPANS = mirrorSpans({
    0: [[8, 9, "l"]], 1: [[6, 7, "l"]], 2: [[4, 5, "l"]], 3: [[3, 4, "l"]], 4: [[2, 3, "l"]], 5: [[2, 3, "l"]],
    6: [[1, 3, "l"]], 7: [[1, 3, "l"]], 8: [[1, 3, "l"]], 9: [[1, 3, "l"]],
    10: [[0, 3, "l"]], 11: [[0, 3, "l"]], 12: [[0, 3, "l"]], 13: [[0, 3, "l"]], 14: [[0, 3, "l"]], 15: [[0, 3, "l"]],
    16: [[0, 3, "l"]], 17: [[0, 3, "l"]], 18: [[0, 3, "l"]], 19: [[0, 3, "l"]], 20: [[0, 3, "l"]], 21: [[0, 3, "l"]],
    22: [[0, 3, ""]],
  });
  /* 頭頂的小髮飾：一朵配件色的小花，兩旁各一團紗的皺褶（W，背光的右端用淺灰 Y） */
  const orn = (cx, cy) => set => {
    set(cx - 2, cy, "W"); set(cx - 1, cy, "W"); set(cx + 2, cy, "W"); set(cx + 3, cy, "Y");
    set(cx, cy - 1, "1"); set(cx - 1, cy, "2"); set(cx, cy, "G"); set(cx + 1, cy, "3"); set(cx, cy + 1, "3");
  };
  const VEIL_FRONT = paint(-1, 22, gauze(FRONT_SPANS, [], true), orn(12, 0));

  /* 背面：蓋住整個後腦，從頭頂（y0 第 9–15 欄）往下張開到肩膀外面（y22 第 0–23 欄），三條直褶 */
  const BACK_SPANS = {};
  for (let y = 0; y <= 22; y++) {
    const half = Math.min(12, Math.round(3.5 + y * 0.45));        // 從中心往兩邊的寬度
    BACK_SPANS[y] = [[Math.max(0, 12 - half), Math.min(23, 11 + half), "lr"]];
  }
  const VEIL_BACK = paint(-1, 22, gauze(BACK_SPANS, [[8, 6, 22], [12, 2, 22], [16, 6, 22]]), orn(12, 0));

  /* plump:true（2026-12-12）：兩頭半撐寬時，頭紗 y19 以下（垂到肩上的那段）跟著身體和垂到身上的後髮一起往外搬。
     以前頭紗從頭上垂下來、照預設不搬，後髮（公主頭這類長髮）撐寬後超出紗的邊緣，主程式替不搬的配件補洞時又把頭髮描邊往外複製，
     兩頭半走路時肩膀外側有 1–3 格落單的頭髮碎點（預設角色新娘）。y18 以上照舊跟頭對齊。 */
  add("頭紗", { ...VEIL_FRONT, plump: true }, withR({
    back: VEIL_BACK,
    side: paint(-1, 22, gauze((() => {                              // 側面：從頭頂往後腦垂，下半在背後張開
      const s = {};
      for (let y = 0; y <= 22; y++) {
        const a = y < 3 ? 12 - y : Math.min(16, 10 + Math.floor(y / 3)), b = Math.min(23, 15 + Math.ceil(y * 0.4) + (y > 2 ? 2 : 0));
        s[y] = [[a, b, "r"]];
      }
      return s;
    })(), [[18, 8, 22]]), orn(12, 0)),
    diag: paint(-1, 22, gauze((() => {                              // 左前：遠側（左）只在頭的輪廓外一條，近側（右）一片往後腦垂
      const s = {};
      for (let y = 0; y <= 22; y++) {
        const l = y < 2 ? [] : [[y < 4 ? 6 - y : y < 10 ? 2 : 1, y < 4 ? 7 - y : 3, "l"]];
        const b = Math.min(23, 17 + Math.ceil(y * 0.3));
        s[y] = l.concat([[y < 3 ? 15 - y : 18, b, "r"]]);
      }
      return s;
    })(), [[21, 8, 22]]), orn(13, 0)),
    bdiag: paint(-1, 22, gauze((() => {                             // 左後：臉頰那側（左）留著，紗蓋住後腦往右下張開
      const s = {};
      for (let y = 0; y <= 22; y++) {
        const a = y < 4 ? 10 - y : y < 17 ? 7 : 5, b = Math.min(23, 15 + Math.ceil(y * 0.45));
        s[y] = [[a, b, "lr"]];
      }
      return s;
    })(), [[11, 4, 22], [16, 8, 22]]), orn(12, 0)),
  }));

  /* 公主頭的蝴蝶結在後腦突出頭的輪廓，頭紗蓋著後腦，露在紗外面的翅膀看起來像疊在頭紗上（2026-12-23，T45，預設角色新娘）：
     紗的輪廓外面（那一列紗最左到最右之外）的蝴蝶結（後髮的 R／r）不畫，當成收在紗下面，換回蝴蝶結底下原本的瀏海（compose() 記在 meta.under）；
     輪廓裡面的照舊從網眼透出來。
     只管帶 keepOver 的後髮（目前只有公主頭）：髮圈後面還接著馬尾，擦掉會斷開。 */
  (window.MASK_HAIR = window.MASK_HAIR || {})["頭紗"] = (img, z, dir, col, state) => {
    if (!PARTS.back.items[state.part.back].keepOver) return;
    const m = img.meta, u = m.under;
    const off = j => {
      if (!u || !u.ch[j]) { m.ch[j] = ""; m.z[j] = 0; img.data[j * 4 + 3] = 0; return; }
      for (const k of ["ch", "slot", "key", "z"]) m[k][j] = u[k][j];
      img.data.set(u.data.subarray(j * 4, j * 4 + 4), j * 4);
    };
    for (let y = 0; y < 48; y++) {
      let lo = 99, hi = -1;
      for (let x = 0; x < 48; x++) if (m.z[y * 48 + x] === z && m.ch[y * 48 + x]) { lo = Math.min(lo, x); hi = x; }
      for (let x = 0; x < 48; x++) { const j = y * 48 + x; if (hi >= 0 && (x < lo || x > hi) && m.key[j] === "back" && (m.ch[j] === "R" || m.ch[j] === "r")) off(j); }
    }
  };

  /* 貼合髮型：頭頂比較低的髮型（平頭）整件往下移，同皇冠 */
  const sink = (acc, hair, dir) => FIT["皇冠"] ? FIT["皇冠"](acc, hair, dir) : acc;
  FIT["頭紗"] = sink;
  FIT["花冠"] = (acc, hair, dir) => {                              // 平頭、光頭換窄版；面向右（acc.mir）用 r 版的明暗
    const v = ["平頭", "光頭"].includes(hair.mir || hair.name) && (acc.mir && NARROW["r" + dir] || NARROW[dir]);
    return sink(v ? { ...acc, y: v.y, rows: v.rows } : acc, hair, dir);
  };
})();
