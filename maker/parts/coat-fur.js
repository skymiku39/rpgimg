/* 毛領大衣（外套・長外套，中性）：國王／北方貴族穿的長到腳踝、厚重的斗篷式大衣。格式同 cloth-more.js（EXTRA、VIEWS）。
   參考：
   - https://pixie.haus/pixelart/340119/majestic-bull-king-royal-armor-pose
     紅色斗篷的白色內裡加點狀黑斑、脖子一個扣環；借鏡：貂皮在小尺寸只要「白底＋稀疏、錯開的黑點」就讀得出來，不畫毛的紋路。
   - https://pixie.haus/pixelart/614265/skeletal-king-regal-attire-royal-portrait
     暗紅長袍、領口與邊緣一圈帶黑斑的白毛；借鏡：毛邊沿著領口、前襟、下襬一圈連續，長袍本身大片單色，靠折線的暗面撐出厚重感。
   - https://sanctumpixel.itch.io/human-king-top-down-pixel-art-character-assets
     俯視角的國王：披風從肩膀蓋住手臂、下襬到腳邊只露鞋子；借鏡：上半身是一圈寬的毛皮披肩（比肩膀寬），下面才是長袍，輪廓呈 A 字。
   做法：
   - 正面：y19–24 是蓋過肩膀的貂皮小披肩（第 3–20 欄，比手臂寬，所以寬肩不外擴），喉嚨與胸口兩個金扣（G）；
     y25 以下長袍蓋住手臂，前襟開口沿著兩條兩欄寬的白毛邊往下張開（y25–29 開口第 11–12 欄、y30–33 第 10–13 欄、y34 以下第 9–14 欄），
     看得到裡面的上衣、下身和走路的腿；y38–39 是白毛下襬、y40 收描邊，只露鞋子。黑斑用描邊色 O（大衣色的深色），隔兩三格錯開。
   - cover:40：下襬範圍內，下身不會從大衣兩側露出來。
   - 側面、背面手畫（規則轉的話前襟毛邊會變成背上的白色直條）；左後由背面套規則，左前由正面套規則。
     側面照新座標畫（fit:true）：前緣兩欄白毛邊、肩上一圈披肩、袍子往後鼓，手掌由「hand」圖層只露指尖。
   - 面向右的側面 rside：輪廓照原圖、亮面 1 與暗面 3 對調，整張翻轉後光仍在左上。 */
(() => {
  const V = window.VIEWS;
  const R = (row, n) => Array(n).fill(row);
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };

  EXTRA.push({ key:"coat", cat:"長外套", item:{ name:"毛領大衣", y:19, cover:40, sideHand:"", rows:[
    "......OWWWW..WWWWO......",   // y19 毛領圍住脖子
    ".....OWWOWWGGWWOWWO.....",   // y20 喉嚨的金扣
    "....OWOWWWWWWWWWWOWO....",
    "...OWWWWOWWGGWWOWWWWO...",   // y22 胸口的金扣
    "...OWOWWWWWWWWWWWWOWO...",
    "....O2OOOWW..WWOOO2O....",   // y24 披肩下緣，前襟毛邊從這裡往下
    "....O1222WW..WW2223O....",
    "....O1222OW..WO2223O....",
    "....O1232WW..WW2323O....",
    "....O1232WW..WW2323O....",
    "....O1232WO..OW2323O....",
    "....O123WW....WW323O....",   // y30 開口變寬
    "....O123WW....WW323O....",
    "....O123OW....WO323O....",
    "....O123WW....WW323O....",
    "...O123WW......WW323O...",   // y34 下襬張開
    "...O123OW......WO323O...",
    "...O123WW......WW323O...",
    "...O123WW......WW333O...",
    "...OWOWWW......WWWOWO...",   // y38 白毛下襬
    "...OWWWOW......WOWWWO...",
    "...OOOOOO......OOOOOO...",
  ] } });

  const side = { y:19, fit:true, rows:[
    "........OWWWWWO.........",   // y19
    ".......OGWWOWWWO........",   // y20 前緣的金扣
    ".......OWOWWWWWOWO......",
    "......OWWWWOWWWWWWO.....",
    "......OWWOWWWWWOWWWO....",
    "......OWOOOOO4OOOO3O....",   // y24 披肩下緣（第 13 欄用 4，理由同 y40）
    "......OWW1O2223O33O.....",   // y25–26 袍子裡的袖子（第 10、15 欄描邊；第 13 欄不能是描邊，不然 hand 會畫成整隻手掌蓋掉袖口）
    "......OWO1O2223O33O.....",
    "......OWW1OWWWWO33O.....",   // y27 袖口的白毛，指尖（hand 圖層 y28–29）從這裡伸出來
    "......OWW122232233O.....",
    "......OWO122232233O.....",
    "......OWW122232233O.....",
    "......OWW122232233O.....",
    "......OWO122232233O.....",
    "......OWW122232233O.....",
    ".....OWW12223222333O....",   // y34 下襬往後鼓
    ".....OWO12223222333O....",
    ".....OWW12223222333O....",
    ".....OWW12223222333O....",
    ".....OWOWWWWOWWWWOWO....",   // y38 白毛下襬
    ".....OWWWOWWWWWOWWWO....",
    ".....OOOOOOOO4OOOOOO....",   // y40 第 13 欄用最暗色 4：主程式看到「第 10、13 欄都是描邊」的列就把 hand 畫成整隻手掌（當成有畫手臂），會蓋掉袖口
  ] };

  const back = { y:19, rows:[
    "......OWWWWWWWWWWO......",
    ".....OWWOWWWWWWOWWO.....",
    "....OWOWWWWWWWWWWOWO....",
    "...OWWWWOWWWWWWOWWWWO...",
    "...OWOWWWWWWWWWWWWOWO...",
    "....O2OOOOOOOOOOOO2O....",
    ...R("....O12222222222223O....", 2),
    ...R("....O12232222223223O....", 8),
    ...R("...O1223222222223223O...", 4),
    "...OWOWWWWWOWWWWWWOWO...",
    "...OWWWOWWWWWWWWOWWWO...",
    "...OOOOOOOOOOOOOOOOOO...",
  ] };

  /* 左後（2026-12-23，混搭檢查 U20）：照規則轉出來的圖，只把毛披肩近側 y22–23 的外緣收一格，跟上下列、袍子對齊。
     規則轉的那兩列比長髮多凸一格，長髮在走 1 往另一邊晃一格時，頭髮旁邊會露出兩格孤立的白毛。
     arms:true：走路照規則擺手。noWide：寬肩不外擴，跟正面一樣（整件本來就比手臂寬）。l、r：袍子左邊、右邊那欄的明暗；spot：下襬那顆黑斑（規則轉的 rbdiag 沒有）。面向右的 l、r 對調，光仍在左上。 */
  const bdiag = (l, r, spot) => ({ y:19, arms:true, noWide:true, rows:[
    ".....OWWWWWWWWWO........",
    "....OWWOWWWWWWO.........",
    "...OWOWWWWWWWWWOO.......",
    "...OWWWOWWWWWWWWWO......",   // y22–23 收一格
    "...OWOWWWWWWWWWWOO......",
    "...O2OOOOOOOOOOOO.......",
    ...R(`...O${l}22232222233O.......`, 2),
    ...R(`...O${l}22332222333O.......`, 2),
    ...R(`...O${l}22332222322${r}O......`, 6),
    ...R(`..O${l}2232322222322${r}O.....`, 4),
    `..OWOWWWWWW${spot}WWWWOWO.....`,
    "..OWWWOWWWWWWWOWWWO.....",
    "..OOOOOOOOOOOOOOOOO.....",
  ] });

  V["coat|毛領大衣"] = { side, rside: relit(side), back, bdiag: bdiag("1", "3", "O"), rbdiag: bdiag("3", "1", "W") };
})();
