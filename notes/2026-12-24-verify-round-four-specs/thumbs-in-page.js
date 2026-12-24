// T62：在換裝頁的主控台執行（分頁要在前景），量換一個部件後縮圖全部重算完要多久。不會點下載。
// 每筆是「build 完／全部重算完（毫秒）／待重算張數」；all = true 時連畫面外的縮圖也一起強制畫。
window.measureThumbs = async (heads, key, all, from = 14, n = 6) => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const idle = async () => { while (thumbFix.size || thumbTimer) await wait(2); };
  state.heads = heads; refresh(); await idle();
  [...document.querySelectorAll("#panels h2")].find(h => h.textContent.startsWith(PARTS[key].label)).scrollIntoView();
  await wait(150); await idle();
  const out = [];
  for (let i = from; i < from + n; i++) {
    const t = performance.now();
    pickPart(key, i % PARTS[key].items.length); refresh();
    if (all) for (const f of [...thumbJobs.values()]) f();
    const built = performance.now() - t, count = thumbFix.size;
    await idle();
    out.push([built, performance.now() - t].map(Math.round).join("/") + "/" + count);
    await wait(80);
  }
  return out;
};
// 例：await measureThumbs(2.5, "top", false)；await measureThumbs(2, "bottom", true, 10)
