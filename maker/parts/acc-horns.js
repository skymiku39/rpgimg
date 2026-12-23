/* 頭上配件：龍角、獨角（2026-12-09）。格式同 fantasy.js（EXTRA、VIEWS、withR），加高版放 window.TALL，貼合髮型放 window.ACC_FIT。
   參考：
   - https://opengameart.org/content/lpc-lizard-headgear （LPC 蜥蜴人頭飾的兩種角）：角從頭側長出、根部壓在頭髮上，
     小尺寸靠「一節一節的暗紋」讀出是角而不是耳朵或髮束。
   - https://opengameart.org/content/lpc-expanded-hats-facial-helmets （Expanded LPC 的 Horns backwards／curled）：
     往後彎的角在正面只看到「往外上方伸出、尖端往上勾」的一段，側面才看得到整條往後掃的弧；前後兩層分開畫。
   - https://itch.io/game-assets/newest/tag-pixel-art/tag-unicorns （像素獨角獸）：獨角只有 1–2 格寬，
     靠亮、暗斜紋交錯讀出螺旋，根部比尖端寬一格。
   座標：頭的外框 y3–18、第 5–18 欄；一般髮型頭頂 y0（第 10–14 欄）、兩側到第 3、20 欄。三頭身 y<-2 會被裁掉。
   龍角跟惡魔角的差別：惡魔角是頭頂兩支 2 格寬的小尖角；龍角從頭側（耳朵上方）長出、根部 3–4 格粗，
   往外再往後上方彎，帶橫紋（3）一節一節，尖端收成 1 格。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {}, TALL = window.TALL = window.TALL || {};
  const add = (name, front, views) => {
    EXTRA.push({ key:"acc", cat:"頭上", item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...views };
  };
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const withR = v => ({ ...v, rside: relit(v.side), rdiag: relit(v.diag), rbdiag: relit(v.bdiag) });
  /* lay(列數, [x, y, 圖], …)：把幾塊小圖貼到 24 欄的空白列上（. 透明，後貼的蓋前面） */
  const lay = (h, ...items) => {
    const g = Array.from({ length: h }, () => Array(24).fill("."));
    for (const [x, y, art] of items) art.trim().split(/\s+/).forEach((line, r) => {
      for (let c = 0; c < line.length; c++) if (line[c] !== "." && g[y + r] && x + c >= 0 && x + c < 24) g[y + r][x + c] = line[c];
    });
    return g.map(r => r.join(""));
  };
  const flip = art => art.trim().split(/\s+/).map(l => [...l].reverse().join("")).join(" ");

  /* ================= 龍角 ================= */
  /* 正面左邊那隻（角色的右角）：根部壓在頭側 y4–6、第 3–7 欄，往外上方伸到第 0 欄，尖端 y-2；
     每隔一列一條暗紋（4），寬度從根部 5 格收到尖端 1 格 */
  const DRAGON_L = `
    .O......
    O1O.....
    O14O....
    O122O...
    O1444O..
    .O1222O.
    .O14444O
    ..O1222O
    ...OOOOO`;
  /* 側面（面向左）：根部在頭側偏後 y3–5，往後（右）上方掃出頭的輪廓、尖端往上翹 */
  const DRAGON_SIDE = `
    ..........OO
    ........OO1O
    ......OO124O
    ...OOO14422O
    ..O1224122O.
    .O144414OO..
    .O1222OO....
    ..OOOO......`;
  /* 不做 r 版（2026-12-23，U14）：兩支角是近側亮、遠側暗，翻轉後亮的那支本來就該在右邊。以前寫了 withR()，
     但成對的部件不走鏡像版、一直沒生效；現在成對的也認 r 版（mirrorPart()），套上去近側那支的亮線會整條不見 */
  add("龍角", { y:-2, x:0, mirror:"both", rows: DRAGON_L.trim().split(/\s+/) }, {
    side: { y:-2, rows: lay(9, [12, 1, DRAGON_SIDE]) },
    diag: { y:-2, rows: lay(9, [1, 2, `.O.... O1O... O14O.. .O122O ..O44O ...OO.`], [12, 1, DRAGON_SIDE]) },
    bdiag: { y:-2, rows: lay(9, [0, 0, DRAGON_L], [17, 2, flip(`.O.... O3O... O34O.. .O333O ..O44O ...OO.`)]) },
  });

  /* ================= 獨角 ================= */
  /* 正面：額頭正上方，第 10–13 欄，尖端 y-2、根部 y3–4 從瀏海裡長出來（三頭身只有七列可用）；斜紋 1、2、3 每列往右移一格，看起來是螺旋 */
  const UNI = lay(7, [9, 0, `..OO.. .O12O. .O31O. .O23O. .O12O. O1312O OOOOOO`]);
  /* 加高版的斜紋接著原圖第三列（31）往下循環：12 → 31 → 23 → 12 */
  const SPIRAL = `.OO. .O1O O23O O12O O31O O23O O12O`;
  const UNI_TALL = lay(7, [10, 0, SPIRAL]);
  add("獨角", { y:-2, rows: UNI }, withR({
    side: { y:-2, rows: lay(7, [4, 0, `OO..... O12O... .O31O.. .O23O.. ..O12O. ..O312O ...OOOO`]) },
    diag: { y:-2, rows: lay(7, [8, 0, `..OO.. .O12O. .O31O. .O23O. .O12O. O1312O OOOOOO`]) },   // 左前：比正面往左一格，在臉的中線
    back: { y:-2, rows: lay(2, [10, 0, `.OO. O32O`]) },
    bdiag: { y:-2, rows: lay(2, [10, 0, `.OO. O32O`]) },
  }));
  /* 兩頭半、兩頭身：角加長五格（y-7 起），換掉前兩列；左前跟三頭身一樣往左一格（第 9–12 欄）。
     側面的角是斜的、在額頭前緣，整支重畫（cut 7，每兩列往前一格）。
     面向右時主程式 tallAcc() 不左右翻、只對調明暗（同 withR），整張圖翻轉後就在角色身上正確的位置。 */
  const BACK_TIP = `.OO. O32O O23O O32O O23O O32O O23O`;
  TALL["獨角"] = {
    front: { cut: 2, rows: UNI_TALL },
    diag: { cut: 2, rows: lay(7, [9, 0, SPIRAL]) },
    side: { cut: 7, rows: lay(12, [2, 0, `
      OO.......
      O1O......
      O23O.....
      .O12O....
      .O31O....
      ..O23O...
      ..O12O...
      ...O31O..
      ...O23O..
      ....O12O.
      ....O312O
      .....OOOO`]) },
    back: { cut: 2, rows: lay(7, [10, 0, BACK_TIP]) },
    bdiag: { cut: 2, rows: lay(7, [10, 0, BACK_TIP]) },
  };

  /* ================= 貼合髮型 ================= */
  const grid = p => {
    const x0 = p.x || 0, sides = p.mirror === "both" ? [0, 1] : p.mirror === "right" ? [1] : [0];
    return { y0: p.y, g: p.rows.map(row => {
      const o = Array(24).fill(".");
      for (let c = 0; c < row.length; c++) if (row[c] !== ".") for (const f of sides) { const gx = f ? 23 - (x0 + c) : x0 + c; if (gx >= 0 && gx < 24) o[gx] = row[c]; }
      return o;
    }) };
  };
  const crownTop = hair => {
    const h = grid(hair);
    for (let r = 0; r < h.g.length; r++) {
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = h.g[r][c] !== "." ? run + 1 : 0; if (run >= 4) return h.y0 + r; }
    }
    return 0;
  };
  const sink = (acc, hair) => { const k = crownTop(hair); return k > 0 ? { ...acc, y: acc.y + k } : acc; };
  FIT["龍角"] = sink;
  /* 獨角的背面、左後、右後（2026-12-12，混搭檢查 P7）：三頭身只畫從頭頂後面露出的兩列角尖（y-2、-1）。主角刺頭、爆炸頭這種頂到 y-2 的髮型，
     角尖整個落在頭髮裡，畫出來是一小塊貼在髮尖上、被畫布上緣切掉的色塊。角在額頭前面、頭髮比角尖還高時從後面本來就看不到，
     所以三頭身這幾個方向，角尖三分之二以上的格子落在頭髮裡、而且角尖最下面那列的頭髮是一整片（第 6–17 欄有 6 格以上）時整支不畫。
     呆毛短髮的呆毛（3 格寬）、亂翹、刺刺短髮只蓋到一部分，角尖照舊露出來。兩頭半、兩頭身換成 TALL 的七列長角，照舊。
     2026-12-16：主程式的 fitAcc() 多傳第五個參數（後髮），武士髻、包包頭這類從頭頂後面冒出來、蓋在瀏海上面的髻（後髮的 over）
     也算：角尖三分之二以上落在髻裡就整支不畫（髻比角尖高、在角的後面，從背後看不到角；以前角尖從髻的缺角露出一兩格、像落單的像素）。
     髻只有 4 格寬，不套「一整片 6 格」那條。 */
  FIT["獨角"] = (acc, hair, dir, heads, back) => {
    const out = sink(acc, hair);
    if (heads < 3 || (dir !== "back" && dir !== "bdiag")) return out;
    const a = grid(out);
    const cover = p => {                                        // 角尖有幾格落在 p 裡
      const h = grid(p), hr = y => h.g[y - h.y0];
      let n = 0, all = 0;
      a.g.forEach((row, r) => row.forEach((ch, c) => { all += ch !== "."; n += ch !== "." && !!hr(a.y0 + r) && hr(a.y0 + r)[c] !== "."; }));
      return { n, all, hr };
    };
    const blank = { ...out, rows: out.rows.map(r => ".".repeat(r.length)) };
    if (back && back.over && back.over.rows) {
      const b = cover({ ...back.over, x: back.x, mirror: back.mirror });
      if (b.all && b.n * 3 >= b.all * 2) return blank;
    }
    if (!hair || !hair.rows) return out;
    const { n, all, hr } = cover(hair);
    const bot = hr(a.y0 + a.g.length - 1), wide = bot ? bot.slice(6, 18).filter(ch => ch !== ".").length : 0;
    return n * 3 >= all * 2 && wide >= 6 ? blank : out;
  };
})();
