// 不開瀏覽器，直接把換裝頁的角色輸出成 PNG 總覽圖。
//
//   node tools/render.mjs --list                 列出每個部位的選項（索引與名稱）
//   node tools/render.mjs out.png spec.json      依 spec 輸出一張總覽圖
//   node tools/render.mjs --check                檢查每個部件、每個手畫方向的列寬
//   node tools/render.mjs --faceset out.png spec.json   每個 cell 出一張 RPG Maker 臉圖（576×288），由上往下接成一張
//                                                （cell 的 dir、walk、blink、talk 不用；spec.bg 為臉圖背景，預設透明）
//   node tools/render.mjs --compare <git ref> [--spec spec.json] [--out 資料夾] [--fail-on-diff]
//                                                逐格比對 <git ref> 的 maker/ 與工作區的 maker/，列出哪些部件、頭身、方向、走路格變了；
//                                                --out 另外輸出「改動前｜改動後」並排圖。說明見 tools/compare.mjs 開頭
//
// spec.json：
// {
//   "scale": 6,                 每個像素放大幾倍（預設 6）
//   "cols": 8,                  一列放幾格（預設 8）
//   "bg": "#789f82",            背景色（預設綠色；"" 為透明）
//   "crop": [8, 0, 32, 48],     每格只取畫布的 x, y, 寬, 高（預設整張 48×48）
//   "base": { "part": {…}, "col": {…} },   所有格子共用的設定
//   "cells": [ { "part": { "top": "水手服", "front": 11 }, "col": { "hair": "#a8744a" }, "dir": 2, "walk": 1, "blink": 0, "talk": 0 }, … ]
// }
// part 的值可以是索引或名稱，部位鍵見 --list（背後是 "wing"，例如 "wing": "天使翅膀"，顏色鍵也是 "wing"）。cell 或 base 可以加 "heads": 3、2.5、2（預設跟換裝頁一樣是 2.5）與 "gap": true（正面、背面兩腿之間留空隙）。dir：0 正面 1 左前 2 左 3 左後 4 背面 5 右後 6 右 7 右前。walk：0 站立，1、2 兩步。blink、talk：0–2（眨眼、說話的三格）。
// 也可以用 "grid" 代替 "cells"：{ "rows": [ {…cell…}, … ], "dirs": [0,2,4], "walks": [0] }，每個 row 展開成 dirs × walks 格。
import fs from "node:fs";
import { loadMaker, pageError, png, readDisk, readMaker, sheet, specCells } from "./maker.mjs";

const args = process.argv.slice(2);
if (args[0] === "--compare") {                                 // 比對要載入兩份 maker，自己處理，做完就結束
  const { compareCli } = await import("./compare.mjs");
  process.exit(await compareCli(args.slice(1)));
}

const src = readMaker(readDisk), broken = pageError(src);
if (broken) { console.error(broken); process.exit(1); }
for (const name of src.missing) console.error("缺少 " + name);
const { ctx, run, draw } = loadMaker(src);

function check() {
  return run(`(() => {
    const bad = [];
    for (const [k, P] of Object.entries(PARTS)) {
      const seen = new Set();
      for (const it of P.items) {
        if (seen.has(it.name)) bad.push(k + "/" + it.name + " 名稱重複");
        seen.add(it.name);
        if (it.over) it.over.rows.forEach((r, i) => { if (r.trim().length !== 24) bad.push(k + "/" + it.name + " over 第 " + i + " 列寬 " + r.trim().length); });   // 正面的 over（後髮蓋在瀏海上面那層）
        if (it.hem) for (const [d, v] of [["", it.hem], ...Object.entries(it.hem).filter(([d, v]) => v && v.rows)]) v.rows.forEach((r, i) => { if (r.trim().length !== 24) bad.push(k + "/" + it.name + " hem " + d + " 第 " + i + " 列寬 " + r.trim().length); });   // 上衣的長下襬（topHem()）與它的手畫方向
        if (it.tails) for (const [d, v] of [...Object.entries(it.tails), ...Object.entries(it.tails.wide || {})].filter(([d, v]) => v && v.frames)) { if (v.frames.length !== 3) bad.push(k + "/" + it.name + " tails " + d + " 要有三張（站姿、走 1、走 2）"); v.frames.forEach((g, w) => g.forEach((r, i) => { if (r.length !== 24) bad.push(k + "/" + it.name + " tails " + d + " 第 " + w + " 張第 " + i + " 列寬 " + r.length); })); }   // 全套的後襬（tailsOf()）
        if (it.rows) { const w = it.rows[0].length; it.rows.forEach((r, i) => { if (r.length !== w) bad.push(k + "/" + it.name + " 第 " + i + " 列寬 " + r.length + "（應為 " + w + "）"); if (/[^.O1234SsAaRrWGPTwelBmMKVvYyHN]/.test(r)) bad.push(k + "/" + it.name + " 第 " + i + " 列有不認得的字元"); }); if (!it.mirror && !it.x && !it.views && w !== 24) bad.push(k + "/" + it.name + " 寬 " + w + "，應為 24"); }
        if (it.rows && !it.cat && k !== "body") bad.push(k + "/" + it.name + " 沒有分類");
        for (const [dir, v] of Object.entries(it.views || {})) {   // 背後（翅膀、尾巴）每個方向的手畫圖：列寬一致、字元認得
          if (!["back", "side", "diag", "bdiag", "rside", "rdiag", "rbdiag"].includes(dir)) bad.push(k + "/" + it.name + " 的方向 " + dir + " 不認得");   // r 開頭：面向右的手畫版（wingView()，照翻轉前的座標）
          if (!v || !v.rows || !v.rows.length) { bad.push(k + "/" + it.name + " " + dir + " 沒有 rows"); continue; }
          v.rows.forEach((r, i) => { if (r.length !== v.rows[0].length) bad.push(k + "/" + it.name + " " + dir + " 第 " + i + " 列寬 " + r.length + "（應為 " + v.rows[0].length + "）"); if (/[^.O1234SsAaRrWGPTwelBmMKVvYyHN]/.test(r)) bad.push(k + "/" + it.name + " " + dir + " 第 " + i + " 列有不認得的字元"); });
          if (!v.mirror && (v.x || 0) + v.rows[0].length > 36) bad.push(k + "/" + it.name + " " + dir + " 超出畫布右緣");
        }
      }
    }
    for (const [id, v] of Object.entries(VIEWS)) {
      const [k, name] = id.split("|");
      if (!PARTS[k] || !PARTS[k].items.some(i => i.name === name)) bad.push("VIEWS 找不到部件：" + id);
      for (const [dir, p] of Object.entries(v)) {
        if (!["side", "back", "diag", "bdiag", "rside", "rdiag", "rbdiag"].includes(dir)) bad.push(id + " 的方向 " + dir + " 不認得");
        if (p) p.rows.forEach((r, i) => { if (r.trim().length !== 24) bad.push(id + " " + dir + " 第 " + i + " 列寬 " + r.trim().length); });
        if (p && p.over) p.over.rows.forEach((r, i) => { if (r.trim().length !== 24) bad.push(id + " " + dir + " over 第 " + i + " 列寬 " + r.trim().length); });
      }
    }
    return bad;
  })()`);
}

if (args[0] === "--list") {
  console.log(run(`Object.entries(PARTS).map(([k, P]) => k + "（" + P.label + "）: " + P.items.map((it, i) => i + " " + it.name).join(", ")).join("\\n")`));
  console.log("方向: " + run(`DIRS.map((d, i) => i + " " + d.name).join(", ")`));
} else if (args[0] === "--check") {
  const bad = check();
  console.log(bad.length ? bad.join("\n") : "OK");
  process.exit(bad.length ? 1 : 0);
} else if (args[0] === "--faceset") {
  const [, out, specFile] = args;
  if (!out || !specFile) { console.error("用法：node tools/render.mjs --faceset out.png spec.json"); process.exit(2); }
  const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));
  const cells = spec.cells || [], gap = 4, W = 576, H = cells.length * (288 + gap) - gap;
  const buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) buf.set([40, 40, 48, 255], i * 4);
  ctx.__base = spec.base || {};
  cells.forEach((cell, n) => {
    ctx.__cell = cell; ctx.__bg = spec.bg || "";
    const r = run(`(() => {
      const idx = (k, v) => { if (typeof v === "number") return v; const i = PARTS[k].items.findIndex(it => it.name === v); if (i < 0) throw new Error("找不到部件 " + k + "/" + v); return i; };
      const part = { ...state.part }, raw = { ...(__base.part || {}), ...(__cell.part || {}) };
      for (const k of Object.keys(raw)) part[k] = idx(k, raw[k]);
      return faceSheet({ ...state, part, col: { ...state.col, ...(__base.col || {}), ...(__cell.col || {}) }, heads: __cell.heads || __base.heads || state.heads, gap: !!(__cell.gap ?? __base.gap) }, __bg);
    })()`);
    const oy = n * (288 + gap);
    for (let y = 0; y < 288; y++) for (let x = 0; x < W; x++) {
      const si = (y * W + x) * 4, o = ((oy + y) * W + x) * 4;
      if (r.img.data[si + 3]) buf.set(r.img.data.subarray(si, si + 4), o);
      else buf.set(((x >> 3) + (y >> 3)) & 1 ? [70, 70, 80, 255] : [55, 55, 65, 255], o);
      if (x % 144 === 0 || y % 144 === 0) buf.set([200, 60, 60, 255], o);   // 格線（只畫在總覽圖上）
    }
    console.log(`第 ${n + 1} 張：放大 ${r.scale} 倍，${r.cells.join("、")}`);
  });
  fs.writeFileSync(out, png(W, H, buf));
  console.log(`${out}  ${W}×${H}  ${cells.length} 張臉圖`);
} else {
  const [out, specFile] = args;
  if (!out || !specFile) { console.error("用法：node tools/render.mjs out.png spec.json"); process.exit(2); }
  const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));
  const bad = check();
  if (bad.length) console.error("部件檢查有問題：\n" + bad.join("\n"));
  const cells = specCells(spec), scale = spec.scale || 6, cols = spec.cols || 8, crop = spec.crop || [0, 0, 48, 48];
  const cw = crop[2] * scale, ch = crop[3] * scale, gap = 2;
  const W = cols * (cw + gap) + gap, H = Math.ceil(cells.length / cols) * (ch + gap) + gap;
  const { buf, put } = sheet(W, H, { scale, crop, bg: spec.bg });
  cells.forEach((cell, n) => put(draw(spec.base || {}, cell).data, gap + (n % cols) * (cw + gap), gap + Math.floor(n / cols) * (ch + gap)));
  fs.writeFileSync(out, png(W, H, buf));
  console.log(`${out}  ${W}×${H}  ${cells.length} 格`);
}
