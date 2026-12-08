/* 巫女服（全套、奇幻・傳統、偏女）：白色小袖、寬袖，紅色緋袴到腳踝，腰前綁帶打結。
   參考：
   - https://pixie.haus/pixelart/407597（Serene Miko in Red and White Kimono）：白色上身＋紅色腰帶與袖緣、下身寬而垂到腳邊，
     整體只用白、紅、黑幾色。借鏡：白衣只靠描邊和少量暗面，紅色集中在腰與下身，縮小後一眼認得出巫女。
   - https://tvtropes.org/pmwiki/pmwiki.php/Main/Miko：巫女的辨識點是白色小袖配紅色袴，袴常畫成長的裙狀（行燈袴）。
     借鏡：袴畫成沒有腿縫的長裙狀，走路時腿藏在袴裡（lf 規則），只有腳從下襬露出來。
   - https://cosplay-s.blogspot.com/2010/11/how-to-cosplay-making-hakama-simple-way.html、https://dr-cos.info/fp-hakamaskirt.html：
     袴前面褶多、後面褶少，前帶在腰前打結，後面有腰板。借鏡：正面兩道往下張開的褶線、腰前垂下的結，背面腰上的腰板。
   顏色：白用 W（固定白，自動明暗補右緣、下緣的暗面）；紅用 R、r（領結・腰帶色卡，預設紅，換色就是別種顏色的袴）；描邊 O 跟全套色卡。
   背面規則會把 R、W 換成全套色，所以背面手畫；左後由背面套規則。 */
(() => {
  /* 正面：衣領內側一條紅（襦袢的領子）；寬袖從肩膀垂到 y26，袖口那列第 3–7、16–20 欄是描邊（寬袖規則，手從袖口下面伸出來）；
     袴從 y24 起：y24 前帶（r）、y25–26 前帶的結垂在正中；褶線 y27–32 在第 10、13 欄、y33–38 張開到第 9、14 欄（只折一次，兩頭半抽列後才不會斷成零碎的暗點）；y39 下襬、y40 底邊。 */
  const ROWS = [
    ".......OWWRSSRWWO.......",   // y19
    "......OWWWRSSRWWWO......",   // y20
    "....OWWWWWWRRWWWWWWO....",   // y21
    "....OWWWWWWWOWWWWWWO....",   // y22 衣襟交疊
    "...OWWWOWWWWOWWWOWWWO...",   // y23 袖子與身體之間一條描邊
    "...OWWWOrrrrrrrrOWWWO...",   // y24 前帶
    "...OWWWORRRrrRRROWWWO...",   // y25 結
    "...OOOOORRRrrRRROOOOO...",   // y26 袖口
    ".......ORRrRRrRRO.......",   // y27
    ".......ORRrRRrRRO.......",   // y28
    "......ORRRrRRrRRRO......",   // y29 往下張開
    "......ORRRrRRrRRRO......",
    "......ORRRrRRrRRRO......",
    "......ORRRrRRrRRRO......",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....OrrrrrrrrrrrrO.....",   // y39 下襬
    "......OOOOOOOOOOOO......",   // y40
  ];
  EXTRA.push({ key:"suit", cat:"奇幻・傳統", g:"偏女", item:{ name:"巫女服", y:19, rows: ROWS } });

  /* 背面：沒有衣領的 V；袴的後帶與腰板（y24–27，描邊框起來的一塊），後面的褶只畫兩道 */
  VIEWS["suit|巫女服"] = { ...(VIEWS["suit|巫女服"] || {}), back:{ y:19, rows:[
    ".......OWWWWWWWWO.......",   // y19
    "......OWWWWWWWWWWO......",
    "....OWWWWWWWWWWWWWWO....",
    "....OWWWWWWWWWWWWWWO....",
    "...OWWWOWWWWWWWWOWWWO...",   // y23
    "...OWWWOrrrrrrrrOWWWO...",   // y24 後帶
    "...OWWWORORRRROROWWWO...",   // y25 腰板（後帶下面描邊框起來的一塊）
    "...OOOOORORRRROROOOOO...",
    ".......ORROOOORRO.......",   // y27 腰板下緣
    ".......ORRrRRrRRO.......",
    "......ORRRrRRrRRRO......",
    "......ORRRrRRrRRRO......",
    "......ORRRrRRrRRRO......",
    "......ORRRrRRrRRRO......",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....ORRRrRRRRrRRRO.....",
    ".....OrrrrrrrrrrrrO.....",
    "......OOOOOOOOOOOO......",
  ] } };

  /* 側面（面向左，fit:true 照新座標）：規則轉出來的衣領紅線會在胸前疊成一個紅叉、寬袖的袖口描邊走路時會留下深色方塊，所以手畫。
     第 8 欄前緣、9–10 前胸、11–14 袖子（描邊在 11、14，走路時 sideSwing 整塊前後擺）、15–16 背、17 背的描邊。
     衣領只在前緣兩列一條紅；y26 袖口，手掌（SIDE_HAND）從下面伸出來；袴往下前後都張開，後面多一格，褶線兩道。 */
  VIEWS["suit|巫女服"].side = { y:19, fit:true, rows:[
    ".........OSRWWWWO.......",   // y19
    "........OWRWWWWWWO......",   // y20 肩膀：袖子那四欄補滿、不加描邊
    "........OWWOWWOWWO......",   // y21
    "........OWWOWWOWWO......",
    "........OWWOWWOWWO......",
    "........OrrOWWOrrO......",   // y24 前帶、後帶
    "........ORROWWORRO......",
    "........ORROOOORRO......",   // y26 袖口
    ".......ORRRRRRRRRRO.....",   // y27
    ".......ORRRRRRRRRRO.....",
    "......ORRRrRRRrRRRRO....",   // y29 往下張開
    "......ORRRrRRRrRRRRO....",
    "......ORRRrRRRrRRRRO....",
    "......ORRRrRRRrRRRRO....",
    ".....ORRRrRRRRrRRRRO....",
    ".....ORRRrRRRRrRRRRO....",
    ".....ORRRrRRRRrRRRRO....",
    ".....ORRRrRRRRrRRRRO....",
    ".....ORRRrRRRRrRRRRO....",
    ".....ORRRrRRRRrRRRRO....",
    ".....OrrrrrrrrrrrrrO....",   // y39 下襬
    "......OOOOOOOOOOOOO.....",   // y40
  ] };
})();
