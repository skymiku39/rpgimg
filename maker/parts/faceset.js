/* 臉圖（RPG Maker MV/MZ 的 img/faces）：每格 144×144，一張 4 欄 × 2 列 = 576×288，一張放 8 個表情。
   從目前角色的正面（頭、瀏海、配件，含一點肩膀）裁一塊，整數倍最近鄰放大，置中放進 144×144。

   參考：
   - https://rpgmakerofficial.com/product/MZ_help-en/01_11_01.html
     MZ 官方說明：img/faces 的臉圖每格 144×144，2 列 × 4 欄共 8 張；檔名沒有 $、! 這類前綴規則（跟行走圖不同），
     事件指令「顯示文字」用「檔名＋第幾格（0–7，由左到右、由上到下）」選臉。
   - https://alexdraws.itch.io/pixelchampionsii-facepack
     像素臉圖包的做法：原圖 32×32、四周留 2 像素空白湊成 36×36，再整數放大 4 倍剛好 144×144。
     借鏡：原圖小、整數倍放大、四周留白，讓臉在對話框裡不會貼邊。
   - https://thejuster.itch.io/rpgmaker-asset-converter/devlog/881692/upscaling-tool
     RPG Maker 素材放大要用最近鄰、整數倍（2、3、4 倍），非整數倍會糊。
     借鏡：這裡一律用 Math.floor(144 / 裁切邊長) 的整數倍，最後餘下的幾像素平均分在四周。

   頭的範圍不寫死座標：
   - 下巴：從素體 BASE 的列找「頭下面最窄的那列」（脖子），上一列就是下巴。
   - 兩頭半、兩頭身抽掉的列都在 y21 以下（TWO_PREF），頭整個往下移「抽掉的列數」格（twoHeadRows().del.size）。
   - 頭頂：在拿掉配件的正面圖上找下巴以上最高的不透明格（所以放大倍率只看頭髮，不會因為戴了高帽子整顆頭變小；
     高帽子的帽尖超出時就裁掉，跟商業臉圖一樣）。
   - 左右：頭的中線（BASE 的寬度中央），寬度至少是素體頭寬加左右各 2 格。 */
(function () {
  const FACE = 144, SHOULDER = 3;                            // 下巴以下再多取：脖子 1 列＋肩膀 3 列
  const MARGIN = 1;                                          // 頭頂上方至少留幾格（借鏡臉圖包四周留白）
  /* 其他七格依序挑這些表情（找不到或跟第一格同一個就跳過），不夠的用第一格的說話半開、半閉眼補 */
  const PICKS = ["開心", "生氣", "哭哭", "驚訝", "害羞", "想睡", "單眼眨眼", "閉眼"];

  function headBox(st) {
    const rows = BASE.rows, sp = rows.map(r => { const a = r.search(/[^.]/); return a < 0 ? null : [a, r.length - 1 - [...r].reverse().join("").search(/[^.]/)]; });
    let neck = -1, nw = 99;
    for (let i = 6; i < Math.min(rows.length, 22); i++) {   // 頭以下、肩膀以前最窄的那列是脖子
      if (!sp[i]) continue;
      const w = sp[i][1] - sp[i][0] + 1;
      if (w < nw) { nw = w; neck = i; }
      else if (w > nw + 4) break;
    }
    const headW = Math.max(...sp.slice(0, neck).filter(Boolean).map(s => s[1] - s[0] + 1));
    const cx = OX + (sp[0][0] + sp[0][1] + 1) / 2;           // 頭的中線（畫布座標，介於兩格之間）
    const drop = st.heads === 3 ? 0 : twoHeadRows(st).del.size;
    const chin = OY + BASE.y + neck - 1 + drop;
    return { cx, chin, headW, bottom: chin + 1 + SHOULDER };
  }
  function topOf(img, below) {
    for (let y = 0; y < below; y++) for (let x = 0; x < 48; x++) if (img.data[(y * 48 + x) * 4 + 3]) return y;
    return 0;
  }

  /* 表情清單：第一格是目前選的（含使用者選的嘴巴），其他格嘴巴「跟表情」 */
  function faceCells(st) {
    const items = PARTS.face.items, cur = st.part.face;
    const cells = [{ face: cur, mouth: st.part.mouth, blink: 0, talk: 0, name: items[cur].name }];
    for (const n of PICKS) {
      if (cells.length >= 8) break;
      const i = items.findIndex(it => it.name === n);
      if (i >= 0 && i !== cur) cells.push({ face: i, mouth: 0, blink: 0, talk: 0, name: n });
    }
    const fill = [{ talk: 1, name: "說話（半開）" }, { blink: 1, name: "半閉眼" }, { talk: 2, name: "說話（張開）" }, { blink: 2, name: "閉眼（眨眼）" }];
    for (const f of fill) if (cells.length < 8) cells.push({ face: cur, mouth: st.part.mouth, blink: 0, talk: 0, ...f });
    return cells;
  }

  /* 傳回 { img: ImageData 576×288, cells: 每格的表情名稱, scale } ；bg 是 "#rrggbb" 或空字串（透明） */
  window.faceSheet = function faceSheet(st, bg) {
    const base = { ...st, dir: 0, walk: 0, blink: 0, talk: 0 };
    const box = headBox(base);
    const bare = render({ ...base, part: { ...base.part, acc: 0, acc2: 0 } });
    const top = topOf(bare, box.chin);
    const side = Math.max(box.bottom - top + 1 + MARGIN * 2, box.headW + 4);
    const scale = Math.max(1, Math.floor(FACE / side));
    const span = Math.ceil(FACE / scale);                   // 放大後填滿 144 需要的原圖格數
    const off = Math.floor((span * scale - FACE) / 2);       // 放大後多出來的像素，左右平均裁掉
    /* 垂直：頭頂到肩膀置中；框比頭大時，多出來的一半給頭頂上方（帽子），一半往下多露一點身體 */
    const room = span - (box.bottom - top + 1);
    const y0 = top - Math.ceil(room / 2);
    const x0 = Math.round(box.cx - span / 2);
    const out = new ImageData(FACE * 4, FACE * 2);
    const bgc = bg ? [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16)).concat(255) : null;
    const cells = faceCells(st);
    cells.forEach((c, n) => {
      const img = render({ ...base, part: { ...base.part, face: c.face, mouth: c.mouth }, blink: c.blink, talk: c.talk });
      const ox = (n % 4) * FACE, oy = Math.floor(n / 4) * FACE;
      for (let y = 0; y < FACE; y++) for (let x = 0; x < FACE; x++) {
        const sx = x0 + Math.floor((x + off) / scale), sy = y0 + Math.floor((y + off) / scale);
        const o = ((oy + y) * FACE * 4 + ox + x) * 4;
        const inside = sx >= 0 && sx < 48 && sy >= 0 && sy < 48, si = (sy * 48 + sx) * 4;
        if (inside && img.data[si + 3]) out.data.set([img.data[si], img.data[si + 1], img.data[si + 2], 255], o);
        else if (bgc) out.data.set(bgc, o);
      }
    });
    return { img: out, cells: cells.map(c => c.name), scale };
  };
})();
