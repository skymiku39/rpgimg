/* 村姑裙（2026-12-09）：中世紀村莊女孩的全套，RPG 村民 NPC 常見的造型。
   參考：
   - https://opengameart.org/node/140476（Dirndl Outfit，給 24×32／48×64 素體疊的一層）：
     白上衣＋深色束腹背心＋寬裙＋白圍裙四塊分得很清楚，小尺寸靠「白／深／白」的明度對比辨認。
   - https://pixie.haus/pixelart/432216（深藍灰的裙裝配一件淺色圍裙綁在腰上）：
     圍裙只蓋裙子前面中間一塊、比裙子窄，下緣在裙襬上方，兩側露出裙子。
   - https://cyangmou.itch.io/rpg-character-template-peasent-clothes（RPG 俯視角的農民服）：
     村民衣服用少量大色塊、袖子短而蓬，下襬寬，輪廓一眼看得出是「村姑」。
   跟現有的區別：女僕全套是及膝、白色從胸口一路連到下襬；連身洋裝是一色及膝。
   村姑裙是白色泡泡短袖（肩上往外鼓一格）、方領露出白襯衣、束腹背心（配色 A）胸前紅色交叉綁帶（R），
   腰上一條白圍裙帶、只蓋裙子前面的白圍裙、裙子（主色 2）寬到小腿（y38），露出一小段小腿。
   背面手畫：白袖、背心、圍裙帶在腰後打結垂兩條帶子，裙子沒有圍裙；左後由背面套規則。 */
(function () {
  const V = window.VIEWS;
  const FRONT = [
    ".......OWWSSSSWWO.......",   // y19 肩上白襯衣、方領
    ".....OWWWASSSSAWWWO.....",   // y20 泡泡袖鼓起、背心肩帶
    "....OWWWWAWWWWAWWWWO....",   // y21 泡泡袖最寬、領口白襯衣
    "....OWWWWARAARAWWWWO....",   // y22 背心上的紅色交叉綁帶
    ".....OOOAAARRAAAOOO.....",   // y23 袖口
    ".....OSsAARAARAAsSO.....",   // y24
    ".....OSsAAARRAAAsSO.....",   // y25
    ".....OSOWWWWWWWWOSO.....",   // y26 圍裙腰帶
    ".......O2WWWWWW2O.......",   // y27 裙子＋圍裙
    ".......22WWWWWW22.......",   // y28
    ".....O222WWWWWW222O.....",
    ".....O232WWWWWW232O.....",
    "....O2232WWWWWW2322O....",
    "....O2232WWWWWW2322O....",
    "....O2322WWWWWW2232O....",
    "...O22322WWWWWW22322O...",
    "...O22322W3333W22322O...",   // y35 圍裙下緣的影子
    "...O22322OOOOOO22322O...",   // y36 圍裙下緣
    "...O3333333333333333O...",   // y37 裙襬暗面
    "...OOOOOOOOOOOOOOOOOO...",   // y38 裙襬（小腿中間）
  ];
  const BACK = [
    ".......OWWWWWWWWO.......",   // y19 後領白襯衣
    ".....OWWWAAAAAAWWWO.....",
    "....OWWWWAAAAAAWWWWO....",
    "....OWWWWAAAAAAWWWWO....",
    ".....OOOAAAAAAAAOOO.....",
    ".....OsSAAAAAAAASsO.....",
    ".....OsSAAAAAAAASsO.....",
    ".....OSOWWW33WWWOSO.....",   // y26 圍裙帶、腰後的結（暗一階）
    ".......O22W22W22O.......",   // y27 垂下的兩條帶子
    ".......222W22W222.......",
    ".....O2222W22W2222O.....",
    ".....O232222222232O.....",
    "....O22322222222322O....",
    "....O22322222222322O....",
    "....O23222222222232O....",
    "...O2232222222222322O...",
    "...O2232222222222322O...",
    "...O2232222222222322O...",
    "...O3333333333333333O...",
    "...OOOOOOOOOOOOOOOOOO...",
  ];
  window.EXTRA.push({ key: "suit", cat: "奇幻・傳統", g: "偏女", item: { name: "村姑裙", y: 19, rows: FRONT } });
  V["suit|村姑裙"] = { ...(V["suit|村姑裙"] || {}), back: { y: 19, rows: BACK } };
})();
