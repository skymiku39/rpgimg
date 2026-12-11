/* 護士服（全套，日常，中性）與護士帽（頭上配件，中性）（2026-12-09）。醫療 NPC 用，健全、不性感化。格式同 fantasy.js（EXTRA、VIEWS、ACC_FIT）。
   參考：
   - https://pixie.haus/pixelart/178372/nurse-standing-32x32-game-asset（32×32 的護士：白色制服＋白帽，帽子正面一個偏紅的十字是全身唯一的強調色）
   - https://free-game-assets.itch.io/doctors-pixel-art-character-sprite-sheets-pack、https://marketplace.unity.com/packages/2d/characters/pixel-art-characters-hospital-pack-165624
     （醫院 NPC 的像素素材包，男女護士同款：及膝或褲裝的白色制服、短袖、胸前口袋，靠領口和腰的一條色線跟醫生的白袍分開）
   - https://sanctumpixel.itch.io/healer-top-down-pixel-art-character-assets（俯視角的治療師 NPC：衣服大片單色，只在領口、腰帶放一點對比色，小尺寸才讀得出來）
   （頁面都只看到搜尋摘要與縮圖說明，沒有逐格對照。）
   借鏡：整件白色只用 1、2、3 三階，對比色集中在三個地方——領口的滾邊（A，配色，選淺藍、粉紅最像）、腰帶（R）、帽子的紅十字（H）；
   胸前口袋只用上緣一條滾邊加暗面的口袋框，不另外畫筆；帽子做成小小的摺帽，帽身正面放十字，下面一條往外翻的帽緣。

   帽子的十字（2026-12-12 改）：原本用 R（領結・腰帶色），配件色選紅時十字看不到、腰帶換色時十字也跟著變。
   現在是固定色：一塊 6×3 的白底（W）上畫愛心紅（H）的十字，帽身是什麼顏色都讀得出來；帽身的配件色留在左右各一欄與帽緣（選白色最像護士帽）。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const at = (x, s) => ".".repeat(x) + s + ".".repeat(24 - x - s.length);   // 把一段畫在第 x 欄起，補滿 24 欄
  /* 面向右用：亮面 1 與暗面 3 對調（同 fantasy.js） */
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });

  /* ================= 護士服（全套） =================
     及膝的連身制服，輪廓照連身洋裝（短袖到 y22、手臂從 y23 露出來），裙身往下多兩列到 y36（膝蓋）。
     淺 U 領一圈滾邊（A，y19–20），右胸一個口袋（y22 上緣滾邊 A、y23 口袋暗面 3；跟領口隔一列，不然會連成一片），
     y25 腰帶（R），裙身兩條直褶（3）。顏色用全套色卡（選白色）。 */
  const SKIRT = [
    ".......O22222222O.......",
    ".......2222222222.......",
    ".....O222322223222O.....",
    ".....O222322223222O.....",
    "....O22232222223222O....",
    "....O22232222223222O....",
    "....O22232222223222O....",
    "....O22232222223222O....",
    "....O33333333333333O....",
    ".....OOOOOOOOOOOOOO.....",
  ];
  const NURSE = [
    ".......O2ASSSSA2O.......",
    "......O122AAAA222O......",
    ".....O122222222222O.....",
    ".....O3322222AAA33O.....",
    ".....OSs22222333sSO.....",
    ".....OSs22222222sSO.....",
    ".....OSsRRRRRRRRsSO.....",
    ".....OSO22222222OSO.....",
  ].concat(SKIRT);
  EXTRA.push({ key:"suit", cat:"日常", item:{ name:"護士服", y:19, rows: NURSE } });
  /* 背面：規則會把腰帶（R）換成底色，所以手畫：後領一條滾邊、腰帶繞到背後，沒有口袋 */
  V["suit|護士服"] = { ...(V["suit|護士服"] || {}), back: { y:19, rows: [
    ".......O2AAAAAA2O.......",
    "......O1222222222O......",
    ".....O122222222222O.....",
    ".....O332222222233O.....",
    ".....OSs22222222sSO.....",
    ".....OSs22222222sSO.....",
    ".....OSsRRRRRRRRsSO.....",
    ".....OSO22222222OSO.....",
  ].concat(SKIRT) } };

  /* ================= 護士帽（頭上配件） =================
     小小的摺帽戴在頭頂前方：上面是帽身（正面中間一塊 6×3 的白底 W、裡面 4×3 的紅十字 H，都是固定色），下面一條往外翻、比帽身寬兩格的帽緣，
     帽身和帽緣之間一列暗面是摺痕。y-2 起，比頭頂（y0）高兩列。帽身用配件色。 */
  const CAP = [
    at(8, "OOOOOOOO"),
    at(7, "O1WWHHWW2O"),
    at(7, "O1WHHHHW2O"),
    at(7, "O1WWHHWW3O"),
    at(6, "O3333333333O"),
    at(6, "O1222222223O"),
    at(6, "OOOOOOOOOOOO"),
  ];
  const CAP_BACK = [
    at(8, "OOOOOOOO"),
    at(7, "O11222223O"),
    at(7, "O12222223O"),
    at(7, "O12222233O"),
    at(6, "O3333333333O"),
    at(6, "O1222222223O"),
    at(6, "OOOOOOOOOOOO"),
  ];
  EXTRA.push({ key:"acc", cat:"頭上", item:{ name:"護士帽", y:-2, rows: CAP } });
  V["acc|護士帽"] = { ...(V["acc|護士帽"] || {}), ...withR({
    /* 側面（面向左）：帽身側著看是前高後低的斜面（前緣最高），十字在正面看不到；帽緣往後腦延伸 */
    side: { y:-2, rows: [
      at(7, "OOO"),
      at(6, "O11OO"),
      at(6, "O1122OO"),
      at(6, "O112222OO"),
      at(5, "O3333333333O"),
      at(5, "O1222222223O"),
      at(5, "OOOOOOOOOOOO"),
    ] },
    back: { y:-2, rows: CAP_BACK },
    /* 左前：帽身正面偏左（十字中心在第 10–11 欄），右邊一欄是帽身的側面（3），帽緣往右（後腦）多伸一格 */
    diag: { y:-2, rows: [
      at(8, "OOOOOOOO"),
      at(7, "OWWHHWW23O"),
      at(7, "OWHHHHW23O"),
      at(7, "OWWHHWW33O"),
      at(6, "O33333333333O"),
      at(6, "O12222222223O"),
      at(6, "OOOOOOOOOOOOO"),
    ] },
    /* 左後：背面往左一格，左邊一欄是帽身的側面 */
    bdiag: { y:-2, rows: [
      at(7, "OOOOOOOO"),
      at(6, "O11222223O"),
      at(6, "O12222223O"),
      at(6, "O12222233O"),
      at(5, "O3333333333O"),
      at(5, "O1222222223O"),
      at(5, "OOOOOOOOOOOO"),
    ] },
  }) };
  /* 貼合髮型：照頭頂高度整頂往下移（同貝雷帽） */
  if (FIT["貝雷帽"]) FIT["護士帽"] = FIT["貝雷帽"];
})();
