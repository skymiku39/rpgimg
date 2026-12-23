/* 修女服（全套）與修女頭巾（頭上配件）（2026-12-09）。格式同 male.js、fantasy.js（EXTRA、VIEWS）。
   參考：
   - https://momji.itch.io/2d-pixel-art-nun-npc（32×64 的修女 NPC，含走路、禱告）：整件深色長袍蓋到腳，只靠白色的臉框與領口跟其他長袍角色分開。
   - https://opengameart.org/node/88006（Stendhal 的修女，改自 Charles Gabriel 的修女，S/W/E/N 四方向）：小尺寸時頭巾＝深色圓頂＋臉周圍一圈白邊，背面整片垂到背上。
   - https://opengameart.org/content/twelve-16x18-rpg-character-sprites-including-npcs-and-elementals（Antifarea 的 16×18 NPC，有修女）：
     格子再小也保留「額頭一條白帶、胸前白色圍兜」這兩塊白，十字架只用一兩格的亮色點出來。
   （三個頁面都只看到搜尋摘要與縮圖說明，沒有逐格對照。）
   借鏡：白色只放在臉框、額頭帶、胸前圍兜，其他整片用單一深色＋一階暗面；十字架用金色（G）畫在深色布上才看得到；頭巾的背面整片垂到背中間、收成圓弧。 */
(() => {
  const V = window.VIEWS;
  const R = (row, n) => Array(n).fill(row);
  const at = (x, s) => ".".repeat(x) + s + ".".repeat(24 - x - s.length);   // 把一段畫在第 x 欄起，補滿 24 欄
  /* 面向右用：亮面 1 與暗面 3 對調（同 fantasy.js） */
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });

  /* ================= 修女服（全套） =================
     輪廓照法師長袍（寬袖、長到 y40，腳從下面露出來），顏色用全套色卡（選黑、深藍最像）。
     胸前白色圍兜（W）從領口包到 y22 收成圓弧，下面一個金色小十字架（G，y23–25），y26 一條腰帶（R，領結・腰帶色），
     腰帶左邊垂一條繩子（r）到 y30；裙身兩條直的暗褶（3）。 */
  const ROBE_LOW = [
    ...R("......O2232222322O......", 2),
    ...R(".....O222322223222O.....", 6),
    ".....O333333333333O.....",
    ".....OOOOOOOOOOOOOO.....",
  ];
  const NUN = [
    ".......OWWWWWWWWO.......",
    "......O2WWWWWWWW2O......",
    ".....O222WWWWWW222O.....",
    ".....O2322WWWW2232O.....",
    "....O223222GG222322O....",
    "....O22322GGGG22322O....",
    "....O333322GG223333O....",
    "....OOOORRRRRRRROOOO....",
    ".......O2r222222O.......",
    ".......22r2222222.......",
    "......O22r2222222O......",
    "......O22R2222222O......",
  ].concat(ROBE_LOW);
  /* 背面：規則會把腰帶（R）換成底色、把圍兜補滿，所以手畫：領口一圈白、腰帶繞到背後、沒有十字架與繩子 */
  V["suit|修女服"] = { ...(V["suit|修女服"] || {}), back: { y:19, rows: [
    ".......OWWWWWWWWO.......",
    "......O2WWWWWWWW2O......",
    ".....O222222222222O.....",
    ".....O232222222232O.....",
    "....O22322222222322O....",
    "....O22322222222322O....",
    "....O33332222223333O....",
    "....OOOORRRRRRRROOOO....",
    ".......O22222222O.......",
    ".......2222222222.......",
    "......O2222222222O......",
    "......O2222222222O......",
  ].concat(ROBE_LOW) } };
  /* heads 2 的 keep:[7]（2026-12-23）：兩頭身抽列依顏色差挑，腰帶是金、綠、深色、紫時 y26 剛好最便宜，側面與背面的腰帶整條不見；
     指定這列不抽（同 space-set.js）。換頭身比的版本查不到 VIEWS，另外帶 hand */
  EXTRA.push({ key:"suit", cat:"奇幻・傳統", g:"偏女", item:{ name:"修女服", y:19, rows: NUN, heads: { 2: { y:19, rows: NUN, keep:[7], hand: V["suit|修女服"] } } } });

  /* ================= 修女頭巾（頭上配件） =================
     做法照 fantasy.js 的兜帽：深色圓頂蓋住頭頂與兩側，臉的開口沿頭的外框。不同的是額頭一條白帶（W，y5–6，下緣一列描邊 y7），
     開口兩側一欄白色內襯（W）一路包到下巴下面；沒有金釦與披肩，頭巾從兩側垂到肩膀（y19–22），背面整片垂到背中間（y25）收成圓弧，
     背面兩條直褶（3）。顏色用配件色。罩住整個頭，加進 MASK_HAIR。 */
  const TOP = [
    at(8, "OOOOOOOO"),
    at(6, "OO11222222OO"),
    at(5, "O112222222223O"),
    at(4, "O11222222222233O"),
    at(3, "O1222222222222233O"),
    at(2, "O122222222222222233O"),
  ];
  const FRONT = TOP.concat([
    ...R(at(1, "O12WWWWWWWWWWWWWWWW23O"), 2),
    at(1, "O12WOOOOOOOOOOOOOOW23O"),
    ...R(at(1, "O12WO............OW23O"), 8),
    at(1, "O12WWO..........OWW23O"),
    at(1, "O12WWWO........OWWW23O"),
    at(1, "O12WWWWO......OWWWW23O"),
    ...R(at(1, "O1222O..........O2223O"), 2),
    at(2, "O122O..........O233O"),
    at(3, "OOOO..........OOOO"),
  ]);
  const BACK = TOP.concat([
    ...R(at(1, "O1" + "2".repeat(17) + "33O"), 5),
    ...R(at(1, "O1" + "22222" + "3" + "222222" + "3" + "2222" + "33O"), 12),
    at(2, "O1" + "2222" + "3" + "222222" + "3" + "222" + "33O"),
    at(3, "O" + "3".repeat(16) + "O"),
    at(5, "OO" + "3".repeat(10) + "OO"),
    at(7, "OOOOOOOOOO"),
  ]);
  /* 左後：臉在左邊，左緣一欄白色內襯（第 2 欄） */
  const BDIAG = BACK.map((r, i) => i >= 6 && i <= 19 ? r.slice(0, 2) + "W" + r.slice(3) : r);
  EXTRA.push({ key:"acc", cat:"頭上", item:{ name:"修女頭巾", y:-1, rows: FRONT } });
  V["acc|修女頭巾"] = { ...(V["acc|修女頭巾"] || {}), ...withR({
    /* 側面（面向左）：額頭白帶從前緣到第 9 欄，前緣一欄白色內襯包到下巴下面，頭巾從後腦垂到背後 */
    side: { y:-1, rows: [
      at(10, "OOOOOO"),
      at(8, "OO1222223OOO"),
      at(6, "OO12222222233OO"),
      at(5, "O112222222222233O"),
      at(4, "O1222222222222233O"),
      at(3, "O12222222222222233O"),
      ...R(at(3, "OWWWWWW12222222233O"), 2),
      at(3, "OOOOOOW12222222233O"),
      ...R(at(8, "OW12222222233O"), 2),
      ...R(at(9, "OW1222222233O"), 6),
      at(9, "OW122222233O"),
      at(8, "OWWW122223O"),
      at(7, "OWWWW12223O"),
      at(11, "O12222233O"),
      at(13, "O122233O"),
      at(14, "O12233O"),
      ...R(at(15, "O1233O"), 2),
      at(15, "O333O"),
      at(16, "OOO"),
    ] },
    back: { y:-1, rows: BACK },
    /* 左前：開口偏左（第 6–13 欄），近側的白色內襯在第 15 欄蓋住耳朵，頭巾垂到兩肩 */
    diag: { y:-1, rows: [
      at(9, "OOOOOOOO"),
      at(7, "OO11222222OO"),
      at(6, "OO11222222223OO"),
      at(5, "O112222222222233O"),
      at(4, "O1222222222222233O"),
      at(3, "O12222222222222233O"),
      ...R(at(2, "O1" + "W".repeat(12) + "122233O"), 2),
      at(2, "O1W" + "O".repeat(10) + "W122233O"),
      ...R(at(2, "O1WO........OW122233O"), 8),
      at(2, "O1WWO.......OWW12233O"),
      at(2, "O1WWWO......OWWW1233O"),
      at(2, "O12WO.......OWWW1233O"),
      ...R(at(2, "O122O........O122233O"), 2),
      at(3, "O12O........O12233O"),
      at(3, "OOOO........OOOOOOO"),
    ] },
    bdiag: { y:-1, rows: BDIAG },
  }) };
})();
window.MASK_HAIR = Object.assign(window.MASK_HAIR || {}, { "修女頭巾": "all" });
