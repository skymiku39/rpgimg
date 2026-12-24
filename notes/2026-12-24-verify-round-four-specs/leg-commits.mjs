import fs from "node:fs"; import { load } from "./lib.mjs";
import { png, sheet } from "../../tools/maker.mjs";
// 用法：對每個 commit 一列，每格一個搭配
const refs = ["6c94eed", "4c83338", "0bb8ab0", "c624397", "ed4062e", null], ms = refs.map(load);
const P = JSON.parse(ms[5].run("JSON.stringify(window.PRESETS)")), pr = n => { const p = P.find(q => q.name === n); return { part: p.part, col: p.col }; };
const cs = [...["盜賊", "商人", "武鬥家", "村民", "女武鬥家", "煉金術士"].map(n => ({ ...pr(n), heads: 2.5, dir: 1, walk: 2 })), ...["寬褲", "工作褲", "及膝短褲"].map(bottom => ({ part: { bottom, front: "清爽短髮", back: "無", top: "T恤", shoes: "球鞋", socks: "無" }, col: { bottom: "#e8d8a8" }, heads: 2.5, dir: 1, walk: 2 }))];
const scale = 9, crop = [10, 28, 26, 20], cw = 26 * scale + 3, ch = 20 * scale + 3, W = cs.length * cw, H = refs.length * ch, { buf, put } = sheet(W, H, { scale, crop });
ms.forEach((m, r) => cs.forEach((c, i) => put(m.draw({}, c).data, i * cw, r * ch)));
fs.writeFileSync(process.argv[2], png(W, H, buf)); console.log(W, H);
