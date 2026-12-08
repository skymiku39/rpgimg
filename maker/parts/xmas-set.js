/* 聖誕帽（頭上配件）與聖誕裝（全套）（2026-12-09）。格式同 fantasy.js、suit-kungfu.js（EXTRA、VIEWS、TALL、ACC_FIT）。
   參考：
   - https://opengameart.org/content/lpc-santa（LPC 的聖誕老人換裝：毛茸茸的紅外套、靴子、聖誕帽、大鬍子，衣服是分開的圖層）
   - https://gandalfhardcore.itch.io/2d-pixel-art-male-and-female-character/devlog/839765/added-santa-hats-（紙娃娃角色另加聖誕帽，男女共用一頂、蓋在任何髮型上）
   - https://community.aseprite.org/t/wip-santa-hat-based-off-vector-art/19052（照平面向量圖畫聖誕帽，幾乎沒有看得出形狀的明暗面，要另外加光影）
   （以上只看到搜尋結果的摘要，沒有逐格看原圖。）
   借鏡：聖誕帽靠「紅色軟帽身＋白色毛邊帽口＋垂到一側的帽尖和白毛球」三個色塊辨認，帽身要有亮暗面才看得出是軟的布，
   折下來的帽尖用暗面跟帽身分開；聖誕裝靠「紅底＋白毛邊（衣襟、袖口、下襬）＋黑腰帶金扣」辨認，細節不用多。
   帽子做成頭上配件、蓋在髮型上（不擦頭髮）。
   顏色：帽子用配件色、衣服用全套色（選紅）；白毛用 W；腰帶用描邊 O（紅衣服的描邊是很深的紅，縮小後看起來是黑的），金扣用 G。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {}, TALL = window.TALL = window.TALL || {};
  const R = (row, n) => Array(n).fill(row);
  const at = (x, s) => ".".repeat(x) + s + ".".repeat(24 - x - s.length);
  const relit = rows => rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1"));
  const rev = rows => rows.map(r => r.split("").reverse().join(""));

  /* ================= 聖誕帽 =================
     用 hat() 依參數畫，各方向、各頭身的形狀才一致：
     - cone：帽身每列的左右描邊欄（第一列整列描邊）；左兩格亮面 1、右兩格暗面 3。
     - tube：折下來的帽尖每列的左右描邊欄，蓋在帽身上面，裡面是暗面（布折到背光那面）。
     - pom：白毛球 5×5（外圈描邊、裡面 3×3 的 W）的左上角 [欄, 列]，最後畫，蓋住帽尖尾端。
     - brim：白毛邊帽口的左右描邊欄，兩列 W、下面一列描邊；畫在帽身下面那段（y3–5），蓋住頭頂的頭髮。
     帽尖垂向角色的左邊：正面、左前在畫面右邊，背面、左後在畫面左邊。側面帽尖往近側折下來、沿帽身正中垂過帽口，毛球吊在帽口下面（左右大致對稱，
     面向右時主程式把 TALL 左右反過來也不會歪掉）。面向右的 rdiag、rbdiag：帽尖在遠側，所以換到另一邊、亮暗面對調。 */
  const Y0 = -2;
  const hat = ({ top, cone, tube = [], pom, brim, by = 3 }) => {
    const y0 = Math.min(top, pom ? pom[1] : top), y1 = by + 2 + (pom && pom[1] + 4 > by + 2 ? pom[1] + 4 - by - 2 : 0);
    const g = Array.from({ length: y1 - y0 + 1 }, () => Array(24).fill("."));
    const put = (x, y, ch) => { if (x >= 0 && x < 24 && y >= y0 && y <= y1) g[y - y0][x] = ch; };
    cone.forEach(([l, r], i) => {
      const y = top + i;
      for (let x = l; x <= r; x++) {
        const k = x - l, n = r - l;
        put(x, y, i === 0 || k === 0 || k === n ? "O" : k <= 2 && n >= 7 ? "1" : k === 1 ? "1" : n - k <= 2 && n >= 7 ? "3" : n - k === 1 ? "3" : "2");
      }
    });
    for (let x = brim[0]; x <= brim[1]; x++) {
      const e = x === brim[0] || x === brim[1];
      put(x, by, e ? "O" : "W"); put(x, by + 1, e ? "O" : "W"); put(x, by + 2, e ? "." : "O");
    }
    tube.forEach(([y, l, r]) => { for (let x = l; x <= r; x++) put(x, y, x === l || x === r ? "O" : x === l + 1 ? "2" : "3"); });
    if (pom) [".OOO.", "OWWWO", "OWWWO", "OWWWO", ".OOO."].forEach((s, j) =>
      [...s].forEach((ch, i) => { if (ch !== ".") put(pom[0] + i, pom[1] + j, ch); }));
    return { y: y0, rows: g.map(r => r.join("")) };
  };
  const mirrorSpec = s => ({ ...s, cone: s.cone.map(([l, r]) => [23 - r, 23 - l]), tube: (s.tube || []).map(([y, l, r]) => [y, 23 - r, 23 - l]),
    pom: s.pom && [23 - s.pom[0] - 4, s.pom[1]], brim: [23 - s.brim[1], 23 - s.brim[0]] });

  /* 三頭身：帽身只能從 y-2 起，五列高，帽尖從頭頂右上折下來，毛球在 y0–4 */
  const FRONT = { top: Y0, cone: [[8, 16], [6, 18], [5, 18], [4, 19], [3, 20]],
    tube: [[-1, 16, 19], [0, 17, 20]], pom: [18, 0], brim: [2, 21] };
  /* 兩頭半、兩頭身：帽身從 y-7 起的高錐，上半往右折、沿右側垂下來，毛球在帽口右端上面（y-2–2） */
  const TALL_FRONT = { top: -7, cone: [[11, 15], [10, 16], [9, 16], [9, 17], [8, 17], [7, 18], [6, 18], [5, 19], [4, 20], [3, 20]],
    tube: [[-6, 15, 18], [-5, 16, 19], [-4, 17, 20], [-3, 17, 20]], pom: [17, -2], brim: [2, 21] };
  /* 側面：帽尖往近側（看得到的那側）折下來，沿帽身正中垂過帽口，毛球吊在帽口下面（y4–8）。左右大致對稱，
     面向右時主程式把 TALL 左右反過來，帽尖也不會變成往前或往後倒 */
  const SIDE = { top: Y0, cone: [[8, 15], [6, 17], [5, 18], [4, 19], [3, 20]], tube: [[-1, 10, 14], [0, 10, 14], [1, 11, 14], [2, 11, 14], [3, 11, 13]], pom: [10, 4], brim: [2, 21] };
  const TALL_SIDE = { top: -7, cone: [[10, 13], [9, 14], [9, 15], [8, 15], [7, 16], [7, 17], [6, 18], [5, 18], [4, 19], [3, 20]],
    tube: [-5, -4, -3, -2, -1, 0, 1, 2, 3].map(y => [y, y < -2 ? 10 : 11, y < 3 ? 14 : 13]), pom: [10, 4], brim: [2, 21] };

  const build = (front, side) => {
    const diag = { ...front, brim: [2, 22] }, back = mirrorSpec(front);
    return {
      front: hat(front), side: hat(side), back: hat(back), diag: hat(diag), bdiag: hat(back),
      rdiag: hat(mirrorSpec(diag)), rbdiag: hat(front),
    };
  };
  const B = build(FRONT, SIDE), T = build(TALL_FRONT, TALL_SIDE);
  const r = (v, f) => ({ y: v.y, rows: f(v.rows) });
  EXTRA.push({ key:"acc", cat:"頭上", item:{ name:"聖誕帽", ...B.front } });
  V["acc|聖誕帽"] = { ...(V["acc|聖誕帽"] || {}),
    side: B.side, back: B.back, diag: B.diag, bdiag: B.bdiag,
    rside: r(B.side, rows => relit(rows)), rdiag: r(B.rdiag, relit), rbdiag: r(B.rbdiag, relit),
  };
  /* 加高版整頂換掉（cut＝三頭身那頂的列數）；面向右時主程式把 rows 左右反過來，帽尖自動到遠側、亮面翻轉後回到左邊 */
  const tall = (b, t) => ({ cut: b.rows.length, rows: t.rows });
  TALL["聖誕帽"] = { front: tall(B.front, T.front), side: tall(B.side, T.side), back: tall(B.back, T.back), diag: tall(B.diag, T.diag), bdiag: tall(B.bdiag, T.bdiag) };
  /* 低頭頂的髮型（平頭、刺刺短髮）整頂往下移，同貝雷帽 */
  if (FIT["貝雷帽"]) FIT["聖誕帽"] = FIT["貝雷帽"];

  /* ================= 聖誕裝 =================
     紅外套（白毛立領、正中一條白毛衣襟、寬袖白毛袖口）、黑寬腰帶金扣、腰帶下短短一段外套下襬收在白毛邊（y29–30），
     下面接紅長褲。袖子比照功夫裝的寬袖（第 4–7、16–19 欄），腰帶以下不碰第 6、17 欄，手掌才看得到。 */
  const LEGS = R(at(7, "O12O..O23O"), 7);
  const SUIT = [
    at(7, "OWWWWWWWWO"),            // y19 白毛立領
    at(6, "O1222WW2223O"),          // y20 正中白毛衣襟（第 11–12 欄）
    at(5, "O12222WW22233O"),
    at(5, "O13222WW22232O"),        // 袖子接縫
    at(4, "O123222WW222323O"),
    at(4, "OWWO222WW222OWWO"),      // y24 白毛袖口
    at(4, "OWWOOOGGGGOOOWWO"),      // y25 黑腰帶、金扣
    at(4, "OOOOOOGOOGOOOOOO"),      // y26
    at(7, "O122WW223O"),            // y27 外套下襬
    at(7, "O122WW223O"),
    at(7, "OWWWWWWWWO"),            // y29 下襬白毛邊
    at(7, "OWWWWWWWWO"),
    at(7, "O12222223O"),            // y31 長褲
    at(7, "O12222223O"),
    at(7, "O122OO223O"),            // y33 胯下
  ].concat(LEGS);
  EXTRA.push({ key:"suit", cat:"日常", item:{ name:"聖誕裝", y:19, rows: SUIT } });
  /* 背面：背面規則會把 W 換成底色（白毛邊不見），所以手畫：白毛立領、袖口、下襬照舊，腰帶繞到背後沒有金扣，沒有衣襟；
     左後由這張套規則轉 */
  V["suit|聖誕裝"] = { ...(V["suit|聖誕裝"] || {}), back: { y:19, rows: [
    at(7, "OWWWWWWWWO"),
    at(6, "O1222222223O"),
    at(5, "O122222222233O"),
    at(5, "O132222222232O"),
    at(4, "O12322222222323O"),
    at(4, "OWWO22222222OWWO"),
    at(4, "OWWOOOOOOOOOOWWO"),
    at(4, "OOOOOOOOOOOOOOOO"),
    at(7, "O12222223O"),
    at(7, "O12222223O"),
  ].concat(SUIT.slice(10)) } };
  /* 側面（面向左，fit:true 照新座標：第 8 欄前緣、9–10 前胸、11–14 手臂、15–16 背、17 背的描邊；臀部第 9–16 欄、腿第 10–14 欄）。
     規則轉出來的衣襟、下襬白毛會變成零碎的白塊，所以手畫：前緣一欄白毛衣襟、寬袖白毛袖口、腰帶的金扣在前緣、下襬白毛邊兩列。
     手掌由主程式（SIDE_HAND）畫在 y27–29 */
  const SUIT_SIDE = [
    ".........OWWWWWWO.......",                       // y19 白毛立領
    "........OW2122223O......",                     // y20 前緣一欄白毛衣襟
    ...R("........OW2312O23O......", 4),            // y21–24 袖子（第 11–14 欄）
    "........OGOWWWWOOO......",                     // y25 腰帶，金扣在前緣；白毛袖口疊在腰帶前面
    "........OGOOOOOOOO......",
    ...R(".........OW22223O.......", 3),              // y27–29 外套下襬（手掌畫在上面，所以側面的白毛邊比正面低一列，不被手掌切斷）
    ...R(".........OWWWWWWO.......", 2),              // y30–31 下襬白毛邊
    ...R(".........O122223O.......", 2),
    ...R("..........O123O.........", 7),
  ];
  V["suit|聖誕裝"].side = { y:19, fit:true, rows: SUIT_SIDE };
  V["suit|聖誕裝"].rside = { y:19, fit:true, rows: relit(SUIT_SIDE) };
})();
