/* 戴在頭頂的帽子：帽頂以上的頭髮擦掉（2026-12-10）。主程式 maskHair() 的 "top" 模式，見 index.html「帽子遮住頭髮」。
   2026-12-10 抽看帽子配髮型的總覽圖時發現：這些帽子配刺刺短髮、主角刺頭、爆炸頭、呆毛短髮、丸子頭，頭髮會從帽頂上面冒出來。
   整個罩住頭的帽子（兜帽、頭盔、毛帽…）各自在自己的檔案登記 true 或 "all"，這裡只補還沒登記的。 */
(() => {
  const M = window.MASK_HAIR = window.MASK_HAIR || {};
  for (const n of ["警帽", "學士帽", "斗笠", "海盜帽", "棒球帽", "貝雷帽", "魔女帽", "神官帽", "聖誕帽", "廚師帽"]) if (!M[n]) M[n] = "top";

  /* 神官帽、廚師帽（2026-12-23，混搭 T31）：照 "top" 擦完，帽身旁邊還留著刺頭類整排的髮尖（帽口以上三列 maskHair() 不碰），
     看起來像帽子插在兩撮角中間；配丸子頭時髻被髮尖蓋掉大半，剩幾格碎片浮在空中。只對這兩頂再收一次：
     - 帽口（神官帽是最寬那列，下面的帶子不算；廚師帽是最下面那列）以上，頭髮只留一道斜肩：帽口那列離帽緣最多 4 格，每往上一列少一格，
       看起來像被帽子壓住。一般髮型本來就在斜肩裡面，不會被擦到。
     - 髮量大的瀏海（BIG）本來就蓋掉髻的大半，瀏海一收只剩缺角的碎片：帽口以上的髻整個擦掉，當成收進帽子裡。
       用名稱判斷，不看剩幾格：同一個搭配在不同方向剩的格數不一樣，會轉個身髻就不見。其他瀏海的髻照舊，髻跟帽子之間的瀏海也不擦（擦了會露出洞）。
     不改 maskHair()：其他帽子的帽身比較寬或比較矮，套了會擦到不該擦的（見 notes/2026-12-23-mask-hair-regressions.md）。 */
  /* 公主頭的蝴蝶結（2026-12-23，T51）：帽身寬的帽子把後腦的蝴蝶結蓋掉大半，側面、斜向在帽緣旁邊剩一條紅邊，背面只剩下緣幾格，看不出是蝴蝶結。
     八個方向都整個收進帽子裡，換回蝴蝶結底下原本的頭髮（compose() 記在 meta.under，同頭紗，見 acc-flower.js）；垂在背後的那一小束頭髮留著。
     神官帽、廚師帽也收（2026-12-24）：帽身比較窄，側面、斜向看得到一邊的翅膀，但背面只剩帽口下面一條暗紅、正面兩旁剩一格寬的紅線，轉個身就認不出來。只管帶 keepOver 的後髮（目前只有公主頭）：其他後髮的 R 是髮圈，後面還接著馬尾。
     要在 maskHair() 之前做：換回來的可能是刺頭的髮尖，要照樣給帽子擦。 */
  const tuckBow = (img, state) => {
    if (!PARTS.back.items[state.part.back].keepOver) return;
    const m = img.meta, u = m.under, bow = j => m.key[j] === "back" && (m.ch[j] === "R" || m.ch[j] === "r");
    const off = j => {
      if (!u || !u.ch[j]) { m.ch[j] = ""; m.z[j] = 0; img.data[j * 4 + 3] = 0; return; }
      for (const k of ["ch", "slot", "key", "z"]) m[k][j] = u[k][j];
      img.data.set(u.data.subarray(j * 4, j * 4 + 4), j * 4);
    };
    for (let y = 0; y < 48; y++) {
      const xs = []; for (let x = 0; x < 48; x++) if (bow(y * 48 + x)) xs.push(x);
      if (!xs.length) continue;
      const z = m.z[y * 48 + xs[0]];                                           // 蝴蝶結縫隙裡同一層（over）的髮束也換回去，不然帽緣下面剩幾個深色點
      for (let x = xs[0]; x <= xs[xs.length - 1]; x++) { const j = y * 48 + x; if (bow(j) || u && m.key[j] === "back" && m.z[j] === z) off(j); }
    }
  };
  const BIG = ["刺刺短髮", "主角刺頭", "爆炸頭", "蓬蓬捲"];
  const slope = (byWidth, noBun, reach = 4) => (img, z, dir, col, state) => {
    tuckBow(img, state);
    maskHair(img, z, dir === "side" || dir === "diag" ? -1 : 0, true, false, col);
    const m = img.meta, wipe = j => { m.ch[j] = ""; m.z[j] = 0; img.data[j * 4 + 3] = 0; };
    if (noBun && cornerBun(PARTS.back.items[state.part.back])) for (let j = 0; j < 2304; j++) if (m.ch[j] && m.key[j] === "back" && m.z[j] !== z) wipe(j);
    const hair = PARTS.front.items[state.part.front].name;
    const lo = Array(48).fill(99), hi = Array(48).fill(-1);
    for (let j = 0; j < 2304; j++) if (m.z[j] === z && m.ch[j]) { const x = j % 48, y = (j / 48) | 0; lo[y] = Math.min(lo[y], x); hi[y] = Math.max(hi[y], x); }
    const w = hi.map((h, y) => h - lo[y]), max = Math.max(...w);
    if (max < 0) return;
    let b = 47; while (b > 0 && (byWidth === true ? w[b] !== max : byWidth ? w[b] + 1 < byWidth : hi[b] < 0)) b--;   // 帽口在第幾列
    const is = (j, k) => m.ch[j] && m.key[j] === k && m.z[j] !== z;
    /* 馬尾被帽子蓋到只剩外緣一格寬的描邊，在帽簷上面豎成一條線（棒球帽配平頭、高馬尾的左前，2026-12-23）：從最上面那列往下，
       帽子外側只有一格描邊的列連續兩列以上就擦掉，下一列露出來的上緣換成描邊色。只有一列的是馬尾、髻本來的圓角，不動。
       神官帽、廚師帽比較窄，妹妹頭、鮑伯頭這類的左後、右後是瀏海剩一條描邊（最上面可能是 2 格的尖），同樣處理（2026-12-24）。 */
    const edge = noBun ? "back" : "front";
    for (const s of [-1, 1]) {
      const run = y => { const r = []; if (hi[y] >= 0) for (let x = s < 0 ? lo[y] - 1 : hi[y] + 1; x >= 0 && x < 48; x += s) if (m.ch[y * 48 + x]) r.push(y * 48 + x); return r; };
      let y = 0; while (y < b && !run(y).length) y++;
      const line = []; let r;
      while (y < b && (r = run(y)).length && r.length <= (noBun ? 1 : 2) && r.every(j => is(j, edge) && m.ch[j] === "O")) { line.push(...r); y++; }
      if (new Set(line.map(j => (j / 48) | 0)).size < 2 || run(y).some(j => m.ch[j] === "R" || m.ch[j] === "r")) continue;   // 下面接著髮圈的（短雙馬尾）是髮圈的描邊
      line.forEach(wipe);
      for (const j of run(y)) if (is(j, edge) && !m.ch[j - 48] && m.ch[j] !== "O") { m.ch[j] = "O"; img.data.set(colorOf("O", m.slot[j], col), j * 4); }
    }
    const flat = hair === "平頭" || hair === "光頭";
    const seen = new Set();
    if (BIG.includes(hair) || flat && !noBun) for (let j0 = 0; j0 < (b + 1) * 48; j0++) if (is(j0, "back") && !seen.has(j0)) {
      const blob = [j0]; seen.add(j0);
      for (let i = 0; i < blob.length; i++) for (const e of [-49, -48, -47, -1, 1, 47, 48, 49]) { const n = blob[i] + e; if (n >= 0 && n < 2304 && !seen.has(n) && is(n, "back")) { seen.add(n); blob.push(n); } }
      if (blob.every(n => n < b * 48)) blob.forEach(wipe);                     // 碰到帽口那列的是馬尾、長髮，不是髻
    }
    /* 平頭、光頭（2026-12-24，T61）：帽子旁邊露出來的是頭殼的輪廓，不是髮尖，斜肩不適用。
       神官帽、廚師帽的帽口比頭殼窄，帽身兩旁各豎著一條直線（斜向是 2 格寬的一塊），像帽子插在頭殼裡：
       帽口那列以上、帽子外側的頭殼（素體、頭頂底色、瀏海）擦掉，露出來的上緣換成自己的描邊色，看起來是帽子壓在頭頂。
       外側還有後髮（長髮、馬尾）的列不擦，擦了頭跟後髮之間會露出洞；髻整顆在帽口以上，跟頭只靠頭殼那條線連著，跟 BIG 一樣收進帽子裡。其他帽子的帽口蓋得住頭殼，不用收。 */
    if (flat) {
      if (noBun) return;
      const skull = j => is(j, "front") || is(j, "cap") || is(j, "base"), bare = [];
      for (let y = 0; y <= b; y++) if (hi[y] >= 0) for (const s of [-1, 1]) {
        const r = []; for (let x = s < 0 ? lo[b] - 1 : hi[b] + 1; x >= 0 && x < 48; x += s) r.push(y * 48 + x);
        if (!r.some(j => is(j, "back"))) bare.push(...r.filter(skull));
      }
      bare.forEach(wipe);
      for (const g of bare) { const j = g + 48; if (skull(j) && m.ch[j] !== "O") { m.ch[j] = "O"; img.data.set(colorOf("O", m.slot[j], col), j * 4); } }
      return;
    }
    let tips = [];
    for (let j = 0; j < (b + 1) * 48; j++) if (is(j, "front")) {
      const x = j % 48, d = x < lo[b] ? lo[b] - x : x - hi[b];                  // 離帽口邊緣幾格（帽口那幾欄裡面是 0 以下，不擦）
      if (d > 0 && d > reach - (b - ((j / 48) | 0))) tips.push(j);
    }
    const outer = j => { const y = (j / 48) | 0, s = j % 48 < lo[b] ? -1 : 1; for (let n = j + s; n >= 0 && ((n / 48) | 0) === y; n += s) if (is(n, "back")) return true; return false; };
    tips = tips.filter(j => !outer(j));
    /* 帽子的縫裡（2026-12-23，聖誕帽的毛球跟帽緣之間）：同一欄上面、下面都是帽子，maskHair() 只擦帽頂以上，擦不到，斜肩也不算帽口範圍內的 */
    if (noBun) for (let x = 0; x < 48; x++) {
      const ys = []; for (let y = 0; y <= b; y++) if (m.ch[y * 48 + x] && m.z[y * 48 + x] === z) ys.push(y);
      for (let y = ys[0] + 1; y < ys[ys.length - 1]; y++) if (is(y * 48 + x, "front")) tips.push(y * 48 + x);
    }
    tips.forEach(wipe);
    for (const g of tips) for (const j of [g + 48, g - 1, g + 1]) if (is(j, "front") && m.ch[j] !== "O") {   // 露出來的邊換成頭髮的描邊色（同 maskHair()）
      m.ch[j] = "O"; img.data.set(colorOf("O", m.slot[j], col), j * 4);
    }
  };
  /* 魔女帽（2026-12-23，T46）：帽尖往旁邊彎下來，跟帽身圍成一個洞，同一欄上面有帽子，"top" 只擦帽頂以上，洞裡的髮尖、髻、蝴蝶結、馬尾根部就透出來。
     帽簷（最寬那列）比頭髮寬，頭髮都該壓在帽簷下面：帽簷最上面一列以上、帽子左右範圍裡的頭髮（瀏海、後髮、頭頂底色）全部擦掉。
     帽簷最上面一列：斜向的帽簷是歪的，從最寬的那列往上找，到比前一列窄超過 6 格為止（帽帶比帽簷窄 10 格以上）。 */
  M["魔女帽"] = (img, z, dir, col, state) => {
    tuckBow(img, state);
    maskHair(img, z, dir === "side" || dir === "diag" ? -1 : 0, true, false, col);
    const m = img.meta, lo = Array(48).fill(99), hi = Array(48).fill(-1);
    for (let j = 0; j < 2304; j++) if (m.z[j] === z && m.ch[j]) { const x = j % 48, y = (j / 48) | 0; lo[y] = Math.min(lo[y], x); hi[y] = Math.max(hi[y], x); }
    const w = hi.map((h, y) => h - lo[y]), max = Math.max(...w);
    if (max < 0) return;
    let b = w.indexOf(max); while (b > 0 && w[b] - w[b - 1] <= 6) b--;
    const x0 = Math.min(...lo), x1 = Math.max(...hi);
    for (let j = 0; j < b * 48; j++) if (m.ch[j] && m.z[j] !== z && ["front", "back", "cap"].includes(m.key[j]) && j % 48 >= x0 && j % 48 <= x1) { m.ch[j] = ""; m.z[j] = 0; img.data[j * 4 + 3] = 0; }
  };
  M["神官帽"] = slope(true);
  M["廚師帽"] = slope(false);
  /* 其他戴在頭頂的帽子（2026-12-23，T51）：主角刺頭、爆炸頭在帽身兩旁豎起一兩撮髮尖（像角），一樣收成斜肩；
     這幾頂的帽身比神官帽寬，斜肩從 2 格開始收（4 格會留下兩三列高的角）。
     帽口：最下面一列「寬度至少這麼多格」的，才不會算到側面、斜向伸出去的帽簷，學士帽的穗、聖誕帽的毛球（寬 3–6 格）。
     丸子頭的髻被帽子蓋掉大半，貝雷帽兩旁只剩兩條細邊，整個收進帽子裡（警帽這些本來就看不到髻）。
     斗笠看過沒有殘留，照 "top" 擦，只多收公主頭的蝴蝶結。 */
  for (const [n, w] of [["警帽", 18], ["棒球帽", 18], ["聖誕帽", 18], ["海盜帽", 18], ["學士帽", 14]]) M[n] = slope(w, true, 2);
  /* 貝雷帽（2026-12-24）：帽身是扁的，斜肩留的 2 格、兩列高正好在帽子兩端豎起來，主角刺頭看起來像長了一對小角。
     帽口那列以上、帽子外側的髮尖全部收掉，頭髮從帽口下面才露出來。 */
  M["貝雷帽"] = slope(14, true, 0);
  M["斗笠"] = (img, z, dir, col, state) => { tuckBow(img, state); maskHair(img, z, dir === "side" || dir === "diag" ? -1 : 0, true, false, col); };
  /* 草帽、禮帽、紳士帽、毛帽：帽子檔裡登記的是 true（只擦帽子輪廓外、帽口以上），公主頭的蝴蝶結在帽簷下面擦不到，露出碎塊。
     這個檔比帽子檔晚載入，在這裡蓋掉：先收蝴蝶結，再照原本 true 的擦法（2026-12-24）。 */
  for (const n of ["草帽", "禮帽", "紳士帽", "毛帽"]) M[n] = (img, z, dir, col, state) => {
    tuckBow(img, state);
    maskHair(img, z, dir === "side" || dir === "diag" ? -1 : 0, false, false, col);
  };
})();
