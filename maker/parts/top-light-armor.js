/* 上衣「輕甲」（奇幻・傳統，中性）。格式同 male.js（EXTRA、VIEWS）
   參考（2026-12-09，三個都只看到搜尋摘要，沒有打開圖逐格看）：
   - pixie.haus：Fantasy Armor: Bronze Cuirass with Pauldrons https://pixie.haus/pixelart/580811/bronze-breastplate-fantasy-armor-game-asset
     ——胸甲與護肩連成一件、光從左上；借鏡「胸甲左半亮、右半暗，護肩是獨立的圓塊」。
   - OpenGameArt：Medieval armor pixel art（CC0）https://opengameart.org/content/medieval-armor-pixel-art
     ——胸甲（chest plate）與護肩（pauldron）分成獨立零件疊在素體上；借鏡「護肩是蓋在袖子上的一塊，袖子從底下伸出來」。
   - itch.io：Pixel Armor Pack 1（Emblem Adept）https://emblemadept.itch.io/pixel-armor-pack-1
     ——小尺寸的胸甲靠一條中央稜線和一兩格亮面表現金屬；借鏡正中稜線（左亮右暗）＋小紋章。
   設計：跟「鎧甲」（方塊護肩、整件金屬、腰帶）、「盜賊皮甲」（無袖、單邊護肩、斜帶）、「冒險者」（布衣、斜帶、腰帶）分開——
   圓形護肩（兩邊對稱、比手臂寬一格、上下圓角）、護肩下面露出布衣的長袖（A）、
   胸甲正中一條稜線（左 1 右 3）與 2×2 的金紋章（G），胸甲下緣往中間收成尖，兩邊露出布衣，
   腰下一列布裙擺（A，a 是褶），可以接「鎧甲裙」。
   顏色：胸甲、護肩 2（上衣色，選銀、灰最像金屬），布衣 A（配色），紋章 G。 */
(() => {
  const FRONT = [
    "......OOO1ASSA2OOO......",
    "....O112O111322O122O....",
    "....O123O121322O233O....",
    ".....OOOO12GG23OOOO.....",
    ".....OAaO22GG23OaAO.....",
    ".....OAaO221333OaAO.....",
    ".....OAaOAO33OAOaAO.....",
    ".....OAOAaAOOAaAOAO.....",
  ];
  /* 布裙擺的下半（2026-12-23，上衣的 hem）：蓋在下身上面的布衣下襬，兩條褶 a，最下面一列是暗面。
     只到 y29、不寬過第 7–16 欄：配長褲看得出是束腰布衣，配鎧甲裙時甲片（y29–33）還露得出來。
     背面規則會把五格以下的 A 換成底色（變成金屬色），所以背面也給一份 */
  const HEM = [
    ".......OAAaAAaAAO.......",
    ".......OAAaAAaAAO.......",
    ".......OaaaaaaaaO.......",
  ];
  const HEM_BACK = HEM;
  EXTRA.push({ key:"top", cat:"奇幻・傳統", item:{ name:"輕甲", y:19, rows: FRONT, hem:{ y:27, rows: HEM, back:{ y:27, rows: HEM_BACK } } } });

  /* 背面：背面規則會把配色 A 換成底色，袖子、裙擺變成金屬色，所以手畫。
     背甲沒有紋章與稜線、下緣平的，領口與裙擺是布（A）；左後由這張套規則 */
  const BACK = [
    "......OOO1AAAA2OOO......",
    "....O112O112222O122O....",
    "....O123O122223O233O....",
    ".....OOOO122223OOOO.....",
    ".....OAaO222223OaAO.....",
    ".....OAaO222233OaAO.....",
    ".....OAaO333333OaAO.....",
    ".....OAOAaAAAAaAOAO.....",
  ];
  /* 側面（面向左，fit：第 8 欄前緣、9–10 前胸、11–14 手臂、15–16 背、17 背的描邊）。
     規則轉的側面手臂取正面第 6、7 欄，護肩變成背後一塊白色方塊、看不出是圓的，所以手畫：
     圓護肩蓋在手臂上方（y19 頂弧、y20–21、y22 底弧），下面是布袖；前胸邊緣露出紋章一格，胸甲下緣往前收 */
  const SIDE = [
    ".........OASOOO22O......",
    "........O1O1112O2O......",
    "........O1O1223O3O......",
    "........O2OOOOOO3O......",
    "........OG2OAaO23O......",
    "........O12OAaO33O......",
    "........O3AOAaO33O......",
    "........OAaOAAOaAO......",
  ];
  /* 面向右：輪廓同面向左，金屬的亮面、暗面對調（整張翻轉後光才回到左上） */
  const relit = rows => rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1"));
  VIEWS["top|輕甲"] = { back:{ y:19, rows: BACK }, side:{ y:19, fit:true, rows: SIDE }, rside:{ y:19, fit:true, rows: relit(SIDE) } };
})();
