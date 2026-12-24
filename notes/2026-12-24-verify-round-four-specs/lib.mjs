// 這個資料夾的量測腳本共用：載入某個 git 版本的 maker/（不 checkout），或工作區的。
import { spawnSync } from "node:child_process";
import { loadMaker, readDisk, readMaker, root } from "../../tools/maker.mjs";
export const git = (...a) => { const r = spawnSync("git", ["-C", root, ...a], { maxBuffer: 1 << 28, encoding: "utf8" }); return r.status ? null : r.stdout; };
export const load = ref => loadMaker(readMaker(ref ? names => names.map(n => git("show", `${ref}:maker/${n}`)) : readDisk));
// 名稱換成索引，補上預設值，回傳可以直接給 render()／twoHeadRows() 的 state
export const maker = ref => { const m = load(ref); m.st = m.run(`(c => { const part = { ...state.part }; for (const [k, v] of Object.entries(c.part || {})) { part[k] = PARTS[k].items.findIndex(i => i.name === v); if (part[k] < 0) throw new Error(k + "/" + v); } return { ...state, dir: 0, walk: 0, blink: 0, talk: 0, ...c, part, col: { ...state.col, ...(c.col || {}) } }; })`); return m; };
