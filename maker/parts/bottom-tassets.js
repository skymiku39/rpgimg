/* 鎧甲裙（2026-12-09）：騎士的腿甲片（tassets），配「鎧甲」上衣成套。
   參考：
   - https://opengameart.org/content/lpc-roman-armor
     LPC 的羅馬鎧甲把裙甲做成獨立的下身一層，跟胸甲分開換；裙甲是一條條垂直的片，片與片之間用深色線分開。
   - https://www.slynyrd.com/blog/2025/7/28/pixelblog-57-knights-monsters-amp-castles
     金屬靠成塊的亮暗（cluster）表現，不要零碎的小點、不要太多階的漸層。
   - https://pixeljoint.com/Forum/forum_posts.asp?TID=27307
     騎士鎧甲的評語：對比太低會看起來很平；光要有明確的方向（這裡固定左上）。
   畫法：
   - y27–28 腰帶用 R（領結・腰帶色），正中 2×2 金釦 G。
   - y29–32 三片甲片：中間一片在前（第 9–14 欄），兩側各一片往外張開；每片上緣一列亮面 1、下緣一列暗面 3，
     片與片之間是描邊直線。y33 是甲片下緣的描邊。
   - y34 露出內搭的布裙，用配色 A（跟金屬的下身色分開），y35 是布裙的下緣。
   - y28 以上不超出第 7–16 欄，手掌（第 6、17 欄 y26–28）不會被蓋住。
   顏色：下身選灰、銀最像金屬；配色選紅、藍當內搭布裙。 */
(function () {
  window.EXTRA.push({ key: "bottom", cat: "裙子", item: { name: "鎧甲裙", y: 27, rows: [
    ".......ORRRGGRRRO.......",
    ".......OrrrGGrrrO.......",
    "......O11O1111O11O......",
    "......O12O1222O22O......",
    "......O22O1222O22O......",
    "......O33O2223O33O......",
    "......OOOO3333OOOO......",
    "......OAAAOOOOAAAO......",
    "......OOOOOOOOOOOO......",
  ] } });
})();
