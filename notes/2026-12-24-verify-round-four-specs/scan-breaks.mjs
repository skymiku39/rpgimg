// 掃破圖的跡象，跟舊版比，只列「現在有、舊版沒有」的。node scan-breaks.mjs [舊版 ref] [parts|presets|legs]
//   浮空：八方連通分塊後，最大那塊以外的小塊（12 格以內）；凸刺：整段只有一列高、左右伸出兩格以上（上下都是空的）；洞：被角色圍住的背景（1–6 格）
import { maker } from "./lib.mjs";
const ms = [process.argv[2] || "6c94eed", null].map(maker), what = process.argv[3] || "presets", m = ms[1];
const q = s => JSON.parse(m.run(`JSON.stringify(${s})`)), items = k => q(`PARTS.${k}.items.map(i => i.name)`);
const cells = what === "presets" ? q("window.PRESETS.map(p => ({ name: p.name, part: p.part, col: p.col }))")
  : what === "legs" ? items("bottom").flatMap(bottom => ["收腰", "直筒", "寬肩"].flatMap(body => ["樂福鞋", "球鞋", "長靴", "赤腳"].map(shoes => ({ name: [bottom, body, shoes].join("＋"), part: { bottom, body, shoes, front: "清爽短髮", back: "無", socks: "無", top: "T恤" } }))))
  : Object.keys(q("state.part")).flatMap(k => items(k).map(n => ({ name: k + "/" + n, part: { [k]: n } })));
const scan = d => { const at = (x, y) => x >= 0 && x < 48 && y >= 0 && y < 48 && d[(y * 48 + x) * 4 + 3] > 0, out = [], blobs = (want, nb) => { const seen = new Set(), r = [];
    for (let j = 0; j < 2304; j++) { if (seen.has(j) || at(j % 48, (j / 48) | 0) !== want) continue; const b = [j]; seen.add(j);
      for (const k of b) for (const [dx, dy] of nb) { const x = k % 48 + dx, y = ((k / 48) | 0) + dy, t = y * 48 + x; if (x < 0 || y < 0 || x > 47 || y > 47 || seen.has(t) || at(x, y) !== want) continue; seen.add(t); b.push(t); } r.push(b); } return r; };
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [1, 1], [1, -1], [-1, 1], [-1, -1]], pos = b => `(${b[0] % 48},${(b[0] / 48) | 0})×${b.length}`;
  blobs(true, N8).sort((a, b) => b.length - a.length).slice(1).filter(b => b.length <= 12).forEach(b => out.push("浮空" + pos(b)));
  blobs(false, N4).filter(b => b.length <= 6 && b.every(j => j % 48 % 47 && j > 47 && j < 2256)).forEach(b => out.push("洞" + pos(b)));
  for (let y = 24; y < 47; y++) for (const s of [1, -1]) for (let x = 1; x < 47; x++) { if (!at(x, y) || at(x + s, y)) continue; let n = 0; while (at(x - s * n, y) && !at(x - s * n, y - 1) && !at(x - s * n, y + 1)) n++; if (n >= 2) out.push(`凸刺(${x},${y})×${n}`); }
  return out; };
const D = ["正面", "左前", "左", "左後", "背面", "右後", "右", "右前"]; let total = 0, hit = 0;
for (const c of cells) for (const heads of [3, 2.5, 2]) for (let dir = 0; dir < 8; dir++) for (const walk of [0, 1, 2]) { total++;
  const [a, b] = ms.map(v => scan(v.draw({}, { ...c, heads, dir, walk }).data)), kind = l => l.map(s => s.replace(/×.*/, "")), news = b.filter(s => !kind(a).includes(s.replace(/×.*/, "")));
  if (news.length) { hit++; console.log(`${c.name}  ${heads} ${D[dir]} ${["站", "走1", "走2"][walk]}  ${news.join(" ")}   舊版：${a.join(" ") || "無"}`); } }
console.log(`${total} 格，有新跡象 ${hit} 格`);
