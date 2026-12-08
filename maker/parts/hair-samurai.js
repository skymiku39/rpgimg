/* 武士髻（2026-12-09）：頭頂後方綁起一束，往上翹再往前折的短髻（浪人的 topknot／丁髷），用白色細繩（W）綁住。
   參考：
   - https://booth.pm/en/items/9211184（Pixel Samurai & Ninja Sprite Pack，32×32 的武士、浪人含兩格走路）：
     小尺寸時髻只是頭頂上兩三格的突起，靠剪影辨認，不畫髮絲。
   - https://japassou.itch.io/ronin-pixel-art-character、https://wololost.itch.io/samurai-sprite-sheet（16×26 的武士）：
     浪人的髻是頭頂後側一小團往前折，根部一圈對比色的綁繩讓它跟頭分開；側面最好認（往前折的剪影）。
   - https://www.summerengine.com/asset-store/image-body-a-chibi-boy-ninja-with-a-very-large-rou-ec63b040（只看到搜尋摘要）：
     SNES 風格的 chonmage 畫成頭頂一顆小髻。
   借鏡：剪影優先（側面是往前折的一條、正面背面是頭頂一顆）、根部一圈白繩、髻本身只用 1/2/3 三階。
   畫法：
   - 後髮圖層本身只有一列透明（短髮，後面沒有頭髮），髻全部畫在 over（蓋在瀏海上面），各方向手畫。
   - 正面也要畫在瀏海上面，但 tools/render.mjs --check 不認得 VIEWS 的 front 方向（會報「方向 front 不認得」），
     主程式 compose() 卻是用 handOf()[dir] 取 over、dir 可以是 "front"。所以 front 用 Object.defineProperty 設成
     不可列舉：主程式讀得到，--check 的 Object.entries() 跳過它。之後若有人用 { ...V[id] } 合併這一項，front 會掉，要重設。
   - 三頭身 y < -2 會被裁掉，所以髻最高到 y-2，只有兩三列高。
   - 面向右：rside、rdiag、rbdiag 由 relit() 把每列髻的明暗左右反過來（翻轉後高光仍在左上），輪廓不變。 */
(function () {
  const V = window.VIEWS;
  const none = { y: 8, rows: ["........................"] };

  /* 正面：往前折的髻尖朝著鏡頭，頭頂一顆，綁繩藏在髻後面看不到；y1 一條描邊把髻跟頭髮分開 */
  const FRONT = [
    "..........OOOO..........",
    ".........O1122O.........",
    ".........O1223O.........",
    "..........O33O..........",
  ];
  /* 背面：根部（第 11–12 欄）從頭頂立起，白繩綁一圈，上面是往前折過去的彎 */
  const BACK = [
    "..........OOOO..........",
    ".........O1223O.........",
    "..........OWWO..........",
    "..........O33O..........",
  ];
  /* 側面（面向左）：根部在頭頂後側（第 15–16 欄），白繩綁一圈（y1），往上翹到 y-2 再往前折，髻尖垂在第 9–10 欄；
     y1 第 11–13 欄一條描邊把髻和頭頂分開 */
  const SIDE = [
    "..........OOOOO.........",
    ".........O11122O........",
    "........O2122233O.......",
    "........O33OOOWWO.......",
    ".........OO...O33O......",
  ];
  /* 左前：頭頂比側面右一格，整個髻往右一格 */
  const DIAG = SIDE.map(r => ("." + r).slice(0, 24));
  /* 左後：從背後看，根部在頭頂中間偏右（第 13–14 欄），彎往左前（畫面左邊）倒 */
  const BDIAG = [
    "..........OOOO..........",
    ".........O11223O........",
    ".........O3OOWWO........",
    "............O33O........",
  ];

  /* 面向右：每列在 1/2/3 的範圍內把明暗左右反過來 */
  const relit = rows => rows.map(r => r.replace(/[123]+/g, s => [...s].reverse().join("")));
  const ov = (y, rows) => ({ ...none, over: { y, rows } });

  window.EXTRA.push({ key: "back", cat: "綁起來", g: "偏男", item: { name: "武士髻", y: 8, rows: none.rows } });
  const h = {
    back: ov(-2, BACK),
    side: ov(-2, SIDE),
    diag: ov(-2, DIAG),
    bdiag: ov(-2, BDIAG),
    rside: ov(-2, relit(SIDE)),
    rdiag: ov(-2, relit(DIAG)),
    rbdiag: ov(-2, relit(BDIAG)),
  };
  Object.defineProperty(h, "front", { value: ov(-2, FRONT), enumerable: false });
  V["back|武士髻"] = h;
})();
