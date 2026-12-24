// T68 的時間：兩個版本在同一個程式裡一輪一輪交替跑，免得機器忙閒不同影響比較。node t68-time.mjs [舊版 ref] [輪數]
// 完整行走圖＝八方向 × 三格 = 24 格，每輪先清掉 twoCache（沒有快取的最慢情況）；印平均、中位數、最短。
import { maker } from "./lib.mjs";
const N = +(process.argv[3] || 40), ms = [process.argv[2] || "6c94eed", null].map(maker), now = () => performance.now();
const fs = ms.map(m => m.run(`(now, s) => { twoCache.clear(); let t = now(); twoHeadRows(s); const a = now() - t;
  twoCache.clear(); t = now(); for (let d = 0; d < 8; d++) for (let w = 0; w < 3; w++) render({ ...s, dir: d, walk: w }); return [a, now() - t]; }`));
const stat = a => { a.sort((x, y) => x - y); return `${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)}／${a[a.length >> 1].toFixed(1)}／${a[0].toFixed(1)}`; };
const sets = { "預設角色（沒有外套）": {}, "開襟衫＋POLO衫": { coat: "開襟衫", top: "POLO衫", bottom: "長褲" }, "西裝外套＋襯衫領帶": { coat: "西裝外套", top: "襯衫領帶", bottom: "西裝褲" }, "船長大衣＋條紋衫": { coat: "船長大衣", top: "條紋衫", bottom: "長褲" }, "毛領大衣＋球衣＋格紋裙": { coat: "毛領大衣", top: "球衣", bottom: "格紋裙" } };
console.log("毫秒，平均／中位數／最短，舊版 → 現在");
for (const heads of [2.5, 2]) for (const [name, part] of Object.entries(sets)) {
  const ss = ms.map(m => m.st({ heads, part })), r = [[[], []], [[], []]];
  for (let n = -5; n < N; n++) for (const v of n & 1 ? [0, 1] : [1, 0]) { const [a, b] = fs[v](now, ss[v]); if (n >= 0) { r[v][0].push(a); r[v][1].push(b); } }
  console.log(`${heads}  ${name}  twoHeadRows ${stat(r[0][0])} → ${stat(r[1][0])}  整張 24 格 ${stat(r[0][1])} → ${stat(r[1][1])}`);
}
