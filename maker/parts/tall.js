/* 加高的帽子（2026-12-08）：只在兩頭半、兩頭身用（主程式 tallAcc()）。
   這兩種比例是三頭身抽列做出來的，頭往下移了 5 或 9 列，畫布上面空出來，帽子可以比三頭身的 y-2 上限更高。
   TALL["名稱"] = { 方向: { cut, rows } }：把該方向前 cut 列換成 rows，多出來的列往上長。面向右的方向主程式不左右反（整張圖最後會翻），只對調亮面 1 與暗面 3。 */
(() => {
  const TALL = window.TALL = window.TALL || {};
  /* 魔女帽：帽身從 y-7 到 y2，十列高的斜錐，帽尖朝畫面右邊歪（角色的左邊），背面相反。亮面一律在左。
     每列給左右描邊的欄，中間自動塗：最左一格亮面、最右兩格暗面 */
  const cone = (edges, top) => [top].concat(edges.map(([l, r]) => {
    const n = r - l - 1, mid = n <= 1 ? "3".repeat(n) : n === 2 ? "23" : n === 3 ? "233" : "1" + "2".repeat(n - 3) + "33";
    return ".".repeat(l) + "O" + mid + "O" + ".".repeat(23 - r);
  }));
  const E = [[15, 17], [14, 17], [13, 17], [12, 17], [11, 17], [10, 17], [9, 17], [8, 18], [7, 18]];
  const front = cone(E, "................OO......");
  const back = cone(E.map(([l, r]) => [23 - r, 23 - l]), "......OO................");
  const sh = (rows, d) => rows.map(r => ".".repeat(d) + r.slice(0, 24 - d));
  TALL["魔女帽"] = {
    front: { cut: 5, rows: front }, side: { cut: 5, rows: front }, diag: { cut: 5, rows: sh(front, 1) },
    back: { cut: 5, rows: back }, bdiag: { cut: 5, rows: back },
  };
})();
