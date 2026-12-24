// 產生這個資料夾的 spec（*.json）。node make-specs.mjs；之後 node tools/render.mjs out.png <spec>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "./lib.mjs";
const dir = path.dirname(fileURLToPath(import.meta.url)), m = load(null);
const save = (name, s) => fs.writeFileSync(path.join(dir, name + ".json"), JSON.stringify(s));
const H = [[3, "3"], [2.5, "25"], [2, "2"]], hair = { front: "清爽短髮", back: "無" };
// A：T68 外套 × 帶 keep 的上衣。每列一件外套，六件上衣 ×（正面、左前、右前）
const coats = JSON.parse(m.run(`JSON.stringify(PARTS.coat.items.map(i => i.name).slice(1))`)), tops = ["T恤", "條紋衫", "襯衫領帶", "西裝制服", "POLO衫", "球衣"];
for (const [h, n] of H.slice(1)) for (let p = 0; p < 2; p++) save(`A-coat-${n}-${p + 1}`, { scale: 4, crop: [10, 18, 28, 30], cols: 18, base: { heads: h, part: { ...hair, bottom: "長褲" } }, cells: coats.slice(p * 10, p * 10 + 10).flatMap(coat => tops.flatMap(top => [0, 1, 7].map(dir => ({ part: { coat, top }, dir })))) });
// B：T69 褲子 × 體型 × 頭身，正面、背面，站與走兩格。淺色褲子才看得出胯下
const pants = ["短褲", "長褲", "燈籠褲", "七分褲", "寬褲", "運動褲", "吊帶短褲"], suits = ["吊帶褲", "睡衣", "運動套裝"];
const wear = [...pants.map(bottom => ({ part: { bottom } })), ...suits.map(suit => ({ part: { suit } }))], light = { bottom: "#e8d8a8", suit: "#e8d8a8", top: "#5a78b0" };
for (const [h, n] of H) for (const gap of [false, true]) save(`B-crotch-${n}${gap ? "-gap" : ""}`, { scale: 4, crop: [8, 24, 32, 24], cols: 18, base: { heads: h, gap, col: light, part: { ...hair, top: "T恤", socks: "無", shoes: "球鞋" } },
  cells: wear.flatMap(w => ["收腰", "直筒", "寬肩"].flatMap(body => [0, 4].flatMap(dir => [0, 1, 2].map(walk => ({ part: { ...w.part, body }, dir, walk }))))) });
save("B-wide-25", { scale: 5, crop: [8, 14, 32, 34], cols: 12, base: { heads: 2.5, col: light, part: { ...hair, top: "T恤", bottom: "寬褲", shoes: "球鞋" } }, cells: ["收腰", "直筒", "寬肩"].flatMap(body => [0, 1, 2, 3, 4, 5, 6, 7].flatMap(dir => [0, 1, 2].map(walk => ({ part: { body }, dir, walk })))) });
// D：U14 補過明暗的部件配寬肩。上排面向右（5 6 7），接著對應的面向左（3 2 1）
const U = [{ coat: "船長大衣" }, { coat: "吸血鬼斗篷" }, { coat: "斗篷披巾" }, { coat: "長圍巾" }, { suit: "太空衣" }, { shoes: "分趾鞋" }, { acc: "棒球帽" }, { acc: "貝雷帽" }, { acc: "垂耳兔耳" }, { acc: "狗耳" }, { back: "低馬尾" }, { front: "斜瀏海" }, { front: "遮單眼" }, { wing: "貓尾" }];
for (const [h, n] of H) for (let p = 0; p < 2; p++) save(`D-shade-${n}-${p + 1}`, { scale: 3, crop: [2, 0, 44, 48], cols: 18, base: { heads: h, part: { ...hair, body: "寬肩", bottom: "長褲" }, col: { hair: "#a8744a" } }, cells: U.slice(p * 7, p * 7 + 7).flatMap(part => [7, 1, 6, 2, 5, 3].flatMap(dir => [0, 1, 2].map(walk => ({ part, dir, walk })))) });
// F：34 個預設角色 × 頭身 × 八方向 × 三格。每張 3 個角色，每個角色一列 24 格
const presets = JSON.parse(m.run(`JSON.stringify(window.PRESETS.map(p => ({ name: p.name, part: p.part, col: p.col })))`));
for (const [h, n] of H) for (let p = 0; p * 6 < presets.length; p++) save(`F-preset-${n}-${p + 1}`, { scale: 3, cols: 12, crop: [2, 0, 44, 48], base: { heads: h }, cells: presets.slice(p * 6, p * 6 + 6).flatMap(({ part, col }) => [0, 1, 2, 3, 4, 5, 6, 7].flatMap(dir => [0, 1, 2].map(walk => ({ part, col, dir, walk })))) });
console.log(presets.map((p, i) => i + " " + p.name).join("、"));
