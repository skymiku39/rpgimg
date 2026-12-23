/* 垂耳配件（2026-12-09）：狗耳、垂耳兔耳。格式同 acc-beast-ears.js（EXTRA、VIEWS），貼合髮型沿用貓耳的 ACC_FIT。
   參考：
   - sprite-ai.art「Dog pixel art」https://www.sprite-ai.art/gallery/dogs
     ——小尺寸的狗靠耳朵、口鼻認品種，要把最有代表性的特徵稍微誇大；借鏡：垂耳畫得比真實寬一點、整片垂在臉旁，一眼看得出不是貓耳。
   - Envato Tuts+「How to Create an Animated Pixel Art Video Game Sprite」
     https://design.tutsplus.com/tutorials/how-to-create-an-animated-pixel-art-video-game-sprite-in-adobe-photoshop--cms-25363
     ——兔耳盡量細：內側一格、兩邊描邊，往下折的耳朵就是垂耳的樣子；借鏡：垂耳兔耳的耳身只有三格寬（兩格底色＋一格淺色內側）。
   - BOOTH「Pixel Rabbit & Bunny Sprite Pack」的 Lop Rabbit https://booth.pm/en/items/9212750
     ——垂耳兔的耳朵從頭頂往兩側翻過去再貼著臉垂下，末端像湯匙一樣稍微變寬；借鏡：耳根先往外橫跨頭頂，下端往內鼓一格、收圓。
   跟現有耳朵的區別：貓耳、兔耳、狐耳、狼耳都往上立；狗耳短而寬（耳身四格），從頭頂兩側往外翻、垂到眼睛高度，耳尖圓；
   垂耳兔耳細而長，垂到肩膀（y19），朝臉的那一欄是淺色內側 P。
   明暗只用底色 2、暗面 3 與 P，沒有亮面 1，左右對稱，所以面向右不需要 r 版。
   座標：頭的外框第 5–18 欄（y5–15），眼睛 y11–14 從第 6 欄起，耳朵垂下來的部分不超過第 5 欄，才不會蓋到眼睛。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const add = (name, front, views) => {
    EXTRA.push({ key:"acc", cat:"頭上", item:{ name, ...front } });
    V["acc|" + name] = { ...(V["acc|" + name] || {}), ...views };
  };
  /* lay(列數, [x, y, 圖], …)：把幾塊小圖貼到 24 欄的空白列上（. 透明，後貼的蓋前面） */
  const lay = (h, ...items) => {
    const g = Array.from({ length: h }, () => Array(24).fill("."));
    for (const [x, y, art] of items) art.trim().split(/\s+/).forEach((line, r) => {
      for (let c = 0; c < line.length; c++) if (line[c] !== "." && g[y + r] && x + c >= 0 && x + c < 24) g[y + r][x + c] = line[c];
    });
    return g.map(r => r.join(""));
  };
  const flipArt = art => art.trim().split(/\s+/).map(l => [...l].reverse().join("")).join(" ");
  const rowsOf = art => art.trim().split(/\s+/);
  /* 背面看不到淺色內側 */
  const noPink = art => art.replace(/P/g, "2");

  /* ================= 狗耳 =================
     正面：左耳圖（x:1，第 1–9 欄），右耳 mirror:"both"。耳根在頭頂兩側（y1–3），往外翻到第 1 欄，垂到 y13，耳尖圓；
     朝臉那側與下半暗一階（耳朵往內捲的影子）。 */
  const DOG = `
    ....OOO..
    ...O2223O
    ..O22233O
    .O22233O.
    O22233O..
    O2223O...
    O2223O...
    O2223O...
    O2233O...
    O2233O...
    .O233O...
    .O33O....
    ..OO.....`;
  /* 側面：靠近鏡頭的那一隻整片貼在頭側，耳根在頭頂偏後，往下垂蓋住耳朵的位置 */
  const DOG_SIDE = `
    .OOOO..
    O22223O
    O22223O
    O222233O
    O222233O
    O22223O.
    O22223O.
    O22233O.
    O22233O.
    O22233O.
    .O2233O.
    .O233O..
    ..OOO...`;
  /* 斜向近側：比側面窄一格 */
  const DOG_NEAR = `
    .OOO..
    O2223O
    O22233O
    O22233O
    O2223O.
    O2223O.
    O2223O.
    O2233O.
    O2233O.
    O2233O.
    .O233O.
    .O33O..
    ..OO...`;
  /* 斜向遠側：在頭的另一邊，只露出外緣一條、暗一階 */
  const DOG_FAR = `
    ..OO
    .O3O
    O33O
    O23O
    O23O
    O23O
    O23O
    O33O
    O33O
    .O3O
    .OO.`;
  add("狗耳", { x:1, y:1, mirror:"both", rows: rowsOf(DOG) }, {
    side: { y:1, rows: lay(13, [10, 0, DOG_SIDE]) },
    back: { y:1, rows: lay(13, [1, 0, DOG], [14, 0, flipArt(DOG)]) },
    /* 左前：近側一隻在頭的右邊（第 15 欄起，蓋住近側耳朵），遠側在左緣只露一條 */
    diag: { y:1, rows: lay(13, [2, 2, DOG_FAR], [14, 0, DOG_NEAR]) },
    /* 左後：近側在左邊，遠側在右緣 */
    bdiag: { y:1, rows: lay(13, [18, 2, flipArt(DOG_FAR)], [4, 0, flipArt(DOG_NEAR)]) },
  });

  /* ================= 垂耳兔耳 =================
     正面：左耳圖（x:1，第 1–9 欄，y-1 起）。耳根是頭頂兩側一個往外斜的圓包（y-1–3），兩隻之間留出第 10–13 欄的頭頂，
     看起來是兩隻耳朵、不是一圈頭箍；耳身貼著臉側往下垂，額頭旁（y4–9）三格寬、眼睛旁（y10–14）收成兩格不蓋到眼睛，
     下巴以下（y15–18）往內鼓成湯匙狀、垂到肩膀 y19。朝臉那欄是淺色內側 P。 */
  const LOP = `
    ....OOO..
    ...O2223O
    ..O22233O
    .O22233O.
    O22233O..
    O2223PO..
    O223PO...
    O223PO...
    O223PO...
    O223PO...
    O223PO...
    O23PO....
    O23PO....
    O23PO....
    O23PO....
    O23PO....
    O223PO...
    O2223PO..
    O2233PO..
    .O2333O..
    ..OOOO...`;
  /* 背面：看不到內側，朝頭那欄暗一階 */
  const LOP_BACK = noPink(LOP).replace(/2O\./g, "3O.");
  /* 側面：耳根在頭頂偏後一個圓包，一整條垂到肩膀，下端變寬、收圓 */
  const LOP_SIDE = `
    .OOO...
    O2223O.
    O22233O
    .O2233O
    .O2233O
    .O223O.
    .O223O.
    .O223O.
    .O223O.
    .O223O.
    .O223O.
    .O223O.
    .O223O.
    .O223O.
    .O223O.
    .O2223O
    O22223O
    O22233O
    O22233O
    .O233O.
    ..OOO..`;
  /* 斜向近側：前緣露出一條淺色內側 */
  const LOP_NEAR = `
    .OOO..
    O2223O
    O22233O
    .O2233O
    .OP233O
    .OP23O.
    .OP23O.
    .OP23O.
    .OP23O.
    .OP23O.
    .OP23O.
    .OP23O.
    .OP23O.
    .OP23O.
    .OP23O.
    .OP223O
    OP2223O
    OP2233O
    OP2233O
    .O233O.
    ..OOO..`;
  /* 斜向遠側：在頭的另一邊，只露外緣一條 */
  const LOP_FAR = `
    .OO
    O3O
    O3O
    O23O
    O23O
    O23O
    O23O
    O23O
    O23O
    O23O
    O23O
    O23O
    O23O
    O223O
    O233O
    O233O
    .O3O.
    ..O..`;
  add("垂耳兔耳", { x:1, y:-1, mirror:"both", rows: rowsOf(LOP) }, {
    side: { y:-1, rows: lay(21, [10, 0, LOP_SIDE]) },
    back: { y:-1, rows: lay(21, [1, 0, LOP_BACK], [14, 0, flipArt(LOP_BACK)]) },
    diag: { y:-1, rows: lay(21, [2, 3, LOP_FAR], [14, 0, LOP_NEAR]) },
    bdiag: { y:-1, rows: lay(21, [18, 3, flipArt(LOP_FAR)], [4, 0, flipArt(noPink(LOP_NEAR))]) },
  });

  /* 垂耳兔耳的耳根在頭頂兩側，耳朵外緣比頭髮窄，刺頭類的髮尖會從耳朵外側冒出來（混搭 U12）。
     不用 maskHair() 的 "top"：那是給「帽口以上不該有頭髮」的帽子用的，垂耳一路垂到肩膀，會被當成帽口在下巴的帽子，
     側面、斜向耳朵旁邊的頭髮整片被擦掉（2026-12-23）。這裡只擦兩隻耳朵外側的瀏海（img、z、col 同 maskHair()）：
     - 耳朵上緣以上：耳朵最上面那列的內緣往外。兩隻耳朵中間的頭頂不動。
     - 耳朵旁邊：耳朵外緣以外。y4 以下只擦超出 KEEP 的（一般髮型在斜向會從近側耳朵後面露出後腦，不能擦）；
       同一列更外側還有後髮（雙馬尾）的也留著，擦了馬尾會跟頭斷開。
     側面只看到一隻耳朵，前後都是頭本身，不擦。後髮（髻、馬尾）不擦。 */
  const KEEP = { diag: [3, 21], bdiag: [4, 20] };          // y4 以下留下的欄（部件座標）：斜向的頭（素體）加上一般髮型的厚度；正面、背面不限
  const trimTips = (img, z, dir, col) => {
    if (dir === "side") return;
    const m = img.meta, own = [], [k0, k1] = KEEP[dir] || [-12, 35];
    for (let j = 0; j < 2304; j++) if (m.z[j] === z && m.ch[j]) own.push([j % 48, (j / 48) | 0]);
    if (!own.length) return;
    const xs = own.map(p => p[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2, cut = new Set();
    const hair = j => m.ch[j] && m.key[j] === "front";
    for (const s of [-1, 1]) {                               // 左耳、右耳；s 是往外的方向
      const ear = own.filter(p => (p[0] - mid) * s > 0), top = Math.min(...ear.map(p => p[1])), end = Math.max(...ear.map(p => p[1]));
      for (let y = 0; y <= end; y++) {
        const row = ear.filter(p => p[1] === Math.max(y, top)).map(p => p[0] * s);
        const from = y < top ? Math.min(...row) : Math.max(...row) + 1;   // 從這一欄（乘 s 之後）往外都是耳朵外側
        const tail = x => { for (; x >= 0 && x < 48; x += s) if (m.ch[y * 48 + x] && m.key[y * 48 + x] === "back") return true; return false; };
        for (let x = 0; x < 48; x++) if (x * s >= from && hair(y * 48 + x) && (y < OY + 4 || (x < OX + k0 || x > OX + k1) && !tail(x))) cut.add(y * 48 + x);
      }
    }
    for (const j of cut) { m.ch[j] = ""; m.z[j] = 0; img.data[j * 4 + 3] = 0; }
    /* 擦掉之後露出來的邊換成頭髮的描邊色（同 maskHair()） */
    for (const g of cut) for (const j of [g + 48, g - 1, g + 1]) if (!cut.has(j) && hair(j) && m.ch[j] !== "O") {
      m.ch[j] = "O"; img.data.set(colorOf("O", m.slot[j], col), j * 4);
    }
  };
  window.MASK_HAIR = Object.assign(window.MASK_HAIR || {}, { "垂耳兔耳": trimTips });

  /* 貼合髮型：跟貓耳一樣依頭頂高度整件往下移。用時才查 FIT["貓耳"]，
     後面載入的 hair-bald-afro.js 給貓耳包的爆炸頭處理也一起套到。 */
  for (const n of ["狗耳", "垂耳兔耳"]) FIT[n] = (acc, hair, dir) => FIT["貓耳"] ? FIT["貓耳"](acc, hair, dir) : acc;
})();
