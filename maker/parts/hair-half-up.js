/* 公主頭（half-up，2026-12-09）：上半部頭髮往後收、在後腦綁成一小束，綁的地方一個蝴蝶結；下半部頭髮放下垂到背上。
   參考：
   - LPC Hair（bluecarrot16）的 half-up：https://opengameart.org/content/lpc-hair
     借鏡：下半部就是一般的長髮，只在後腦多一層「收起來的那束」；背面看得到從兩側往中間收的髮流，側面在後腦有一個小突起。
   - RuneScape 的 half up, half down 頭髮圖示：https://runescape.wiki/w/File:Half_up,_half_down_(female_hairstyle)_sprite.png
     借鏡：綁起來的那一小束從髮結往下垂、比放下的頭髮短，蓋在放下的頭髮上面，兩層之間用描邊分開。
   - RPG Maker 官方部落格〈Converting MV Sprites to MZ〉：https://rpgmakerweb.com/blog/converting-mv-sprites-to-mz
     借鏡：小尺寸行走圖的頭髮配件先畫站姿、走路格沿用站姿再微調；這裡交給主程式的走路與晃動規則。
   做法：
   - 放下的部分直接沿用「長髮」重畫後的五個方向（hair-detail.js 的 REDRAW、VIEWS），所以任何瀏海都接得上。
   - 蝴蝶結用領結色（R、r），兩片翅膀往外上方翹；正面只在頭頂兩角露出一點翅膀尖（畫在後髮圖層、頭的後面）。
   - 背面、左後：蝴蝶結與底下垂的一小束畫在 over（蓋在頭髮上面），翅膀之間有往髮結收的髮流。
   - 側面、左前：蝴蝶結在後腦突出頭的輪廓，往後上方翹，緞帶尾垂下來，畫在 over。 */
(function () {
  const R = window.REDRAW, V = window.VIEWS;
  const LONG = V["back|長髮"], LONGF = R["back|長髮"];
  if (!LONG || !LONGF) { console.error("公主頭：找不到長髮的手畫圖"); return; }

  /* 把幾塊圖（{x, y, rows}）疊成一張 { y, rows }，後面的蓋前面的，'.' 不蓋 */
  function layer(y0, y1, ...pieces) {
    const g = Array.from({ length: y1 - y0 + 1 }, () => ".".repeat(24).split(""));
    for (const p of pieces) p.rows.forEach((r, i) => {
      const yy = p.y + i - y0;
      if (yy < 0 || yy >= g.length) return;
      for (let c = 0; c < r.length; c++) {
        const xx = (p.x || 0) + c;
        if (r[c] !== "." && xx >= 0 && xx < 24) g[yy][xx] = r[c];
      }
    });
    return { y: y0, rows: g.map(r => r.join("")) };
  }
  const span = p => [p.y, p.y + p.rows.length - 1];

  /* 背面的蝴蝶結（14 欄寬，第 5–18 欄，y2–9），髮結在第 11–12 欄 */
  const BOW = [
    "rr..........rr",
    "rRrr......rrRr",
    ".rRRrrrrrrRRr.",
    ".rRRRrRRrRRRr.",
    "..rRrrrrrrRr..",
    "...rr.rr.rr...",
    "....rR..Rr....",
    "....r....r....",
  ];
  /* 綁起來的那一小束：從髮結往下垂，比放下的頭髮短，蓋在上面 */
  const KNOT = [
    ".O12O.",
    "O1223O",
    "O1232O",
    "O1233O",
    "O1323O",
    ".O123O",
    ".O13O.",
    ".O3O..",
    "..O...",
  ];
  /* 翅膀之間：兩側往髮結收的髮流（暗線 3） */
  const FLOW = [
    ".3....3.",
    "..3..3..",
  ];

  /* 左後：整個往右 1，遠側（右）的翅膀窄一欄 */
  const BOW_B = BOW.map(r => r.slice(0, 10) + r.slice(11));

  /* 側面（面向左）：髮結在後腦的輪廓上，翅膀往後上方翹，緞帶尾垂下來 */
  const SBOW = [
    "...rr",
    "..rRr",
    ".rRRr",
    "rRRr.",
    "rRrr.",
    ".rRr.",
    ".rr..",
    "..r..",
  ];
  /* 側面頭頂往髮結收的兩條暗線 */
  const SFLOW = [
    "1....",
    ".33..",
    "...33",
  ];

  window.EXTRA.push({ key: "back", cat: "綁起來", g: "偏女", item: { name: "公主頭", keepOver: true, ...layer(1, span(LONGF)[1],
    LONGF,
    /* 正面只露翅膀尖：頭頂兩角（被瀏海蓋住的部分不會顯示） */
    { x: 5, y: 1, rows: [".rR.........Rr", "r............r"] },
  ) } });

  const backOver = LONG.back.over;
  const bdOver = LONG.bdiag.over;
  V["back|公主頭"] = {
    back: { ...LONG.back, over: layer(1, span(backOver)[1], backOver,
      { x: 9, y: 7, rows: KNOT },
      { x: 8, y: 2, rows: FLOW },
      { x: 5, y: 2, rows: BOW }) },
    bdiag: { ...LONG.bdiag, over: layer(1, span(bdOver)[1], bdOver,
      { x: 10, y: 7, rows: KNOT },
      { x: 9, y: 2, rows: FLOW.map(r => r.slice(0, 4) + r.slice(5)) },
      { x: 6, y: 2, rows: BOW_B }) },
    side: { ...LONG.side, over: layer(1, 9,
      { x: 14, y: 3, rows: SFLOW },
      { x: 18, y: 2, rows: SBOW }) },
    diag: { ...LONG.diag, over: layer(1, 9,
      { x: 19, y: 2, rows: SBOW }) },
  };
})();
