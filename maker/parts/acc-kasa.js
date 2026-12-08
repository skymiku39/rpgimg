/* 斗笠（竹編的大圓錐笠，2026-12-09）：頭上配件，中性，顏色用配件色（選淺黃 #f8e070 或稻草色最像竹編；選黑就是塗漆的笠）。
   參考：
   - Pixel Samurai & Ninja Sprite Pack（https://booth.pm/en/items/9211184）：32×32 的浪人戴一頂寬斗笠，帽子比肩膀還寬、壓住整個頭頂，
     小尺寸靠「又寬又扁的三角輪廓」就認得出來。借鏡：帽簷伸到畫布兩邊（第 0–23 欄，比頭髮兩側各多 3 格），帽子壓到瀏海上緣。
   - Serene Geisha with Straw Hat（https://pixie.haus/pixelart/120591/traditional-japanese-woman-straw-hat-still）：
     寬的圓錐草笠用幾條斜線表示編織。借鏡：只畫四條從帽尖放射出去的暗線，不畫滿紋路（48 格的角色畫太多線會變成一團雜點）。
   - Splatoon 的 Bamboo Hat（https://www.splatoonwiki.org/wiki/Bamboo_Hat）：簡單的圓錐竹笠、顏色跟著玩家的墨水色。
     借鏡：用配件色而不是固定金色，同一頂可以是竹色、草色或黑漆。
   畫法：圓錐從帽尖（y-2，第 10–13 欄）往下放射、越往下越平，y4 兩端碰到第 0、23 欄（比頭髮兩側各寬 3 格），下緣是橢圓，正面中間最低（y7）；
   光從左上，左邊一片亮面 1、右緣暗面 3，四條放射的編織線（x）依兩邊的明暗取暗一階，正面帽緣中間一條暗帶（y）。
   下巴一條細繩（c）：正面沿下顎內側繞過下巴，側面從帽緣下斜到下巴，左前只露近側那條和下巴。
   面向右的 r 版：輪廓照原圖，亮面 1 與暗面 3 對調後再算編織線（tone()），線才不會在暗面變成亮線。
   座標：頭頂 y0、頭髮兩側第 3、20 欄、下巴 y17。三頭身畫布上緣 y=-2，帽子 y-2–y7，不用 TALL。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const NAME = "斗笠";

  /* x：編織線，取左右兩格明暗較暗的那個再暗一階；y：帽緣暗帶（3）；c：細繩（3）。r 為真時先把 1、3 對調 */
  const tone = (rows, r) => rows.map(row => {
    const s = row.split("").map(c => r && c === "1" ? "3" : r && c === "3" ? "1" : c);
    return s.map((c, i) => {
      if (c === "y") return "3";
      if (c === "c") return "3";
      if (c !== "x") return c;
      const t = [s[i - 1], s[i + 1]].filter(n => "123".includes(n)).map(Number);
      return String(Math.min(4, (t.length ? Math.max(...t) : 2) + 1));
    }).join("");
  });

  /* 帽子本體（y-2–y7）：正面、背面共用 */
  const HAT = [
    "..........OOOO..........",
    "........OO1223OO........",
    "......OO11x22x23OO......",
    "....OO1x1x2222x2x3OO....",
    "..OO1x11x222222x22x3OO..",
    ".O1x111x22222222x222x3O.",
    "O1x1111x22222222x2222x3O",
    "OOO1111x22222222x2223OOO",
    "...OOOOyyyyyyyyyyOOOO...",
    ".......OOOOOOOOOO.......",
  ];
  const GAP = n => Array(n).fill("........................");

  /* 正面：細繩從臉頰（y15 第 6、17 欄）沿下顎內側繞過下巴（y17） */
  const FRONT = HAT.concat(GAP(7), [
    "......c..........c......",
    ".......c........c.......",
    "........cccccccc........",
  ]);

  /* 左前：編織線往右轉一格（帽子轉了 45 度）；細繩只露近側（右）的臉頰和遠側下顎一點 */
  const DIAG = [
    "..........OOOO..........",
    "........OO1223OO........",
    "......OO111x22x3OO......",
    "....OO11x1x2222x23OO....",
    "..OO11x11x222222x223OO..",
    ".O11x111x22222222x2223O.",
    "O11x1111x22222222x22223O",
    "OOO11111x22222222x223OOO",
    "...OOOOyyyyyyyyyyOOOO...",
    ".......OOOOOOOOOO.......",
  ].concat(GAP(7), [
    "................c.......",
    "......c........c........",
    ".......cccccccc.........",
  ]);

  /* 側面（面向左）：斜的扁三角，前緣（左）低到 y6、後緣（右）y4 收尖；細繩從帽緣下斜到下巴 */
  const SIDE = [
    "............OO..........",
    "..........OO12OO........",
    "........OO11x223OO......",
    "......OO1x122x22x3OO....",
    "....OO1x11222x2222x3OO..",
    "..OO11x111222x222222x3OO",
    ".O11x11111222x22OOOOOOOO",
    "O11x111112OOOOOO........",
    "OOOOOOOOOO.c............",
    "...........c............",
    "...........c............",
    "...........c............",
    "...........c............",
    "..........c.............",
    "..........c.............",
    "..........c.............",
    "..........c.............",
    "..........c.............",
    ".........c..............",
    ".........c..............",
  ];

  const v = (rows, r) => ({ y:-2, rows: tone(rows, r) });
  EXTRA.push({ key:"acc", cat:"頭上", item:{ name: NAME, ...v(FRONT) } });
  V["acc|" + NAME] = { ...(V["acc|" + NAME] || {}),
    side: v(SIDE), back: v(HAT), diag: v(DIAG), bdiag: v(HAT),
    rside: v(SIDE, true), rdiag: v(DIAG, true), rbdiag: v(HAT, true),
  };

  /* 貼合髮型：頭頂低兩列以上的髮型（平頭 y2）整頂往下移；帽子下面（y8 起）的細繩不跟著移，
     從那段的最上面抽掉同樣的列數，繩子仍停在下巴。
     只低一列的（刺刺短髮 y1）不移：斗笠越上面越窄，往下移反而讓兩側的髮尖從斜面上冒出來，留在原位寬的那段剛好蓋住 */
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
  FIT[NAME] = (acc, hair) => {
    const k = crownTop(hair);
    if (k < 2) return acc;
    const n = HAT.length;
    return { ...acc, y: acc.y + k, rows: acc.rows.slice(0, n).concat(acc.rows.slice(n + k)) };
  };
})();
