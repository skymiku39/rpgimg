/* 螺旋雙馬尾（2026-12-09）：大小姐的鑽頭捲（縱ロール、drill hair）。兩側各一條螺旋捲，一圈一圈往下變細。
   參考：
   - https://opengameart.org/content/lpc-hair （LPC 的捲髮、扭轉髮型：小尺寸不畫髮絲，整束當成幾個「團塊」，每團一個亮點一條暗線）
   - https://kawaiihannah.pages.dev/pixelart/tutorials/shading-lighting （頭髮分成一團一團上色；背光側與團塊相接處放最暗的核心陰影）
   - https://medium.com/pixel-grimoire/how-to-start-making-pixel-art-7-e504bfa4ddf2 （亮暗交界用俐落的硬邊，不要漸層色帶；線條少用，每格都算數）
   借鏡：每一圈當成一個團塊，三列一圈：靠左上亮（1）、中間一條從右上斜到左下的暗線（3）當螺旋的分界、下緣暗；
   圈與圈之間外框往內縮一格，輪廓一節一節像鑽頭；越往下圈越窄，最後收成尖。
   - 正面：照雙馬尾的位置（x:-3、y8 起，mirror:"both"），髮圈 4 綁在頭側，鑽頭垂到 y27。
   - 側面：近側那條畫在 over，遠側那條往後兩格、暗一階畫在後髮圖層（同 facing.js 的成對後髮）。
   - 左前：遠側那條暗一階在畫面左邊（後髮圖層），近側那條綁在耳朵後上方（over）。
   - 左後：兩條都在背上（後髮圖層），右邊那條（遠側）暗一階。
   - 面向右：rside、rdiag 把捲的明暗左右對調，整張翻轉後亮面仍在左上。 */
(function () {
  const V = window.VIEWS;
  const none = { y: 8, rows: ["........................"] };
  const rev = r => r.split("").reverse().join("");
  const dark = r => r.replace(/3/g, "4").replace(/2/g, "3").replace(/1/g, "2");
  const pad = (l, r) => l + ".".repeat(24 - l.length - r.length) + r;
  const at = (x, r) => pad(".".repeat(x) + r, "");

  /* 正面左邊那條（第 -3～4 欄，第 5～7 欄是從頭側拉到髮圈的一小撮），y8 起 */
  const TIE = [
    "..OOO.OO",
    ".O44433O",
  ];
  const COILS = [
    ".O11233O",                                        // 第一圈（最粗）
    "O112332O",
    "O133223O",
    ".O11233O",                                        // 第二圈
    "O112332O",
    "O133223O",
    ".O1123O.",                                        // 第三圈
    "O11232O.",
    "O13323O.",
    ".O1123O.",                                        // 第四圈
    ".O1232O.",
    ".O3323O.",
    "..O123O.",                                        // 第五圈
    "..O132O.",
    "..O323O.",
    "..O13O..",                                        // 尖
    "..O3O...",
    "...O....",
  ];
  const FRONT = TIE.concat(COILS);
  /* 側面、左前的近側那條：一小撮改成往前（左邊）連到頭，捲的明暗不動，亮面在左上 */
  const NEAR = TIE.map(rev).concat(COILS);
  /* 面向右用：只把捲的明暗對調（整張翻轉後亮面回到左上），輪廓要跟 NEAR 一樣。
     不能再把捲左右反過來：整張本來就會翻轉，多反一次髮束尖端會往內縮，露出後面遠側那條的描邊（2026-12-23） */
  const NEAR_R = TIE.map(rev).concat(COILS.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")));

  window.EXTRA.push({ key: "back", cat: "綁起來", g: "偏女", item: { name: "螺旋雙馬尾", x: -3, y: 8, mirror: "both", rows: FRONT } });
  const side = rows => ({ y: 8, rows: rows.map(r => at(13, dark(r))), over: { y: 8, rows: rows.map(r => at(11, r)) } });
  const diag = rows => ({ y: 8, rows: FRONT.map(r => pad(dark(r), "")), over: { y: 8, rows: rows.map(r => at(16, r)) } });
  V["back|螺旋雙馬尾"] = {
    side: side(NEAR),
    diag: diag(NEAR),
    bdiag: { y: 8, rows: FRONT.map(r => pad(r, rev(dark(r)))) },
    rside: side(NEAR_R),
    rdiag: diag(NEAR_R),
  };
})();
