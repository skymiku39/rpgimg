// M10：squash() 的連通分塊（d0f1c08 加的）花多少時間。那個版本太舊，跟現在差太多，直接比 git 版本看不出是這一段造成的，
// 所以用現在的程式，把那一段拿掉（bridgeLines() 之後就 return）當「加入前」，同一個程式裡交替跑。node m10-squash.mjs [輪數]
import { loadMaker, readDisk, readMaker } from "../../tools/maker.mjs";
const N = +(process.argv[2] || 300), src = readMaker(readDisk), line = "if (!mask || !mask.some(Boolean)) return;";
if (src.draw.split(line).length !== 2) throw new Error("squash() 的結構變了");
const ms = [loadMaker({ ...src, draw: src.draw.replace(line, "return;") }), loadMaker(src)], now = () => performance.now();
const prep = ms.map(m => m.run(`(part, heads, dir, walk) => { const idx = { ...state.part }; for (const [k, v] of Object.entries(part)) idx[k] = PARTS[k].items.findIndex(i => i.name === v);
  const s = { ...state, part: idx, heads, dir, walk, blink: 0, talk: 0 }, t = twoHeadRows(s), del = walk ? new Set([...t.del, t.bob]) : t.del, im = compose(walk ? { ...s, cut: del, bob: t.bob } : s), keep = im.data.slice();
  return { squash: () => { im.data.set(keep); squash(im, del); }, render: () => render(s) }; }`));
const med = a => a.sort((x, y) => x - y)[a.length >> 1], sum = {};
for (const [name, part] of Object.entries({ "沒有背後部位": {}, "天使翅膀": { wing: "天使翅膀" }, "妖精翅膀": { wing: "妖精翅膀" }, "貓尾＋禮服": { wing: "貓尾", suit: "禮服" }, "惡魔尾巴＋禮服": { wing: "惡魔尾巴", suit: "禮服" } })) for (const heads of [2.5, 2]) {
  const tot = { squash: [0, 0], render: [0, 0] };
  for (let dir = 0; dir < 8; dir++) for (const walk of [0, 1, 2]) {
    const ps = prep.map(p => p(part, heads, dir, walk));
    for (const what of ["squash", "render"]) { const t = [[], []];
      for (let n = -20; n < (what === "squash" ? N : N / 10); n++) for (const v of n & 1 ? [0, 1] : [1, 0]) { const a = now(); ps[v][what](); if (n >= 0) t[v].push(now() - a); }
      t.forEach((a, v) => tot[what][v] += med(a)); }
  }
  console.log(`${heads}  ${name}  每格 squash() ${(tot.squash[0] / 24).toFixed(3)} → ${(tot.squash[1] / 24).toFixed(3)} 毫秒；每格 render() ${(tot.render[0] / 24).toFixed(2)} → ${(tot.render[1] / 24).toFixed(2)} 毫秒（24 格的中位數平均，沒有分塊 → 有分塊）`);
}
