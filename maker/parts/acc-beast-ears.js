/* 獸耳配件（2026-12-09）：狐耳、狼耳。格式同 fantasy.js（EXTRA、VIEWS），貼合髮型沿用貓耳的 ACC_FIT（依頭頂高度整件往下移）。
   參考：
   - pixie.haus「Elegant Kitsune: Front & Back Views」https://pixie.haus/pixelart/432328/kitsune-white-fox-ears-and-tail-design
     ——狐耳大而尖、內側一片白毛，背面看不到白色；借鏡：內側用白色 W、背面整片配件色。
   - pixie.haus「Ethereal Kitsune」https://pixie.haus/pixelart/118743/kitsune-spirit-orange-hair-kimono-portrait
     ——狐耳往外上方斜、耳尖顏色比較深；借鏡：耳尖暗一階、整隻耳朵往外倒。
   - OpenGameArt「[LPC] Furry Ears & Tails for RPG Sprites」https://opengameart.org/content/lpc-furry-ears-tails-for-rpg-sprites
     ——狼耳（Lykon）是獨立一層、蓋在髮型上，耳朵中間預設白色；pixie.haus「Grey Wolf-Eared Character Portrait」
     https://pixie.haus/pixelart/276793/grey-wolf-ears-portrait-game-asset 的狼耳短、寬、直立；借鏡：狼耳底寬頭鈍、內側白毛下緣鋸齒。
   跟貓耳（5×4、內側粉紅、直立）的區別：狐耳 6 列高、耳尖往外倒、內側白、耳尖暗；狼耳底 8 格寬、直立、內側白毛邊緣鋸齒。
   明暗只用底色 2、暗面 3（耳尖、耳背的影子）與白 W，沒有亮面 1，所以面向右不需要 r 版（耳朵左右對稱）。
   座標：一般髮型頭頂 y0（第 10–14 欄）、兩側到第 3、20 欄；三頭身畫布上緣 y=-2。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const add = (name, front, views) => {
    EXTRA.push({ key:"acc", cat:"頭上", item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...views };
  };
  /* lay(列數, [x, y, 圖], …)：把幾塊小圖貼到 24 欄的空白列上（. 透明，後貼的蓋前面） */
  const lay = (h, ...items) => {
    const g = Array.from({ length: h }, () => Array(24).fill("."));
    for (const [x, y, art] of items) art.trim().split(/\s+/).forEach((line, r) => {
      for (let c = 0; c < line.length; c++) if (line[c] !== "." && g[y + r] && x + c >= 0 && x + c < 24) g[y + r][x + c] = line[c];
    });
    return g.map(r => r.join(""));
  };
  /* 小圖左右翻轉 */
  const flipArt = art => art.trim().split(/\s+/).map(l => [...l].reverse().join("")).join(" ");
  /* 背面：白色內側看不到，改成配件色 */
  const noWhite = art => art.replace(/W/g, "2");

  /* ================= 狐耳 =================
     正面：左耳（畫面左）圖，x 位置；右耳用 mirror:"both"。耳尖在第 1 欄 y-2，底部 y3 第 3–10 欄，往外倒。 */
  const FOX = `
    O......
    O3O....
    O33O...
    O2W2O..
    O2WW2O.
    O2WWW2O`;
  /* 側面、斜向側著看的那隻：窄，開口朝前（畫面左）只露一條白，耳尖往後上方倒 */
  const FOX_SIDE = `
    ....O
    ...O3O
    ..OW3O
    .OW22O
    .OW22O
    OW222O`;
  const FOX_FAR = `
    O...
    O3O.
    O33O
    O2W2O
    O2W2O
    .O22O`;
  /* 背面：看不到白色，往內斜的那條邊暗一階，看得出耳背的弧面 */
  const FOX_BACK = `
    O......
    O3O....
    O33O...
    O223O..
    O2223O.
    O22223O`;
  add("狐耳", { x:2, y:-2, mirror:"both", rows: FOX.trim().split(/\s+/) }, {
    side: { y:-2, rows: lay(6, [12, 0, FOX_SIDE]) },
    back: { y:-2, rows: lay(6, [2, 0, FOX_BACK], [15, 0, flipArt(FOX_BACK)]) },
    /* 左前：近側一隻在頭頂中間偏右、看得到正面往右倒；遠側在左緣側著看，窄、只露一條白 */
    diag: { y:-2, rows: lay(6, [3, 0, FOX_FAR], [11, 0, flipArt(FOX)]) },
    /* 左後：遠側在頭頂中間偏右、看到耳背；近側在左緣側著看 */
    bdiag: { y:-2, rows: lay(6, [11, 0, flipArt(FOX_BACK)], [3, 0, noWhite(FOX_FAR)]) },
  });

  /* ================= 狼耳 =================
     比狐耳矮一列（y-1 起）、底比較寬（9 格）、直立左右對稱；內側一撮白毛、上緣是鋸齒（W 與 2 交錯）。 */
  const WOLF = `
    ....O....
    ...O3O...
    ..O222O..
    .O2W2W2O.
    O22WWW22O`;
  const WOLF_BACK = `
    ....O....
    ...O3O...
    ..O223O..
    .O22223O.
    O2222233O`;
  const WOLF_SIDE = `
    ...O...
    ..O3O..
    .O2W2O.
    OW2W22O
    OWW222O`;
  const WOLF_FAR = `
    ..O..
    .O3O.
    O2W2O
    OW2W2O
    OWW22O`;
  add("狼耳", { x:2, y:-1, mirror:"both", rows: WOLF.trim().split(/\s+/) }, {
    side: { y:-1, rows: lay(5, [11, 0, WOLF_SIDE]) },
    back: { y:-1, rows: lay(5, [2, 0, WOLF_BACK], [13, 0, flipArt(WOLF_BACK)]) },
    diag: { y:-1, rows: lay(5, [3, 0, WOLF_FAR], [11, 0, WOLF]) },
    bdiag: { y:-1, rows: lay(5, [11, 0, flipArt(WOLF_BACK)], [3, 0, noWhite(WOLF_FAR)]) },
  });


  /* 貼合髮型：跟貓耳一樣，頭頂低的髮型（平頭、刺刺短髮）整件往下移 */
  if (FIT["貓耳"]) FIT["狐耳"] = FIT["狼耳"] = FIT["貓耳"];
})();
