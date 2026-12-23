/* 毛皮背心（2026-12-09）：蠻族戰士的上衣。無袖、露出手臂；肩上一圈毛皮，下緣是鋸齒的毛尖；
   胸前兩條皮繩交叉成 X；腰間兩列粗皮帶、正中金屬扣。
   參考：
   - https://opengameart.org/content/lpc-barbarian-sprite-base
     LPC 的蠻族素體：手臂整條露出來、上身只靠肩上的毛皮和腰帶辨認，小尺寸也看得出是蠻族。
   - https://pixie.haus/pixelart/706484/medieval-adventurer-leather-fur-gear
     皮革配毛皮：毛皮集中在領口與肩膀、顏色比皮革淺很多，靠明度差分開；腰間一條粗皮帶收住。
   - https://opengameart.org/content/animated-shield-maiden-sprite-busts
     俯視角的北歐戰士行走圖：胸前的皮帶用一兩格寬的線就夠，要跟底色拉開明度，太細的花紋走路時會糊掉。
   顏色：皮革用上衣色（2、3），毛皮用配色（領子）A、毛的陰影 a，選米白、淺灰就是淺色的毛（試過用白 W 或上衣的亮面 1：
   W 會被自動明暗壓成灰紫色、看起來像條紋；1 跟皮革分不開）。皮繩用亮面 1（淺色的生皮繩，用暗的 4 在深色皮革上看不出來），皮帶用領結・腰帶色 R／r，扣環 G。
   毛皮在 y20–21 比肩膀各寬一格（第 4、19 欄），看起來厚；y22 的毛尖跟手臂、胸口交錯成鋸齒，
   毛尖下面一列手臂是皮膚暗面 s（毛的影子），淺色毛和皮膚才分得開。胸口 y19–20 是 V 領露出的皮膚。 */
(function () {
  const V = window.VIEWS;
  const FRONT = [
    ".......OAaASSAaAO.......",
    "....OAAaAAaSSaAAaAAO....",
    "....OAAaA122221AaAAO....",
    ".....OaOa212212aOaO.....",
    ".....OsO22211223OsO.....",
    ".....OSO22122123OSO.....",
    ".....OSORRRGGRRrOSO.....",
    ".....OSOrrrGGrrrOSO.....",
  ];
  /* 皮帶下面的下襬（2026-12-23，上衣的 hem）：一列皮革，下面一圈毛皮，最下面一列是一撮一撮的毛尖（空格露出下身），跟肩上的毛呼應 */
  const HEM = [
    ".......O22322322O.......",
    ".......OAAaAAaAAO.......",
    ".......OaO.aa.OaO.......",
  ];
  window.EXTRA.push({ key: "top", cat: "奇幻・傳統", g: "偏男", item: { name: "毛皮背心", y: 19, rows: FRONT, hem: { y: 27, rows: HEM, back: { y: 27, rows: HEM } } } });

  /* 背面：毛皮整圈圍住後頸，背上一樣是 X 的皮繩，皮帶沒有扣 */
  const BACK = [
    ".......OAAAAAAAAO.......",
    "....OAAaAAAAAAAAaAAO....",
    "....OAAaAaAAAAaAaAAO....",
    ".....OaOa21aa12aOaO.....",
    ".....OsO22211223OsO.....",
    ".....OSO22122123OSO.....",
    ".....OSORRRRRRRrOSO.....",
    ".....OSOrrrrrrrrOSO.....",
  ];
  V["top|毛皮背心"] = { back: { y: 19, rows: BACK } };
})();
