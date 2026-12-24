// 放大圖：同一格上列 6c94eed、下列現在。用法：node C-zoom.mjs 輸出.png
import fs from "node:fs";
import { maker } from "./lib.mjs";
import { png, sheet } from "../../tools/maker.mjs";
const ms = [maker("6c94eed"), maker(null)], base = { front: "清爽短髮", back: "無" };
const gown = process.argv[3] || "沙漠長袍";
const cs = [
  ...[[0, 1], [0, 2], [4, 1], [4, 2]].map(([dir, walk]) => ({ part: { ...base, bottom: "吊帶短褲" }, dir, walk })),
  ...[[3, 1], [5, 1]].map(([dir, walk]) => ({ part: { ...base, suit: "沙漠長袍" }, dir, walk })),
  ...[[3, 1], [5, 1]].map(([dir, walk]) => ({ part: { ...base, shoes: "涼拖鞋" }, dir, walk })),
].map(c => ({ ...c, heads: 2.5 }));
for (const walk of [0, 1, 2]) for (const dir of [1, 3]) cs.push({ part: { ...base, suit: gown }, heads: 3, dir, walk });
const scale = 8, crop = [10, 20, 28, 28], cw = 28 * scale + 3, ch = 28 * scale + 3, n = 7, rows = Math.ceil(cs.length / n), W = n * cw, H = rows * 2 * ch, { buf, put } = sheet(W, H, { scale, crop });
ms.forEach((m, r) => cs.forEach((c, i) => put(m.draw({}, c).data, i % n * cw, (Math.floor(i / n) * 2 + r) * ch)));
fs.writeFileSync(process.argv[2], png(W, H, buf));
