// render.mjs（出圖、檢查）與 compare.mjs（改動前後比對）共用：載入 maker/、畫一格、寫 PNG。
// 每次 loadMaker() 都開一個新的 vm context，所以同一個程式可以同時載入兩份 maker（例如某個 git ref 與工作區）。
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

export const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const maker = path.join(root, "maker");

// 讀取函式：吃一串 maker/ 底下的相對路徑，回傳每個檔案的內容，沒有的是 null
export const readDisk = names => names.map(n => { const f = path.join(maker, n); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null; });

// 把一份 maker 需要的原始碼讀進來，還不執行。回傳純資料，可以直接傳給 worker。
export function readMaker(read) {
  const [html] = read(["index.html"]);
  if (html === null) throw new Error("找不到 maker/index.html");
  const start = html.lastIndexOf("<script>") + "<script>".length;
  const end = html.indexOf("/* ---------- 介面 ---------- */");
  if (end < 0) throw new Error("找不到「介面」標記，index.html 的結構變了");
  const stateSrc = html.slice(end).match(/const state = \{[\s\S]*?\n\};/);
  if (!stateSrc) throw new Error("找不到預設的 state");
  const names = [...html.matchAll(/<script src="(parts\/[^"]+)"><\/script>/g)].map(m => m[1]);
  const srcs = read(names);
  return {
    plugins: names.map((name, i) => ({ name, src: srcs[i] })).filter(p => p.src !== null),
    missing: names.filter((_, i) => srcs[i] === null),
    draw: html.slice(start, end) + "\n" + stateSrc[0],         // 「介面」標記之前的程式，加上預設的 state
    page: html.slice(start, html.indexOf("</script>", start)),
  };
}

// loadMaker() 只執行「介面」標記之前的程式，介面段的錯誤（例如和繪圖段同名的頂層變數）會漏掉。
// 瀏覽器裡外掛檔案和主程式共用同一個頂層範圍，所以把它們接成一段整個編譯一次，不執行。沒問題回傳 null。
export function pageError(src) {
  try { new vm.Script([...src.plugins.map(p => p.src), src.page].join("\n;\n"), { filename: "index.html（整頁）" }); return null; }
  catch (e) { return "整頁編譯失敗，瀏覽器裡會整段不執行：" + e.message; }
}

class ImageData { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } }

export function loadMaker(src) {
  const ctx = vm.createContext({ console, ImageData });
  ctx.window = ctx;
  vm.runInContext("var EXTRA = []; var VIEWS = {}; var REDRAW = {};", ctx);
  for (const p of src.plugins) vm.runInContext(p.src, ctx, { filename: path.join(maker, p.name) });
  vm.runInContext(src.draw, ctx, { filename: "index.html" });
  const run = code => vm.runInContext(code, ctx);
  const draw = run(`(__base, __cell) => {
    const idx = (k, v) => { if (typeof v === "number") return v; const i = PARTS[k].items.findIndex(it => it.name === v); if (i < 0) throw new Error("找不到部件 " + k + "/" + v); return i; };
    const part = { ...state.part }, raw = { ...(__base.part || {}), ...(__cell.part || {}) };
    for (const k of Object.keys(raw)) part[k] = idx(k, raw[k]);
    return render({ part, col: { ...state.col, ...(__base.col || {}), ...(__cell.col || {}) }, dir: __cell.dir || 0, walk: __cell.walk || 0, blink: __cell.blink || 0, talk: __cell.talk || 0, heads: __cell.heads || __base.heads || state.heads, gap: !!(__cell.gap ?? __base.gap) });
  }`);
  return { ctx, run, draw };                                   // draw(base, cell)：畫一格，回傳 48×48 的 ImageData（base、cell 的格式見 render.mjs 開頭的 spec）
}

// spec 的 cells 加上 grid 展開的格子
export function specCells(spec) {
  const cells = [...(spec.cells || [])];
  if (spec.grid) for (const row of spec.grid.rows) for (const dir of spec.grid.dirs || [0]) for (const walk of spec.grid.walks || [0]) cells.push({ ...row, dir, walk });
  return cells;
}

// 總覽圖的畫布：深灰底，put() 把一格 48×48 的圖裁切、放大後貼在 (ox, oy)
export function sheet(W, H, { scale = 6, crop = [0, 0, 48, 48], bg = "#789f82" }) {
  const bgc = bg ? [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16)).concat(255) : [0, 0, 0, 0];
  const cw = crop[2] * scale, ch = crop[3] * scale;
  const buf = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) buf.set([40, 40, 48, 255], i * 4);
  const put = (data, ox, oy) => {
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const sx = crop[0] + Math.floor(x / scale), sy = crop[1] + Math.floor(y / scale), si = (sy * 48 + sx) * 4;
      const px = data[si + 3] ? [data[si], data[si + 1], data[si + 2], 255] : bgc;
      buf.set(px, ((oy + y) * W + ox + x) * 4);
    }
  };
  return { buf, put };
}

const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(w, h, rgba) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
