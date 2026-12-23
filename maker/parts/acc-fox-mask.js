/* 狐狸面具（配件・頭上・中性，2026-12-09）：祭典的狐面，白色面具斜戴在頭的一側（角色的左上），尖耳朵、紅色眼線與花紋，綁繩繞過頭。
   參考：
   - https://opengameart.org/content/kitsune-mask-for-revolution 、https://opengameart.org/node/188788（Kitsune Mask 16x18，CC0）：
     小尺寸的狐面靠「兩隻尖耳＋耳朵內側的紅＋往上挑的紅眼線＋往下收的鼻尖」辨認，面具本身幾乎只有白色和一層陰影。
   - https://pixie.haus/pixelart/494662/young-kitsune-maiden-temple-sakura ：面具戴在頭頂側邊、略斜，只露出半張臉的大小，不蓋住角色的臉。
   - https://www.pixivision.net/ms/a/7020（祭典狐面的插畫）：額頭正中一點紅、嘴是一條紅線；戴在側邊時綁繩從面具後面繞過後腦。
   顏色：面具本體用配件色（1 亮、2 底、3 暗、O 描邊；選白色 #fafafc 就是經典的白狐面），花紋、眼線用 R（領結・腰帶色，預設紅），綁繩用 r（同色最暗）。
   方向：面具在角色的左邊。正面在畫面右上；背面在畫面左上、只露出面具的側緣，綁繩橫過後腦；面向左時是近側：
   側面整張面具朝外、左前在畫面右邊（斜著看、窄一欄）、左後在畫面左邊（斜著看、鼻尖朝左）。
   面向右（mirrorPart 後面具在鏡像角色的右邊＝遠側）：rside 只從頭頂後面露出兩個耳尖、rdiag 在頭的左緣露出一條面具邊、
   rbdiag 在右緣露出面具邊、綁繩橫過後腦；背面由主程式的 flipView 自動換邊。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const NAME = "狐狸面具";
  const lay = (h, ...items) => {
    const g = Array.from({ length: h }, () => Array(24).fill("."));
    for (const [x, y, art] of items) art.trim().split(/\s+/).forEach((line, r) => {
      for (let c = 0; c < line.length; c++) if (line[c] !== "." && g[y + r] && x + c >= 0 && x + c < 24) g[y + r][x + c] = line[c];
    });
    return g.map(r => r.join(""));
  };
  const rev = s => s.split(" ").map(r => [...r].reverse().join("")).join(" ");

  /* 正面看到的整張面具（9×9）：耳朵內側紅、眼線在眼洞上方往外挑、額頭一點紅、鼻尖、紅嘴線 */
  const FACE = `
    .O.....O.
    ORO...ORO
    O12OOO23O
    O1R2R2R3O
    O1O222O3O
    O1222223O
    .O22O23O.
    ..O2R3O..
    ...OOO...`;
  /* 斜著看（8×9）：抽掉中間一欄，額頭的點拿掉，鼻尖往外偏一格 */
  const FACE_DIAG = `
    .O....O.
    ORO..ORO
    O12OO23O
    O1R22R3O
    O1O22O3O
    O122223O
    .O12O3O.
    ..O2R3O.
    ...OOO..`;
  /* 從背後看：面具朝角色的左邊，只看得到側緣（5×9）：耳尖、鼓起的額頭、往外下方收的鼻尖 */
  const EDGE = `
    ..O..
    .O3O.
    .O23O
    O223O
    O223O
    O233O
    .O23O
    .O3O.
    ..O..`;

  EXTRA.push({ key:"acc", cat:"頭上", item:{ name: NAME, y:0, rows: lay(9, [15, 0, FACE]) } });

  V["acc|" + NAME] = { ...(V["acc|" + NAME] || {}),
    /* 側面：近側，整張面具朝外，戴在耳朵上方偏後；綁繩從面具後面往後腦 */
    side: { y:0, rows: lay(9, [10, 0, FACE], [19, 3, `rr .r`]) },
    /* 背面：面具在畫面左邊（角色的左邊），只露出側緣；綁繩從面具橫過後腦，中間垂一格 */
    back: { y:0, rows: lay(9, [1, 0, EDGE], [6, 3, `rrrr........r. ....rrrrrrrr..`]) },
    /* 左前：近側在畫面右邊 */
    diag: { y:0, rows: lay(9, [15, 0, FACE_DIAG]) },
    /* 左後：近側在畫面左邊，鼻尖朝左；綁繩橫過後腦 */
    bdiag: { y:0, rows: lay(9, [1, 0, rev(FACE_DIAG.trim().split(/\s+/).join(" ")).replace(/1/g, "x").replace(/3/g, "1").replace(/x/g, "3")],
      [9, 3, `rrr...... ...rrrrrr`]) },
    /* 面向右：面具在鏡像角色的右邊＝遠側 */
    rside: { y:-1, rows: lay(2, [12, 0, `.O...O. O3O.O3O`]) },
    rdiag: { y:0, rows: lay(8, [2, 0, `.O. O3O O3O O2O O3O O3O .O. ...`]) },
    rbdiag: { y:0, rows: lay(8, [6, 3, `.........r ......rrrr ...rrr.... rrr.......`], [17, 0, `.O.. O3O. O32O O33O O33O .O3O ..O.`]) },
  };

  /* 貼合髮型：頭頂比一般髮型低（平頭 2 列、刺刺短髮 1 列）時整件往下移（同神官帽） */
  const crownTop = hair => {
    const x0 = hair.x || 0, both = hair.mirror === "both";
    for (let r = 0; r < hair.rows.length; r++) {
      const o = Array(24).fill(".");
      for (let c = 0; c < hair.rows[r].length; c++) if (hair.rows[r][c] !== ".") { o[x0 + c] = "#"; if (both) o[23 - x0 - c] = "#"; }
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = o[c] !== "." ? run + 1 : 0; if (run >= 4) return hair.y + r; }
    }
    return 0;
  };
  /* 側面（近側）的綁繩尾巴（第 19–20 欄）畫在後腦外框外面，頭髮窄的時候凸出後腦 1–2 格（2026-12-16，混搭 U13）：
     只留在那一列頭髮（瀏海圖層）最右一格以內，沒有頭髮的列以頭的外框（第 18 欄）為準。 */
  const hairR = (hair, y) => {
    if (!hair || !hair.rows) return 18;
    const r = hair.rows[y - hair.y], x0 = hair.x || 0; let R = 18;
    if (r) for (let c = 0; c < r.length; c++) if (r[c] !== ".") { R = Math.max(R, x0 + c); if (hair.mirror === "both") R = Math.max(R, 23 - x0 - c); }
    return R;
  };
  FIT[NAME] = (acc, hair, dir) => {
    const k = hair && hair.rows ? crownTop(hair) : 0;
    let out = k > 0 ? { ...acc, y: acc.y + k } : acc;
    /* 面向右的側面只從頭頂露出兩個耳尖（rside）。頭髮比耳尖高（爆炸頭、刺頭的髮尖）時耳尖落在頭髮裡面，變成嵌在頭髮上的零碎色塊：
       耳尖最上面那一列（尖端）落在瀏海圖層的格子上就整組不畫（面具在遠側，被頭髮擋住）；
       下面那一列本來就壓在頭頂的描邊上，不算。後髮（包包頭）看不到，見 notes/2026-12-16-accessory-combos.md。 */
    if (dir === "side" && acc.mir && hair && hair.rows) {
      const x0 = hair.x || 0, hit = out.rows.slice(0, 1).some((row, r) => { const hr = hair.rows[out.y + r - hair.y]; if (!hr) return false;
        return [...row].some((ch, c) => ch !== "." && ((hr[c - x0] || ".") !== "." || (hair.mirror === "both" && (hr[23 - x0 - c] || ".") !== "."))); });
      if (hit) return { ...out, rows: out.rows.map(r => r.replace(/[^.]/g, ".")) };
    }
    if (dir === "side" && !acc.mir) out = { ...out, rows: out.rows.map((row, r) => [...row].map((ch, c) => ch === "r" && c > hairR(hair, out.y + r) ? "." : ch).join("")) };
    /* 面向右的側面：耳尖有一格落在後髮（包包頭、武士髻的髻）上，那隻耳朵就整隻不畫（2026-12-23，見 index.html 的 dropOnHair） */
    if (dir === "side" && acc.mir) out = { ...out, dropOnHair: "blob" };
    return out;
  };
})();
