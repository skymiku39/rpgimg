// 改動前後的畫面比對：修一個部件時，看有沒有連帶改到別的部件、頭身或方向。由 render.mjs 的 --compare 呼叫。
//
//   node tools/render.mjs --compare HEAD                        工作區還沒 commit 的修改改到哪些畫面
//   node tools/render.mjs --compare origin/main                 整個分支改到哪些畫面
//   node tools/render.mjs --compare origin/main --out 資料夾    另外輸出「改動前｜改動後」並排圖 compare-001.png… 與圖例 legend.txt
//   node tools/render.mjs --compare HEAD --spec spec.json       改成只比 spec 列的搭配（cells、grid、base 的格式見 render.mjs 開頭；
//                                                               scale、crop、bg 用在 --out 的圖上）
//   --fail-on-diff                                              有格子不同就回 1（預設有不同也回 0）
//
// 預設範圍：每個部位的每個部件單獨換上（其餘用工作區的預設角色）與每個預設角色（window.PRESETS），
// × 三頭身、兩頭半、兩頭身 × 八方向 × 站立與走路兩步。只在其中一邊有的列為新增、移除，不比。
// 「改動前」直接從 git 讀進記憶體，不 checkout、不寫暫存檔，工作區不會被動到。
// 結束碼：0 比完了；1 有不同（只有 --fail-on-diff）；2 執行失敗，或工作區這邊有格子畫到一半丟例外。
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import zlib from "node:zlib";
import { loadMaker, pageError, png, readDisk, readMaker, root, sheet, specCells } from "./maker.mjs";

const HEADS = [[3, "三頭身"], [2.5, "兩頭半"], [2, "兩頭身"]], WALKS = ["站立", "走1", "走2"];
const FRAMES = HEADS.flatMap(([heads]) => [0, 1, 2, 3, 4, 5, 6, 7].flatMap(dir => [0, 1, 2].map(walk => ({ heads, dir, walk }))));

/* ---------- worker：一次比一組（一個部件或一個角色的所有格子） ---------- */

// 兩張圖不同的像素數與範圍；全透明的像素不管底下的 RGB
function diffOf(a, b) {
  let n = 0, x0 = 48, y0 = 48, x1 = -1, y1 = -1;
  for (let i = 0; i < 48 * 48; i++) {
    const p = i * 4;
    if (!a[p + 3] && !b[p + 3]) continue;
    if (a[p] === b[p] && a[p + 1] === b[p + 1] && a[p + 2] === b[p + 2] && a[p + 3] === b[p + 3]) continue;
    const x = i % 48, y = (i - x) / 48;
    n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  return n ? { n, box: [x0, y0, x1, y1] } : null;
}

function work() {
  const { before, after, plain, images } = workerData;
  const sides = [["改動前", loadMaker(before)], ["工作區", loadMaker(after)]], plainCache = [];
  parentPort.on("message", job => {
    const diffs = [], errors = [];
    let hidden = !!job.part;                                   // 部件換上去跟預設角色一模一樣：被別的衣服蓋住，等於沒比到
    job.frames.forEach((frame, i) => {
      const [a, b] = sides.map(([side, m], s) => {
        try { return m.draw(job.bases[s], frame).data; }
        catch (e) { errors.push({ i, side, msg: String(e?.message ?? e) }); return null; }
      });
      if (!a || !b) { hidden = false; return; }
      const d = diffOf(a, b);
      if (d) diffs.push({ i, ...d, ...(images && { a: zlib.deflateSync(a), b: zlib.deflateSync(b) }) });
      if (hidden && (d || diffOf(b, plainCache[i] ??= sides[1][1].draw(plain, frame).data))) hidden = false;
    });
    parentPort.postMessage({ diffs, errors, hidden });
  });
}

function runJobs(jobs, data) {
  const results = [];
  let next = 0;
  const one = () => new Promise((resolve, reject) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: data });
    let cur;
    const feed = () => { cur = next++; if (cur < jobs.length) w.postMessage(jobs[cur]); else w.terminate().then(resolve); };
    w.on("message", r => { results[cur] = r; feed(); });
    w.on("error", reject);
    feed();
  });
  const n = Math.max(1, Math.min(8, os.availableParallelism() - 1, jobs.length));
  return Promise.all(Array.from({ length: n }, one)).then(() => results);
}

/* ---------- 讀某個 git ref 的 maker/ ---------- */

function git(args, input) {
  const r = spawnSync("git", ["-C", root, ...args], { input, maxBuffer: 1 << 30 });
  if (r.error) throw new Error("執行 git 失敗：" + r.error.message);
  if (r.status) throw new Error("git " + args[0] + " 失敗：" + r.stderr.toString().trim());
  return r.stdout;
}

const readRef = sha => names => {
  if (!names.length) return [];
  const out = git(["cat-file", "--batch"], names.map(n => `${sha}:./maker/${n}\n`).join(""));
  let p = 0;
  return names.map(() => {
    const eol = out.indexOf(10, p), head = out.toString("utf8", p, eol);
    p = eol + 1;
    if (!/ blob \d+$/.test(head)) return null;                 // 「… missing」
    const size = +head.slice(head.lastIndexOf(" ") + 1), text = out.toString("utf8", p, p + size);
    p += size + 1;
    return text;
  });
};

/* ---------- 要比哪些格 ---------- */

// 一份 maker 的部件名稱、預設角色與預設的 state（部件換成名稱，兩邊的索引可能對不上）
const infoOf = m => JSON.parse(m.run(`JSON.stringify({
  parts: Object.fromEntries(Object.entries(PARTS).map(([k, P]) => [k, { label: P.label, names: P.items.map(it => it.name) }])),
  state: { part: Object.fromEntries(Object.entries(state.part).map(([k, i]) => [k, PARTS[k].items[i].name])), col: state.col, heads: state.heads },
  presets: (window.PRESETS || []).map(p => ({ name: p.name, part: p.part || {}, col: p.col || {} })),
  dirs: DIRS.map(d => d.name),
})`));

const has = (info, k, name) => !!info.parts[k] && info.parts[k].names.includes(name);
const only = (part, info) => Object.fromEntries(Object.entries(part).filter(([k, name]) => has(info, k, name)));   // 舊版沒有的部位、預設部件就用它自己的預設

function defaultJobs(infos) {
  const [before, after] = infos, jobs = [], added = [], removed = [];
  const either = (inBefore, inAfter, title, job) => { if (inBefore && inAfter) jobs.push({ title, frames: FRAMES, ...job() }); else (inAfter ? added : removed).push(title); };
  for (const k of new Set([...Object.keys(after.parts), ...Object.keys(before.parts)])) {
    const names = infos.map(f => f.parts[k]?.names || []), label = `${(after.parts[k] || before.parts[k]).label}（${k}）`;
    for (const name of new Set([...names[1], ...names[0]])) either(names[0].includes(name), names[1].includes(name), `${label}｜${name}`, () => ({
      part: name !== after.state.part[k],
      bases: infos.map(f => ({ part: { ...only(after.state.part, f), [k]: name }, col: after.state.col })),
    }));
  }
  const presets = infos.map(f => new Map(f.presets.map(p => [p.name, p])));
  for (const name of new Set([...presets[1].keys(), ...presets[0].keys()])) either(presets[0].has(name), presets[1].has(name), `預設角色｜${name}`, () => {
    const bases = presets.map(m => ({ part: m.get(name).part, col: m.get(name).col }));   // 角色用各自那一版的設定
    const changed = ["part", "col"].flatMap(f => [...new Set([...Object.keys(bases[0][f]), ...Object.keys(bases[1][f])])].filter(k => bases[0][f][k] !== bases[1][f][k]).map(k => `${f}.${k}`));
    return { bases, note: changed.length ? `（角色的設定有改：${changed.join("、")}）` : "" };
  });
  return { jobs, added, removed };
}

function specJobs(spec, infos) {
  const [before, after] = infos, base = spec.base || {}, groups = new Map(), jobs = [], added = [], removed = [];
  for (const cell of specCells(spec)) {
    const own = {}, part = {};
    for (const [from, to] of [[base.part, part], [cell.part, part], [cell.part, own]]) for (const [k, v] of Object.entries(from || {})) {
      const name = typeof v === "number" ? after.parts[k]?.names[v] : v;   // 索引照工作區的清單換成名稱
      if (!infos.some(f => has(f, k, name))) throw new Error(`spec 的部件兩邊都沒有：${k}/${v}`);
      to[k] = name;
    }
    const gap = !!(cell.gap ?? base.gap), col = { ...base.col, ...cell.col }, key = JSON.stringify([part, col, gap]);
    if (!groups.has(key)) {
      const desc = [...Object.entries(own), ...Object.entries(cell.col || {}), ...(gap ? [["gap", "有"]] : [])].map(([k, v]) => `${k} ${v}`).join("、");
      groups.set(key, { title: `搭配｜第 ${groups.size + 1} 組 ${desc || "（base）"}`, part, frames: new Map(),
        bases: infos.map(f => ({ part: { ...only(after.state.part, f), ...part }, col: { ...after.state.col, ...col }, gap })) });
    }
    const f = { heads: cell.heads || base.heads || after.state.heads, dir: cell.dir || 0, walk: cell.walk || 0, blink: cell.blink || 0, talk: cell.talk || 0 };
    groups.get(key).frames.set(JSON.stringify(f), f);          // 重複的格子只算一次
  }
  for (const { title, part, frames, bases } of groups.values()) {
    const [inBefore, inAfter] = infos.map(f => Object.entries(part).every(([k, name]) => has(f, k, name)));
    if (inBefore && inAfter) jobs.push({ title, frames: [...frames.values()], bases });
    else if (inBefore) removed.push(title);
    else if (inAfter) added.push(title);
    else throw new Error("spec 的這組沒有一邊湊得齊部件：" + title);
  }
  return { jobs, added, removed };
}

/* ---------- 摘要與並排圖 ---------- */

const headsName = h => HEADS.find(([v]) => v === h)?.[1] || h + " 頭身";
const poseName = f => WALKS[f.walk] + (f.blink ? "眨眼" + f.blink : "") + (f.talk ? "說話" + f.talk : "");

// 把一組裡的某些格子壓成一句，例如「三頭身、兩頭半 左、右（走1、走2）；兩頭身 全部」
function describe(frames, picked, dirs) {
  const byDesc = new Map();
  for (const h of new Set(frames.map(f => f.heads))) {
    const all = frames.filter(f => f.heads === h), hit = all.filter(f => picked.has(f));
    if (!hit.length) continue;
    const bySet = new Map();
    for (const d of new Set(hit.map(f => f.dir))) {
      const mine = hit.filter(f => f.dir === d), key = mine.length === all.filter(f => f.dir === d).length ? "" : `（${mine.map(poseName).join("、")}）`;
      bySet.set(key, [...(bySet.get(key) || []), d]);
    }
    const desc = hit.length === all.length ? "全部" : [...bySet].map(([key, ds]) => (ds.length === dirs.length ? "八方向" : ds.map(d => dirs[d]).join("、")) + key).join("，");
    byDesc.set(desc, [...(byDesc.get(desc) || []), headsName(h)]);
  }
  return [...byDesc].map(([desc, hs]) => hs.join("、") + " " + desc).join("；");
}

const PAIR_COLS = 4, PAIR_ROWS = 6, OLD_OUTPUT = /^(compare-\d+\.png|legend\.txt)$/;
function writeSheets(dir, cells, style, dirs) {
  const { scale = 6, crop = [0, 0, 48, 48] } = style, cw = crop[2] * scale, ch = crop[3] * scale, mid = 2, gap = 14, per = PAIR_COLS * PAIR_ROWS;
  const legend = ["每一組左邊是改動前、右邊是改動後；「列-組」從左上角的 1-1 數起。範圍是 48×48 畫布上的座標。"];
  for (let s = 0; s * per < cells.length; s++) {
    const page = cells.slice(s * per, (s + 1) * per), cols = Math.min(PAIR_COLS, page.length);
    const W = cols * (cw * 2 + mid + gap) + gap, H = Math.ceil(page.length / PAIR_COLS) * (ch + gap) + gap, { buf, put } = sheet(W, H, style);
    const file = `compare-${String(s + 1).padStart(3, "0")}.png`;
    legend.push("", file);
    page.forEach(({ title, frame, d }, n) => {
      const c = n % PAIR_COLS, r = Math.floor(n / PAIR_COLS), ox = gap + c * (cw * 2 + mid + gap), oy = gap + r * (ch + gap), [x0, y0, x1, y1] = d.box;
      put(zlib.inflateSync(d.a), ox, oy);
      put(zlib.inflateSync(d.b), ox + cw + mid, oy);
      legend.push(`  ${r + 1}-${c + 1}  ${title}  ${headsName(frame.heads)} ${dirs[frame.dir]} ${poseName(frame)}  ${d.n} 點，x ${x0}–${x1}、y ${y0}–${y1}`);
    });
    fs.writeFileSync(path.join(dir, file), png(W, H, buf));
  }
  fs.writeFileSync(path.join(dir, "legend.txt"), legend.join("\n") + "\n");
  return Math.ceil(cells.length / per);
}

/* ---------- 指令 ---------- */

const USAGE = "用法：node tools/render.mjs --compare <git ref> [--spec spec.json] [--out 資料夾] [--fail-on-diff]";

function parseArgs(args) {
  const opt = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--fail-on-diff") opt.fail = true;
    else if ((a === "--spec" || a === "--out") && args[i + 1] && !args[i + 1].startsWith("--")) opt[a.slice(2)] = args[++i];
    else if (!a.startsWith("-") && !opt.ref) opt.ref = a;
    else return null;
  }
  return opt.ref ? opt : null;
}

async function compare(opt) {
  const t0 = Date.now(), spec = opt.spec ? JSON.parse(fs.readFileSync(opt.spec, "utf8")) : null;
  if (opt.out && fs.existsSync(opt.out) && fs.readdirSync(opt.out).some(f => OLD_OUTPUT.test(f))) throw new Error(`${opt.out} 裡已經有上次的比對圖，換一個資料夾或先清掉（免得新舊混在一起）`);
  const sha = git(["rev-parse", "--verify", "--end-of-options", opt.ref + "^{commit}"]).toString().trim();
  const names = [`改動前（${opt.ref}）`, "工作區"], srcs = [readRef(sha), readDisk].map((read, s) => {
    try { return readMaker(read); } catch (e) { throw new Error(names[s] + "：" + e.message); }
  });
  srcs.forEach((src, s) => {
    const broken = pageError(src);
    if (broken && s) throw new Error(names[s] + broken);
    if (broken) console.log(names[s] + broken);
    for (const f of src.missing) console.log(names[s] + "缺少 " + f);
  });
  const infos = srcs.map((src, s) => { try { return infoOf(loadMaker(src)); } catch (e) { throw new Error(names[s] + "載入失敗：" + (e?.message ?? e)); } });
  const dirs = infos[1].dirs, { jobs, added, removed } = spec ? specJobs(spec, infos) : defaultJobs(infos);
  const results = await runJobs(jobs, { before: srcs[0], after: srcs[1], plain: { part: infos[1].state.part, col: infos[1].state.col }, images: !!opt.out });

  const total = jobs.reduce((n, j) => n + j.frames.length, 0), changed = results.reduce((n, r) => n + r.diffs.length, 0);
  console.log(`比對 ${opt.ref}（${sha.slice(0, 7)}）→ 工作區：${jobs.length} 組、${total} 格，${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
  const stateDiff = ["part", "col"].flatMap(f => Object.keys(infos[1].state[f]).filter(k => infos[0].state[f][k] !== infos[1].state[f][k]).map(k => `${f}.${k} ${infos[0].state[f][k] ?? "（沒有）"} → ${infos[1].state[f][k]}`));
  if (stateDiff.length) console.log("預設的 state 有改（兩邊都照工作區的比）：" + stateDiff.join("、"));
  const list = (what, titles, why) => {
    if (!titles.length) return;
    const by = new Map();
    for (const t of titles) { const i = t.indexOf("｜"), k = t.slice(0, i); by.set(k, [...(by.get(k) || []), t.slice(i + 1)]); }
    console.log(`${what} ${titles.length} 項（${why}）：` + [...by].map(([k, v]) => k + " " + v.join("、")).join("；"));
  };
  list("新增", added, "只有工作區有，沒比");
  list("移除", removed, "只有改動前有，沒比");
  if (!changed) console.log("沒有不同：0 格。");
  else {
    console.log(`不同 ${changed} 格，在 ${results.filter(r => r.diffs.length).length} 組裡：`);
    let head = "";
    jobs.forEach((job, j) => {
      const { diffs } = results[j], i = job.title.indexOf("｜");
      if (!diffs.length) return;
      if (job.title.slice(0, i) !== head) console.log((head = job.title.slice(0, i)));
      const picked = new Set(diffs.map(d => job.frames[d.i]));
      console.log(`  ${job.title.slice(i + 1)}  ${diffs.length}/${job.frames.length} 格，每格最多 ${Math.max(...diffs.map(d => d.n))} 點：${describe(job.frames, picked, dirs)}${job.note || ""}`);
    });
  }
  list("看不到", jobs.filter((_, j) => results[j].hidden).map(j => j.title), "換上去跟預設角色一模一樣，等於沒比到；要比就用 --spec 換一套衣服或髮型");

  const errors = new Map();                                    // 同一組、同一邊、同一個訊息的併成一行
  jobs.forEach((job, j) => { for (const e of results[j].errors) { const k = JSON.stringify([j, e.side, e.msg]); errors.set(k, [...(errors.get(k) || []), job.frames[e.i]]); } });
  if (errors.size) {
    console.log("畫的時候丟例外（這些格沒比）：");
    for (const [k, frames] of errors) { const [j, side, msg] = JSON.parse(k); console.log(`  ${side}  ${jobs[j].title}  ${describe(jobs[j].frames, new Set(frames), dirs)}：${msg}`); }
  }
  if (opt.out && changed) {
    fs.mkdirSync(opt.out, { recursive: true });
    const cells = jobs.flatMap((job, j) => results[j].diffs.map(d => ({ title: job.title, frame: job.frames[d.i], d })));
    console.log(`並排圖 ${writeSheets(opt.out, cells, spec || {}, dirs)} 張與圖例 legend.txt 在 ${opt.out}`);
  }
  if (results.some(r => r.errors.some(e => e.side === "工作區"))) return 2;
  return opt.fail && changed ? 1 : 0;
}

export async function compareCli(args) {
  const opt = parseArgs(args);
  let code = 2;
  if (!opt) console.error(USAGE);
  else try { code = await compare(opt); } catch (e) { console.error("比對失敗：" + (e?.message ?? e)); }
  await new Promise(done => process.stdout.write("", done));   // 呼叫端接著 process.exit()，等接到管線的輸出寫完
  return code;
}

if (!isMainThread) work();
