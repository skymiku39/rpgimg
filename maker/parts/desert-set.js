/* 沙漠旅人一套（2026-12-09）：沙漠長袍（全套）與沙漠頭巾（頭上配件）。格式同 suit-nun.js、fantasy.js（EXTRA、VIEWS）。
   參考：
   - https://opengameart.org/content/desert-rogue（CC-BY 的沙漠盜賊行走圖，8 格走路）：小尺寸的沙漠角色靠「布巾包頭＋大片單色布料」來讀，顏色只用一兩個土色階。
   - https://hajileee.itch.io/hajileees-fantasy-characters-pack-desert-set（沙漠遊牧戰士組）：長袍寬袖、腰間一條粗腰帶分出上下身，下襬一條花紋帶，其他地方不放細節。
   - https://opengameart.org/node/116020（LPC 的頭巾圖層）與 https://wikipedia.com/wiki/Kufiya（頭巾與頭箍 agal 的形制）：
     頭巾從額頭罩到肩膀、兩側垂下，額頭一圈深色的雙股頭箍壓住；布巾一角可以拉過來遮住下半臉。
   （頁面都只看到搜尋摘要與縮圖說明，沒有逐格對照。）
   借鏡：頭箍用描邊色畫成兩列深色環（O＋最暗 4），在任何配件色上都分得出來；頭巾兩側垂到肩上、尾端一排流蘇；
   長袍的細節只放在 V 領、腰帶（R）與下襬花紋帶（配色 A 與金 G 交錯），其他整片用底色＋直褶。 */
(() => {
  const V = window.VIEWS;
  const R = (row, n) => Array(n).fill(row);
  /* 把幾段畫在指定欄（[欄, 字串]…），補滿 24 欄 */
  const seg = (...parts) => {
    const o = Array(24).fill(".");
    for (const [x, s] of parts) for (let i = 0; i < s.length; i++) o[x + i] = s[i];
    return o.join("");
  };
  /* 第 x0 到 x1 欄：左端 l、右端 r，中間補 2 */
  const fill = (x0, x1, l, r) => [x0, l + "2".repeat(x1 - x0 + 1 - l.length - r.length) + r];
  const line = (x0, x1, ch) => [x0, ch.repeat(x1 - x0 + 1)];
  /* 面向右用：亮面 1 與暗面 3 對調（同 fantasy.js） */
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });

  /* ================= 沙漠長袍（全套） =================
     輪廓照法師長袍再放寬：V 領露一點脖子，前襟交疊（1 亮、3 暗一條斜線），袖子 y22 起往外張成寬袖、袖口暗一階；
     腰間兩列寬布帶（R，領結・腰帶色），右邊垂一條帶尾（r，尾端 R）；長到 y40（及踝，腳從下面露出來），
     下襬上方一條花紋帶（配色 A 底、金 G 交錯成鋸齒）。顏色用全套色卡（選米白、土黃、褐色最像）。 */
  const ROBE_LOW = [
    ...R(".....O222322223222O.....", 2),
    ".....O333333333333O.....",
    ".....OAGAAGAAGAAGAO.....",
    ".....OGAGGAGGAGGAGO.....",
    ".....O333333333333O.....",
    ".....OOOOOOOOOOOOOO.....",
  ];
  const ROBE = [
    ".......O221SS122O.......",
    "......O2222132222O......",
    ".....O222221322222O.....",
    ".....O232221322232O.....",
    "....O22322213222322O....",
    "...O2223222132223222O...",
    "...O333ORRRRRRRRO333O...",
    "...OOOOORRRRRRRROOOOO...",
    ".......O222222r2O.......",
    ".......2222222r22.......",
    "......O2222222r22O......",
    "......O2222222R22O......",
    ...R("......O2232222322O......", 3),
  ].concat(ROBE_LOW);
  EXTRA.push({ key:"suit", cat:"奇幻・傳統", item:{ name:"沙漠長袍", y:19, rows: ROBE } });
  /* 背面：規則會把腰帶（R）換成底色、拿掉花紋，所以手畫：圓領、背中一條直褶、腰帶繞到背後、沒有帶尾 */
  V["suit|沙漠長袍"] = { ...(V["suit|沙漠長袍"] || {}), back: { y:19, rows: [
    ".......O22222222O.......",
    "......O2222222222O......",
    ".....O222222322222O.....",
    ".....O232222322232O.....",
    "....O22322223222322O....",
    "...O2223222232223222O...",
    "...O333ORRRRRRRRO333O...",
    "...OOOOORRRRRRRROOOOO...",
    ".......O22222222O.......",
    ".......2222232222.......",
    "......O2222232222O......",
    "......O2222232222O......",
    ...R("......O2232232322O......", 3),
  ].concat(ROBE_LOW) } };

  /* ================= 沙漠頭巾（頭上配件） =================
     做法照 fantasy.js 的兜帽：圓頂蓋住頭頂與兩側，臉的開口沿頭的外框、開口兩側一欄是布的內側影子（4）。
     不同的是額頭 y6–7 一圈頭箍（描邊色 O＋最暗 4，兩列），頭箍下面布巾壓到 y8，所以只露出瀏海的尖端；
     布巾從兩側垂到肩上（y19–22），尾端一排流蘇；角色左邊（畫面右邊）的布角拉過來遮住下巴那一角（y16–18，不蓋到嘴）。
     背面整片垂到背上。顏色用配件色（選白、米色、紅最像）。罩住整個頭，加進 MASK_HAIR。 */
  /* 背面的布：第 x0–x1 欄，左端 l，cols 那幾欄畫直褶（3） */
  const fold = (x0, x1, l, cols) => {
    const [x, s] = fill(x0, x1, l, "33O");
    return [x, [...s].map((c, i) => cols.includes(x + i) && c === "2" ? "3" : c).join("")];
  };
  const AGAL = (x0, x1) => [seg(line(x0, x1, "O")), seg([x0, "O" + "4".repeat(x1 - x0 - 1) + "O"])];
  const FRONT = [
    seg(line(8, 15, "O")),
    seg([6, "OO11222222OO"]),
    seg(fill(5, 18, "O11", "3O")),
    seg(fill(4, 19, "O11", "33O")),
    seg(fill(3, 20, "O1", "33O")),
    seg(fill(3, 20, "O1", "33O")),
    seg(fill(2, 21, "O1", "33O")),
    ...AGAL(2, 21),
    seg([2, "O12"], line(5, 18, "O"), [19, "23O"]),
    ...R(seg([2, "O124"], [18, "423O"]), 7),
    seg([2, "O124"], fill(13, 21, "O1", "23O")),
    seg([2, "O1244"], fill(12, 21, "O1", "23O")),
    seg([3, "O124"], fill(12, 20, "O1", "3O")),
    seg(fill(2, 7, "O1", "2O"), fill(16, 21, "O", "23O")),
    seg(fill(2, 7, "O1", "2O"), fill(16, 21, "O", "23O")),
    seg(fill(2, 7, "O1", "2O"), fill(16, 21, "O", "23O")),
    seg([2, "O3333O"], [16, "O3333O"]),
    seg([3, "O.O.O"], [16, "O.O.O"]),
  ];
  const BACK = [
    seg(line(8, 15, "O")),
    seg([6, "OO11222222OO"]),
    seg(fill(5, 18, "O11", "3O")),
    seg(fill(4, 19, "O11", "33O")),
    seg(fill(3, 20, "O1", "33O")),
    seg(fill(3, 20, "O1", "33O")),
    seg(fill(2, 21, "O1", "33O")),
    ...AGAL(2, 21),
    ...R(seg(fold(2, 21, "O1", [8, 15])), 5),
    ...R(seg(fold(3, 20, "O1", [8, 15])), 2),
    ...R(seg(fold(4, 19, "O1", [8, 15])), 4),
    ...R(seg(fold(3, 20, "O1", [8, 15])), 3),
    seg([3, "O" + "3".repeat(16) + "O"]),
    seg([4, "O.O.O.O.O.O.O.O.O"]),
  ];
  EXTRA.push({ key:"acc", cat:"頭上", item:{ name:"沙漠頭巾", y:-1, rows: FRONT } });
  V["acc|沙漠頭巾"] = { ...(V["acc|沙漠頭巾"] || {}), ...withR({
    /* 側面（面向左）：頭箍從前緣繞到後腦，布巾前緣 y8 壓在額頭、往後收到耳朵前面（第 10 欄），
       近側的布角從下巴前面繞過去（y16–18），後面整片垂到背上 */
    side: { y:-1, rows: [
      seg(line(10, 15, "O")),
      seg([8, "OO1222223OOO"]),
      seg([6, "OO12222222233OO"]),
      seg(fill(5, 20, "O11", "33O")),
      seg(fill(4, 21, "O1", "33O")),
      seg(fill(3, 21, "O1", "33O")),
      seg(fill(3, 21, "O1", "33O")),
      ...AGAL(3, 21),
      seg(line(3, 7, "O"), fill(8, 21, "O1", "33O")),
      seg(fill(8, 21, "O1", "33O")),
      ...R(seg(fill(9, 21, "O1", "33O")), 2),
      ...R(seg(fill(10, 21, "O1", "33O")), 4),
      seg(fill(7, 21, "O1", "33O")),
      seg(fill(6, 20, "O1", "33O")),
      seg(fill(7, 19, "O1", "33O")),
      ...R(seg(fill(9, 20, "O1", "33O")), 2),
      seg(fill(10, 20, "O1", "33O")),
      seg([10, "O333333333O"]),
      seg([11, "O.O.O.O.O"]),
    ] },
    back: { y:-1, rows: BACK },
    /* 左前：開口偏左（第 6–13 欄），近側（畫面右邊）的布蓋住耳朵，布角從右下拉到下巴（y16–18） */
    diag: { y:-1, rows: [
      seg(line(9, 16, "O")),
      seg([7, "OO11222222OO"]),
      seg(fill(6, 20, "OO11", "3OO")),
      seg(fill(5, 21, "O11", "33O")),
      seg(fill(4, 21, "O1", "33O")),
      seg(fill(3, 22, "O1", "33O")),
      seg(fill(2, 22, "O1", "33O")),
      ...AGAL(2, 22),
      seg([2, "O12"], line(5, 13, "O"), fill(14, 22, "4", "33O")),
      ...R(seg([2, "O124"], fill(14, 22, "41", "33O")), 7),
      seg([2, "O124"], fill(11, 22, "O1", "33O")),
      seg([3, "O14"], fill(10, 22, "O1", "33O")),
      seg([3, "O12O"], fill(11, 21, "O1", "3O")),
      seg(fill(2, 7, "O1", "2O"), fill(14, 21, "O", "23O")),
      seg(fill(2, 7, "O1", "2O"), fill(14, 21, "O", "23O")),
      seg(fill(2, 7, "O1", "2O"), fill(14, 21, "O", "23O")),
      seg([2, "O3333O"], [14, "O333333O"]),
      seg([3, "O.O.O"], [15, "O.O.O.O"]),
    ] },
    /* 左後：整片後腦，左緣一欄布的內側影子（臉那側），背中一條直褶 */
    bdiag: { y:-1, rows: [
      seg(line(7, 14, "O")),
      seg([5, "OO11222232OO"]),
      seg([4, "OO1122222322OO"]),
      seg(fill(3, 18, "O11", "33O")),
      seg(fill(2, 19, "O1", "33O")),
      seg(fill(2, 20, "O1", "33O")),
      seg(fill(1, 21, "O1", "33O")),
      ...AGAL(1, 21),
      ...R(seg(fold(1, 21, "O41", [11])), 6),
      seg(fold(2, 20, "O41", [11])),
      ...R(seg(fold(3, 19, "O41", [11])), 4),
      ...R(seg(fold(2, 20, "O1", [11])), 3),
      seg([2, "O" + "3".repeat(17) + "O"]),
      seg([3, "O.O.O.O.O.O.O.O.O"]),
    ] },
  }) };
})();
window.MASK_HAIR = Object.assign(window.MASK_HAIR || {}, { "沙漠頭巾": "all" });
