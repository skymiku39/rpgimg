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
   斜向的遠側腿（往上一列）也不會出現三列以上的白塊；兩頭身只剩四列腿，所以另外帶一種畫法（heads[2]，見下面）。 */
(() => {
  const LEG = ".......O23O..O23O.......";
  const WHITE = ".......OWWO..OWWO.......";

  /* 條紋過膝襪：y34 留一列皮膚（絕對領域），y35 襪口一圈用配色（A），往下白、襪子色每兩列交錯 */
  EXTRA.push({ key:"socks", cat:"長襪", g:"偏女", item:{ name:"條紋過膝襪", y:35, rows:[
    ".......OAAO..OAAO.......",
    WHITE, WHITE,
    LEG, LEG,
    WHITE,
  ],
  /* 兩頭身另一種畫法（主程式的 byHeads()，2026-12-16）：兩頭身在 y34–38 抽 3 列、走路踏步再抽 1 列，五列只剩一到兩列，
     上面那種排法站姿剩一列一條、走路時襪口被抽掉。改成 y34 就是襪口（不留皮膚，兩頭身腿太短放不下絕對領域），
     y35–38 四列一樣的襪子色（抽列挑「跟上下最像」的列，一樣的列最先被抽），條紋放在不抽的 y39（白）、y40（襪子色）。
     keep:[0]：襪口那列抽列時加價（twoHeadRows()），配色跟裙子下緣很像時也不會被當成「跟上面一樣」抽掉。
     抽完站姿是「襪口、色、白、色」，走路是「襪口、白、色」（抬腳那隻由走路規則上移，條紋位置會不同），襪口和條紋都留得住。
     參考 https://slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation （小尺寸、比例壓縮的俯視角色：
     動作主要靠頭的上下起伏表現），借鏡：兩頭身走路的下沉照樣抽腿，但能辨認的特徵（襪口、條紋）放在不會被抽的位置。 */
  heads: { 2: { y:34, keep:[0], rows:[
    ".......OAAO..OAAO.......",
    LEG, LEG, LEG, LEG,
    WHITE, LEG,
  ] } } } });

  /* 內建的蕾絲襪、條紋襪補矮頭身的畫法（2026-12-23，REDRAW 只多加 heads，三頭身的圖不變）：
     - 蕾絲襪：y38 的蕾絲邊在會抽的範圍內，兩頭半、兩頭身都整列不見，變成短襪。圖一樣，用 keep 指定這列不抽。
     - 條紋襪：兩頭身的條紋被抽成上半素色、下半一塊配色，走路時整隻變配色。做法同條紋過膝襪：y35–38 放一樣的襪子色給它抽，
       條紋放在不抽的 y39（配色）、y40（襪子色）。兩頭半站姿還是一列一條，不換圖。 */
  const LACE = [WHITE, LEG, LEG], BAND = ".......OAAO..OAAO.......", keepLace = { y:38, rows:LACE, keep:[0] };
  window.REDRAW = window.REDRAW || {};
  window.REDRAW["socks|蕾絲襪"] = { y:38, rows:LACE, heads:{ 2: keepLace, 2.5: keepLace } };
  window.REDRAW["socks|條紋襪"] = { y:35, rows:[LEG, BAND, LEG, BAND, LEG, BAND],
    heads:{ 2: { y:35, rows:[LEG, LEG, LEG, LEG, BAND, LEG] } } };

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
