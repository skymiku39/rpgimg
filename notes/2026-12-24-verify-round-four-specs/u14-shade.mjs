// U14：facing-shade.js 補過的部件配寬肩，逐列比「亮面 1 的平均 x − 暗面 3 的平均 x」（畫面座標，已含翻轉），負的＝亮在左＝對。
// 每列只算同時有 1 和 3 的，再平均。印面向右（7 6 5）與對應的面向左（1 2 3），站／走1／走2。只印有 1、3 的方向。
import { maker } from "./lib.mjs";
const m = maker(null), f = m.run(`(s, key) => { const im = compose({ ...s, keepKeys: true }), flip = DIRS[s.dir].flip; let sum = 0, n = 0;
  for (let y = 0; y < 48; y++) { const a = [], b = []; for (let x = 0; x < 48; x++) { const j = y * 48 + x; if (im.keys[j] !== key) continue; const X = flip ? 47 - x : x; if (im.ch[j] === "1") a.push(X); if (im.ch[j] === "3") b.push(X); }
    if (a.length && b.length) { const v = q => q.reduce((p, c) => p + c, 0) / q.length; sum += v(a) - v(b); n++; } }
  return n ? (sum / n).toFixed(1) + "(" + n + ")" : "-"; }`);
const U = [["coat", "船長大衣"], ["coat", "吸血鬼斗篷"], ["coat", "斗篷披巾"], ["coat", "長圍巾"], ["suit", "太空衣"], ["shoes", "分趾鞋"], ["acc", "棒球帽"], ["acc", "貝雷帽"], ["acc", "垂耳兔耳"], ["acc", "狗耳"], ["back", "低馬尾"], ["front", "斜瀏海"], ["front", "遮單眼"]];
for (const [k, name] of U) for (const heads of [3, 2.5, 2]) console.log(name, heads, [7, 1, 6, 2, 5, 3].map(dir => dir + ":" + [0, 1, 2].map(walk => f(m.st({ heads, dir, walk, part: { front: "清爽短髮", back: "無", body: "寬肩", bottom: "長褲", [k]: name } }), k)).join("/")).join("  "));
