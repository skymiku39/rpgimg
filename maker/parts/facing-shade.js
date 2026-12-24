/* 面向右的明暗補正（2026-12-23，U14）：手畫了側面、斜向卻沒有 r 版的部件，面向右時是整張翻轉，亮緣 1 落在畫面右邊（背光側）。
   這裡替看圖確認過「明顯反了」的那幾件補 rside、rdiag、rbdiag：輪廓、細節、描邊不動，只把每一段明暗（描邊與空格之間的 1–4）左右倒過來，
   render() 翻轉後就跟面向左的那張一樣左亮右暗。跟 relit()（1、3 對調）比，倒過來連帶 4 的漸層、帽子的高光點、辮子的紋路都會到對的位置。
   新部件照舊在自己的檔案寫 r 版（withR()）；只有整件是同一個面、左右明暗明顯反了才加進下面的清單。
   「近側亮、遠側暗」的不要加：襪子與靴子的兩條腿、雙馬尾斜向的兩束、龍角、翅膀，翻轉後近側在右邊，亮的本來就該是右邊那個。
   低雙馬尾、披肩長髮的側面試過也不要加：亮線移到髮束的後緣，兩頭半撐寬時被複製成兩三格寬的亮塊。
   這個檔案要在它列到的部件之後載入。只改 VIEWS：heads 的版本自己帶 hand 的（太空衣、斗篷披巾的兩頭身，低馬尾的兩頭半）補不到，見 docs/KNOWN-ISSUES.md。 */
(() => {
  const V = window.VIEWS;
  /* 一列裡每一段（O 與 . 之間）的明暗字元左右倒過來；配色、金釦等細節留在原位 */
  const back = r => r.trim().replace(/[^O.]+/g, seg => { const t = (seg.match(/[1-4]/g) || []); return seg.replace(/[1-4]/g, () => t.pop()); });
  const relit = v => ({ ...v, rows: v.rows.map(back), ...(v.over ? { over: { ...v.over, rows: v.over.rows.map(back) } } : {}) });
  const LIST = {
    "coat|船長大衣": ["side"],
    "coat|吸血鬼斗篷": ["bdiag"],                        // 側面是斜的下襬，倒過來直褶會變成一階一階的，而且本來就看不出反
    "coat|斗篷披巾": ["side"],
    "coat|長圍巾": ["side"],
    "suit|太空衣": ["side"],
    "shoes|分趾鞋": ["side"],
    "acc|棒球帽": ["side", "diag", "bdiag"],
    "acc|貝雷帽": ["diag", "bdiag"],
    "acc|垂耳兔耳": ["side"],
    "acc|狗耳": ["side"],
    "back|低馬尾": ["side", "diag", "bdiag"],
  };
  for (const [id, dirs] of Object.entries(LIST)) for (const d of dirs)
    if (V[id] && V[id][d]) V[id] = { ...V[id], ["r" + d]: relit(V[id][d]) };
  /* 依頭身換的版本（heads）自己帶 hand 的不查 VIEWS，同樣的方向也補一份：太空衣、斗篷披巾的兩頭身、低馬尾的兩頭半（2026-12-23） */
  for (const e of EXTRA) for (const h of Object.values(e.item.heads || {})) for (const d of LIST[e.key + "|" + e.item.name] || [])
    if (h.hand && h.hand[d] && !(("r" + d) in h.hand)) h.hand = { ...h.hand, ["r" + d]: relit(h.hand[d]) };
  /* 斜瀏海、遮單眼的 rside（facing.js）只換了瀏海，頭頂的高光沒動，翻轉後在右上；有 r 版就不會走主程式的 autoRelight()，
     這裡照它的做法把 y5 以上的亮面換到頭的另一邊（第 23−c 欄） */
  for (const id of ["front|斜瀏海", "front|遮單眼"]) {
    const v = V[id] && V[id].rside;
    if (v) V[id] = { ...V[id], rside: { ...v, rows: v.rows.map((r, i) => {
      if (v.y + i > 5) return r;
      const src = [...r.trim()], out = src.map(ch => ch === "1" ? "2" : ch);
      src.forEach((ch, c) => { if (ch === "1") { const t = "23".includes(out[23 - c]) ? 23 - c : c; out[t] = "1"; } });
      return out.join("");
    }) } };
  }
  /* 背後部位的手畫方向在部件自己的 views（wingView()） */
  for (const e of EXTRA) if (e.key === "wing" && e.item.name === "貓尾")
    for (const d of ["side", "diag"]) e.item.views = { ...e.item.views, ["r" + d]: relit(e.item.views[d]) };
})();
