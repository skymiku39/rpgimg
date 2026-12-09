/* 角盔（2026-12-09）：維京風的頭上配件（偏男）。
   參考：
   - https://opengameart.org/content/lpc-helmets（LPC 頭盔組：barbarian 有「護鼻」變體；角跟頭盔分開成獨立小件，任何頭盔都能裝）
   - https://opengameart.org/content/rpg-miniatures-the-viking（24×26 的小維京人：頭盔只是一個圓頂加帽緣，兩支白角往外上彎，臉整個露出來）
   - https://pixie.haus/pixelart/611646/stout-dwarf-warrior-horned-helmet-ready（矮人戰士的角盔：金屬帽身配一圈金色加固條與鉚釘，角用白／米色跟金屬分開）
   借鏡：小尺寸的角盔靠「圓頂＋兩支白角」的剪影辨認，角要比帽身亮、往外再往上彎成新月；帽身畫十字形的加固條與一圈帽緣、上面點鉚釘；
   護鼻是一條垂直的金屬，不擋眼睛。跟騎士頭盔（fantasy.js）不同：沒有臉頰護片，帽緣以下只有護鼻和蓋住耳朵的小護耳，整張臉和下巴都露出來。
   字元：帽身用配件色（1 亮、2 底、3 暗、O 描邊），加固條、帽緣用 G（金），角用 W，角的暗面用 h（載入時換成 1：配件色的亮面，選灰、銀時是淺灰）。
   面向右的 r 版：帽身的 1 與 3 對調（同 fantasy.js 的 relit()），角的 h 不對調，所以先 relit 再把 h 換成 1。
   座標：y 從 -2 起（三頭身 y<-2 會被裁掉），角尖剛好在 y-2；帽緣 y8，護鼻 y9–12，護耳 y9–12 蓋住頭的外框兩側。 */
(() => {
  const V = window.VIEWS, FIT = window.ACC_FIT = window.ACC_FIT || {};
  const NAME = "角盔";
  const relit = v => v && { ...v, rows: v.rows.map(r => r.replace(/[13]/g, c => c === "1" ? "3" : "1")) };
  const horn = v => v && { ...v, rows: v.rows.map(r => r.replace(/h/g, "1")) };

  /* 正面：圓頂 y0–8（同騎士頭盔的外框），十字加固條（中線第 11–12 欄、y4 一圈），帽緣 y8 四顆鉚釘，
     兩支角從圓頂兩側 y3–4 伸出、往外再往上彎，角尖到 y-2 第 1、22 欄 */
  const TOP = [
    ".O....................O.",
    "OWO..................OWO",
    "OWO.....OOOGGOOO.....OWO",
    "OWWO..OO112GG223OO..OWWO",
    "OhWO.O11222GG22233O.OWhO",
    ".OhWO122222GG222223OWhO.",
    "..OWWGGOGGGGGGGGOGGWWO..",
    "...OO122222GG222223OO...",
    "...O1222222GG2222233O...",
    "...O1222222GG2222233O...",
    "..OGGOGGGOGGGGOGGGOGGO..",
  ];
  const front = { y: -2, rows: TOP.concat([
    "..O12OOOOOO23OOOOOO23O..",
    "..O12O.....23.....O23O..",
    "..O12O.....23.....O23O..",
    "..O12O.....OO.....O23O..",
    "...OO..............OO...",
  ]) };

  /* 背面：同樣的圓頂與角，帽緣以下蓋住後腦到 y12；中線的加固條一路到帽緣 */
  const back = { y: -2, rows: TOP.concat([
    "..O122222222222222223O..",
    "..O122222222222222223O..",
    "..O122222222222222233O..",
    "..O233333333333333333O..",
    "...OOOOOOOOOOOOOOOOOO...",
  ]) };

  /* 側面（面向左）：兩支角在頭頂前後各冒出一支，剪影是一個 V：近側那支（W）從圓頂前上方往前上彎、角尖在第 6 欄 y-2，
     遠側那支（暗面 h）從後上方往後翹、角尖在第 18 欄 y-1。側面的加固條是正中一條直的（第 12–13 欄）。
     帽緣 y8，護鼻在臉的前緣（第 3–4 欄）垂到 y12，後半（第 12 欄以後）蓋住耳朵與後腦到 y12 */
  const side = { y: -2, rows: [
    "......O.................",
    ".....OWO..........O.....",
    ".....OWWOOOOOOOO.OhO....",
    "......OWWhO12222OhhO....",
    ".....O1OhhO22222OhO.....",
    "....O112OO2222222O3O....",
    "...O12222222GG222233O...",
    "...O12222222GG222233O...",
    "...O12222222OG222233O...",
    "...O12222222GG222233O...",
    "..OGGGGOGGGGGGGGOGGGGO..",
    "..O23OOOOOOO12222233O...",
    "..O23O......O122233O....",
    "..O23O......O122233O....",
    "...OO.......O12233O.....",
    "............OOOOOO......",
  ] };

  /* 左前：圓頂往右一格（同騎士頭盔的左前），中線加固條在第 10–11 欄（臉的中線那側）；
     近側（畫面右）的角完整，遠側（畫面左）的角細一格、用暗面 h；護鼻在第 9–10 欄；近側護耳寬、蓋住耳朵上緣，遠側護耳只剩一欄 */
  const diag = { y: -2, rows: [
    "......................O.",
    "..O..................OWO",
    ".OhO.....OGGOOOOO....OWO",
    ".OhO...OO1GG22223OO.OWWO",
    ".OhO..O112GG2222233OOWhO",
    "..OhOO1222GG22222233OWhO",
    "...OhhGOGGGGGGGGGOGGWWO.",
    "....OO1222GG22222223OO..",
    "....O12222GG222222233O..",
    "....O12222GG222222233O..",
    "...OGGOGGGOGGGGOGGGOGGO.",
    "...O1OOOO23OOOOO12223O..",
    "...O1O...23....O12223O..",
    "...O1O...23....O12223O..",
    "....OO...OO....O1223O...",
    "...............OOOOO....",
  ] };

  /* 左後：背面的圓頂與角，左緣（臉那側）多一條護耳的接縫 */
  const bdiag = { y: -2, rows: TOP.concat([
    "..O1O2222222222222223O..",
    "..O1O2222222222222223O..",
    "..O1O2222222222222233O..",
    "..O2O3333333333333333O..",
    "...OOOOOOOOOOOOOOOOOO...",
  ]) };

  EXTRA.push({ key: "acc", cat: "頭上", g: "偏男", item: { name: NAME, ...horn(front) } });
  V["acc|" + NAME] = {
    ...(V["acc|" + NAME] || {}),
    back: horn(back), side: horn(side), diag: horn(diag), bdiag: horn(bdiag),
    rside: horn(relit(side)), rdiag: horn(relit(diag)), rbdiag: horn(relit(bdiag)),
  };

  /* 貼合髮型：頭頂低的髮型（刺刺短髮 1 列、平頭 2 列；算法同 fantasy.js 的 crownTop）把圓頂 y6、y7 兩列（只有帽身、沒有角）抽掉，
     上面的圓頂與角往下移，帽緣、護鼻、護耳不動，臉的開口跟頭對齊。刺刺短髮的尖刺由 maskHair 擦掉。 */
  const crownTop = hair => {
    const x0 = hair.x || 0, both = hair.mirror === "both", right = hair.mirror === "right";
    for (let r = 0; r < hair.rows.length; r++) {
      const o = Array(24).fill(".");
      [...hair.rows[r]].forEach((ch, c) => {
        if (ch === ".") return;
        if (!right && x0 + c >= 0 && x0 + c < 24) o[x0 + c] = ch;
        if ((both || right) && 23 - (x0 + c) >= 0 && 23 - (x0 + c) < 24) o[23 - (x0 + c)] = ch;
      });
      let run = 0;
      for (let c = 6; c <= 17; c++) { run = o[c] !== "." ? run + 1 : 0; if (run >= 4) return hair.y + r; }
    }
    return 0;
  };
  FIT[NAME] = (acc, hair) => {
    const n = Math.min(2, crownTop(hair));
    if (n <= 0) return acc;
    const drop = new Set([7, 6].slice(0, n).map(y => y - acc.y));
    return { ...acc, y: acc.y + n, rows: acc.rows.filter((_, i) => !drop.has(i)) };
  };
})();
/* 罩住頭頂的配件：輪廓外的頭髮擦掉（index.html 的 maskHair） */
window.MASK_HAIR = Object.assign(window.MASK_HAIR || {}, { "角盔": true });
