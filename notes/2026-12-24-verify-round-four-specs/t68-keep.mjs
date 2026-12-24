// T68：外套優先後，上衣從外套開口露出的細節少了多少；外套的細節有沒有回來。node t68-keep.mjs [舊版 ref]
// 數抽列後、正面與左前看得到的配色格（G R r A W w）。只列有變的搭配。
import { maker } from "./lib.mjs";
const refs = [process.argv[2] || "6c94eed", null], ms = refs.map(maker);
const names = k => ms[1].run(`PARTS.${k}.items.map(i => i.name)`);
const tops = ms[1].run(`PARTS.top.items.filter(i => [2, 2.5].some(h => { const p = byHeads(i, h, "top"); return p && p.keep; })).map(i => i.name)`);
console.log("帶 keep 的上衣：" + tops.join("、"));
const count = `(s, key, dir, del) => { const im = compose({ ...s, dir, keepKeys: true }); let n = 0;
  for (let j = 0; j < 2304; j++) if (!del.includes((j / 48) | 0) && im.keys[j] === key && "GRrAWw".includes(im.ch[j]) && im.ch[j]) n++; return n; }`;
// 舊版的 compose() 沒有留字元，所以兩邊都用工作區疊好的圖，只換抽列
const cells = ms[1].run(count), rows = ms.map(m => m.run(`s => { const t = twoHeadRows(s); return [...t.del].sort((a, b) => a - b).join(",") + "/" + t.bob; }`));
let total = 0, changed = 0;
for (const heads of [2, 2.5]) for (const coat of names("coat").slice(1)) for (const top of tops) for (const bottom of ["長褲", "百褶裙"]) for (const body of ["直筒", "寬肩"]) {
  total++;
  const c = { heads, part: { coat, top, bottom, body, back: "無", front: "清爽短髮" } }, ss = ms.map(m => m.st(c)), r = rows.map((f, i) => f(ss[i]));
  if (r[0] === r[1]) continue;
  changed++;
  const v = (key, dir) => r.map(t => cells(ss[1], key, dir, t.split("/")[0].split(",").map(Number))).join("→");
  console.log(`${heads} ${coat}＋${top}＋${bottom}＋${body}  上衣 正${v("top", 0)} 左前${v("top", 1)} 右前${v("top", 7)}  外套 正${v("coat", 0)} 左前${v("coat", 1)}  抽列 ${r.join(" → ")}`);
}
console.log(`${total} 組，抽列有變 ${changed} 組`);
