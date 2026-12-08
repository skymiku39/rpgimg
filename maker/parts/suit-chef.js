/* 廚師服（全套）與廚師帽（配件，2026-12-09）。
   參考：
   - https://pixie.haus/pixelart/815946/jovial-chef-ready-to-serve-game-sprite（Q 版廚師 sprite）：
     小尺寸的廚師靠「白外套＋高白帽」兩大塊白色辨認，脖子一點紅色領巾就讓臉和白外套分開。
   - https://opengameart.org/content/pig-chef-48x48（48×48 的廚師角色）：
     雙排扣只要兩排小點、腰下一件深色圍裙，跟白外套的明度對比讓身體不會糊成一團白。
   - https://pixie.haus/pixelart/339614/anthropomorphic-tiger-chef-retro-game-portrait（虎廚師的像素頭像）：
     廚師帽（toque）上面是一團一團的蓬鬆褶、靠暗線分段，帽口一圈打褶的帽帶，沒有帽簷。
   廚師服：白色雙排扣外套（正面兩排扣子用描邊色、側面用配色 A）、脖子紅色小領巾（R）、腰下一件及膝的圍裙（主色 2），
   深色長褲（配色 A）。白外套沒有自己的暗面字元，手臂內側用一欄描邊跟軀幹分開，明暗交給自動明暗。
   正面的扣子在第 10、13 欄、用描邊 O：兩頭半撐寬時接縫（第 9、14 欄）是白色 W（DETAIL），複製出來那格會改抄旁邊的「普通」格，
   扣子若用 A 會被抄成一排四顆；O 不算普通格，就不會被抄。扣子隔兩列（y21、y24），抽列後才不會連成一條。
   背面手畫：白外套、圍裙帶在腰後打一個結、褲子。側面手畫（圍裙在身體前面）；斜向由規則轉。
   廚師帽：配件色（選白），三頭身受 y=-2 限制，蓬鬆的帽頂五列加帽帶；兩頭半以下 TALL 換成十一列，
   中間多一段有直褶的帽身。面向右的 r 版把亮面 1 與暗面 3 對調（同 fantasy.js）。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {}, TALL = window.TALL = window.TALL || {};
  const R = (row, n) => Array(n).fill(row);

  /* ================= 廚師服 ================= */
  const FRONT = [
    ".......OWWRRRRWWO.......",   // y19 立領、紅領巾
    "......OWWWWRRWWWWO......",   // y20 領巾的結
    ".....OWWWWOWWOWWWWO.....",   // y21 雙排扣
    ".....OWOWWWWWWWWOWO.....",   // y22 手臂內側的描邊
    ".....OWOWWWWWWWWOWO.....",
    ".....OWOWWOWWOWWOWO.....",   // y24 第二排扣子（隔兩列，兩頭半抽列後才不會連成一條）
    ".....OWOWWWWWWWWOWO.....",
    ".....OWO22222222OWO.....",   // y26 圍裙的腰帶
    ".......OW222222WO.......",   // y27 圍裙，兩側露出外套下襬
    ".......WW222222WW.......",
    ".......OW222222WO.......",
    ".......OO222222OO.......",   // y30 外套下襬
    ".......O22222222O.......",
    ".......O22222222O.......",
    ".......O22222222O.......",
    ".......O22222222O.......",
    ".......O33333333O.......",   // y35 圍裙下襬的暗面
    ".......OOOOOOOOOO.......",   // y36 圍裙下緣（膝蓋）
  ].concat(R(".......OAAO..OAAO.......", 4));
  const BACK = [
    ".......OWWWWWWWWO.......",
    "......OWWWWWWWWWWO......",
    ".....OWWWWWWWWWWWWO.....",
    ".....OWOWWWWWWWWOWO.....",
    ".....OWOWWWWWWWWOWO.....",
    ".....OWOWWWWWWWWOWO.....",
    ".....OWOWWWWWWWWOWO.....",
    ".....OWO22213222OWO.....",   // y26 圍裙帶、腰後的結（亮暗一對）。結不往下垂：兩頭半撐寬時白色接縫會抄旁邊的帶子，變成一排直條
    ".......OWWWWWWWWO.......",
    ".......WWWWWWWWWW.......",
    ".......OWWWWWWWWO.......",
    ".......OOOOOOOOOO.......",   // y30 外套下襬
    ".......OAAAAAAAAO.......",
    ".......OAAAAAAAAO.......",
    ".......OAAAOOAAAO.......",   // y33 胯下
  ].concat(R(".......OAAO..OAAO.......", 7));
  window.EXTRA.push({ key:"suit", cat:"日常", item:{ name:"廚師服", y:19, rows: FRONT } });
  V["suit|廚師服"] = { ...(V["suit|廚師服"] || {}), back: { y:19, rows: BACK } };

  /* 側面（面向左，照新座標畫、fit:true）：前緣第 8 欄、前胸第 9 欄一排扣子、手臂第 10–14 欄、背第 15–16 欄；
     圍裙從腰帶垂下、在身體前面往前張開到第 7–9 欄，後面看得到褲子 */
  const SIDE = [
    ".........ORRWWWWO.......",   // y19 立領、前面的領巾
    "........ORWWWWWWWO......",   // y20
  ].concat([
    "........OAOWWWOWWO......",
    "........OWOWWWOWWO......",
    "........OWOWWWOWWO......",
    "........OAOWWWOWWO......",
    "........OWOWWWOWWO......",
    "........O2OWWWO22O......",   // y26 圍裙帶
    "........O2WWWWWWO.......",   // y27 圍裙、外套下襬
    "........O2WWWWWWO.......",
    ".......O23WWWWWWO.......",
    ".......O23OOOOOOO.......",   // y30 外套下緣
    ".......O23OAAAAAO.......",
    ".......O23OAAAAO........",
    ".......O23OAAAO.........",
    ".......O23OAAAO.........",
    ".......O33OAAAO.........",
    ".......OOOOAAAO.........",   // y36 圍裙下緣
  ], R("..........OAAAO.........", 4));
  V["suit|廚師服"] = { ...(V["suit|廚師服"] || {}), side: { y:19, fit:true, rows: SIDE } };

  /* ================= 廚師帽 ================= */
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const sh = (rows, d) => rows.map(r => ".".repeat(d) + r.slice(0, 24 - d));
  const PUFF = [                                    // 蓬鬆的帽頂：三團，中間那團最高，團與團之間是暗線
    "..........OOOO..........",
    "......OOOO1122OOOO......",
    ".....O112O1222O223O.....",
    "....O11223122232233O....",
    "....O12222222222233O....",
  ];
  const UNDER = ".....O333333333333O.....";      // 帽頂下緣往內收的影子
  const BAND = ["......O1231231233O......", "......OOOOOOOOOOOO......"];   // 帽口一圈打褶的帽帶
  const HAT = PUFF.concat([UNDER], BAND);
  const views = {
    side: { y:-2, rows: HAT },
    back: { y:-2, rows: HAT },
    diag: { y:-2, rows: sh(HAT, 1) },
    bdiag: { y:-2, rows: HAT },
  };
  window.EXTRA.push({ key:"acc", cat:"頭上", item:{ name:"廚師帽", y:-2, rows: HAT } });
  V["acc|廚師帽"] = { ...(V["acc|廚師帽"] || {}), ...views,
    rside: relit(views.side), rdiag: relit(views.diag), rbdiag: relit(views.bdiag) };

  /* 兩頭半、兩頭身：帽頂與帽帶之間多一段直褶的帽身，前六列換成十一列（y-7 起） */
  const TALL_ROWS = PUFF.concat([UNDER], R("......O1231231233O......", 5));
  TALL["廚師帽"] = {
    front: { cut: 6, rows: TALL_ROWS }, side: { cut: 6, rows: TALL_ROWS }, diag: { cut: 6, rows: sh(TALL_ROWS, 1) },
    back: { cut: 6, rows: TALL_ROWS }, bdiag: { cut: 6, rows: TALL_ROWS },
  };

  /* 貼合髮型：頭頂比較低的髮型（平頭、刺刺短髮）整頂往下移，同神官帽（crownTop 的算法抄 fantasy.js） */
  const crownTop = hair => {
    const x0 = hair.x || 0, sides = hair.mirror === "both" ? [0, 1] : hair.mirror === "right" ? [1] : [0];
    for (let r = 0; r < hair.rows.length; r++) {
      const o = Array(24).fill(".");
      for (let c = 0; c < hair.rows[r].length; c++) if (hair.rows[r][c] !== ".")
        for (const f of sides) { const gx = f ? 23 - (x0 + c) : x0 + c; if (gx >= 0 && gx < 24) o[gx] = hair.rows[r][c]; }
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = o[c] !== "." ? run + 1 : 0; if (run >= 4) return hair.y + r; }
    }
    return 0;
  };
  FIT["廚師帽"] = (acc, hair) => { const k = crownTop(hair); return k > 0 ? { ...acc, y: acc.y + k } : acc; };
})();
