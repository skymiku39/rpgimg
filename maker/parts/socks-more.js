/* 襪子的補充：條紋過膝襪、吊帶襪（長襪、偏女）。格式同 cloth-more.js（EXTRA）
   參考：
   - https://sockdreams.com/shadow-stripes-thigh-high.html （實物的條紋過膝襪）：
     條紋寬度一致、從襪口一路排到腳踝，襪口是另一圈收邊；條紋用「襪子色＋白」兩色交錯最好認。
   - https://gandalfhardcore.itch.io/pixel-art-female-character128px/devlog/794734/female-pixel-art-character-update
     （128px 女性角色另外加了一層 Garter）：吊帶當成獨立的細線，從襪口往上接到裙子下面。
   - https://design.tutsplus.com/tutorials/kandi-runner-create-a-pixel-art-sprite-from-scratch--cms-21705
     （小尺寸行走圖的腿）：腿只有兩格寬，細節要整列處理（條紋、襪口都畫滿整列），不畫半格。
   - https://opengameart.org/node/182163 （LPC 的襪子部件；頁面擋自動抓取沒看到圖，只借「襪子獨立一層、跟鞋子分開疊」的做法）

   座標：腿 y34–41，左腿第 7–10 欄、右腿第 13–16 欄（描邊在 7、10、13、16）；裙子、短褲畫到 y33；鞋子從 y41 起。
   兩頭半、兩頭身會在 y34–38 抽 2–3 列腿（twoHeadRows()），條紋一定會被打亂。試過六種排法（襪口用暗面、亮面、配色，
   白或襪子色先開始，從 y34 或 y35 起），這一種在兩頭半正面抽完剛好是「皮膚、襪口、白、色、白」一列一條，
   斜向的遠側腿（往上一列）也不會出現三列以上的白塊；兩頭身只剩四列腿，襪口會被抽掉、條紋剩一列一條。 */
(() => {
  const LEG = ".......O23O..O23O.......";
  const WHITE = ".......OWWO..OWWO.......";

  /* 條紋過膝襪：y34 留一列皮膚（絕對領域），y35 襪口一圈用配色（A），往下白、襪子色每兩列交錯 */
  EXTRA.push({ key:"socks", cat:"長襪", g:"偏女", item:{ name:"條紋過膝襪", y:35, rows:[
    ".......OAAO..OAAO.......",
    WHITE, WHITE,
    LEG, LEG,
    WHITE,
  ] } });

  /* 吊帶襪：素色長襪。y36 蕾絲襪口一圈白；y35 蕾絲的花邊尖（白點落在描邊上，中間一格皮膚）。
     吊帶是一格寬的襪子色細線，在腿的內側那欄（第 9、14 欄），從花邊往上接到 y33（裙子、短褲的下緣蓋住上端）。
     放在外側那欄（第 8、15 欄）會跟腿的描邊黏成一條粗線，看不出是吊帶。 */
  const STRAP = ".........2....2.........";
  EXTRA.push({ key:"socks", cat:"長襪", g:"偏女", item:{ name:"吊帶襪", y:33, rows:[
    STRAP, STRAP,
    ".......W.2W..W2.W.......",
    WHITE,
    LEG, LEG, LEG, LEG,
  ] } });
})();
