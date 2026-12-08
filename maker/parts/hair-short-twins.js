/* 短雙馬尾（2026-12-09）：綁在耳朵上方的兩小束，短而翹，只垂到下巴，尾端往外翹開；髮圈用領結色 R。
   參考：
   - https://abbiplays4fun.itch.io/girl-w-pigtails-animation （雙馬尾小人把「靜止」與「會動」的馬尾分成兩份圖，髮束是獨立一塊，跟頭分開擺）
   - https://opengameart.org/content/lpc-update-now-animated-relm-hairstyle-pieces-xlong-ponytail-bangs-and-braids-headband （LPC 把馬尾、辮子拆成獨立部件疊在頭上，各方向另外畫）
   - https://www.adobe.com/uk/products/firefly/discover/how-to-make-pixel-art.html （先定輪廓再上色；曲線的階梯要有固定節奏，翹起的髮尾才順）
   借鏡：短雙馬尾辨識靠輪廓——髮圈小、髮束一出髮圈就鼓成一團，往下收細後在下巴高度往外勾起來（像逗號）；
   跟長雙馬尾（垂到腰）、低雙馬尾（耳後往下垂）、螺旋雙馬尾（一圈圈的鑽頭）都不一樣。髮束當成一個團塊：靠外上亮（1）、中間一條斜暗線（3）、
   下緣與翹起的尾端內側暗；髮圈用 R（跟領結同色），在深髮色上也看得出來。
   - 正面：照雙馬尾的位置（x:-3、y7 起，mirror:"both"），髮圈在耳朵上方 y9，尾端 y16–17 往外翹。
   - 側面：近側那束另外手畫（髮圈只露兩格，尾端往後勾），畫在 over；遠側那束往後一格、暗一階畫在後髮圖層（同 hair-drills.js，
     往後兩格的話露出來的幾乎都是描邊，變成一條黑塊）。
   - 左前：遠側那束暗一階在畫面左邊（後髮圖層），近側那束在耳朵後上方（over），尾端往畫面右邊翹。
   - 左後：兩束都在後髮圖層，右邊（遠側）暗一階。
   - 面向右：rside、rdiag 的明暗不對調（整張翻轉後亮面回到左上）。 */
(function () {
  const V = window.VIEWS;
  const rev = r => r.split("").reverse().join("");
  const dark = r => r.replace(/2/g, "3").replace(/1/g, "2");   // 遠側暗一階（3 不再壓成 4，小束才不會變成一塊黑）
  const swap = r => r.replace(/1/g, "x").replace(/3/g, "1").replace(/x/g, "3");
  const pad = (l, r) => l + ".".repeat(24 - l.length - r.length) + r;
  const at = (x, r) => pad(".".repeat(x) + r, "");

  /* 正面左邊那束（第 -3～4 欄；第 5～7 欄是從頭側拉到髮圈的一小撮，被頭蓋住大半），y7 起 */
  const FRONT = [
    "....OOOO",                                          // y7 頭側拉出來的一小撮
    "...O1222",
    "..ORRRRO",                                          // y9 髮圈（領結色）
    ".O11223O",                                          // 鼓起來
    "O112323O",
    "O123233O",
    "O12233O.",
    ".O1233O.",                                          // 收細
    "OO1323O.",
    "O13O33O.",                                          // y16 外側那撮往外翹開
    ".OO.O3O.",
    ".....O..",
  ];
  /* 側面、左前近側：髮圈只露兩格（綁在頭側面上，耳朵上方），髮束貼著後腦垂下，尾端往後（右）勾起來，第 0 欄放在頭的第 12 欄 */
  const NEAR = [
    "..OOO....",                                         // y7
    ".O122O...",
    ".ORRO....",                                         // y9 髮圈
    "O1122O...",
    "O11223O..",
    "O122323O.",
    ".O12233O.",
    "..O1233O.",
    "..O1323OO",                                         // y15
    "...O33O1O",                                         // y16 尾端往後翹
    "....OO.O.",
  ];
  /* 面向右用：明暗對調，整張翻轉後亮面回到左上 */
  const NEAR_R = NEAR.map(swap);

  window.EXTRA.push({ key: "back", cat: "綁起來", g: "偏女", item: { name: "短雙馬尾", x: -3, y: 7, mirror: "both", rows: FRONT } });
  const side = rows => ({ y: 7, rows: rows.map(r => at(13, dark(r))), over: { y: 7, rows: rows.map(r => at(12, r)) } });
  const diag = rows => ({ y: 7, rows: FRONT.map(r => pad(dark(r), "")), over: { y: 7, rows: rows.map(r => at(14, r)) } });
  V["back|短雙馬尾"] = {
    side: side(NEAR),
    diag: diag(NEAR),
    bdiag: { y: 7, rows: FRONT.map(r => pad(r, rev(dark(r)))) },
    rside: side(NEAR_R),
    rdiag: diag(NEAR_R),
  };
})();
