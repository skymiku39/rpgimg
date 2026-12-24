# 文件同步：第三輪修正（2026-12-23）

分支 `docs/sync-round-three`，從 `main` 的 `6c94eed` 開。只改文件與兩個外掛檔的註解（`space-set.js`、`facing-shade.js`），沒有改程式行為。`HANDOFF.md`、`docs/HISTORY.md`、`notes/README.md` 沒動。

## 改了什麼

### `docs/ARCHITECTURE.md`

| 小節 | 補的內容 |
|---|---|
| 開頭、外掛檔案 | 外掛檔 86 → 87（`facing-shade.js`），載入順序最後四檔；其他數字重算後不變（293 個選項、138 件外掛部件、34 個預設角色、偏男 48、偏女 67） |
| 特殊規則 | `coatClip()` 對披巾 y27 以下不畫上衣、`armLine`、`slimHip`、`diagFix`、`lamps`、`mouthHand`、`meta.under`、`MASK_HAIR` 用函式的十一件、`slope()` 的三個參數、`"top"` 只剩斗笠 |
| 方向、斜向 | 手畫背面的清單、`W`／短 `A` 也會被換掉、`diagLegs()` 不重複加亮面 |
| 面向右 | `mirrorPart()` 對成對部件、`relight13()` 對 `4`、`facing-shade.js` 的清單、不要加的情況與限制 |
| 走路 | `hemRange()` 至少兩列與認下襬描邊、`stamp()` 下襬最後畫、`hemBob()` |
| 寬肩、兩頭半 | `noWide`；側面裙襬碰到左接縫時不撐 |
| 兩頭身 | `keep` 加價 20000、單獨給、負的列數、會擠掉別件細節、目前帶 `heads` 的清單；刪掉「騎士服只剩一條橫槓」 |
| 背後 | `flap`、`flapView()`、貓尾的 r 版 |
| 介面功能 | 縮圖空檔重算（`thumbPaint()`、`thumbRefine()`） |
| 外掛檔案 | `dropOnHair:"blob"`、`cloth-more.js`、`coat-fur.js`、`coat-captain.js`、條紋襪、龍角、髮簪、狐狸面具、花冠與頭紗、`mask-top.js` |

### `docs/KNOWN-ISSUES.md`

- 刪掉（已修）：T05 髮簪、T07、T43、T44、T45 蝴蝶結、T46、T47、T48、T50、T32 牛仔褲、U13、U16／U17、T33 舊的說法、T03、T53。
- 改寫成現況：U14、T49（只留兩件變少的）、T28、T29、T51、T52、U20（只剩大波浪）、縮圖。
- 新增：T54–T62（T60 分在「體型」與「衣服」兩處；T61 只寫下面確認過的），以及下面第一點那個還沒編號的問題。

### `CLAUDE.md`「新增部件」

- 第 6 步：背面會不見的不只腰帶，還有白色與短的配色；r 版寫在自己的檔案，近側亮的不要寫。
- 第 8 步：`keep` 可以單獨給、不要指定太多列。
- 第 9 步：`<script>` 放在 `facing-shade.js` 前面（原本寫 `tall.js` 前面）。

## notes 與程式不一致、合併後才看得出來的（請主對話處理）

1. **`facing-shade.js` 有三件在某個頭身沒生效**：太空衣、斗篷披巾的兩頭身側面，低馬尾的兩頭半三個方向（兩頭半是預設頭身）。這些 `heads` 版本自己帶 `hand`，不查 `VIEWS`。拿掉補正前後逐格比，這幾格 0 點不同，其他頭身 10–49 點不同。修法與試過的結果寫在 `docs/KNOWN-ISSUES.md`「面向右與左右」。建議在 `HANDOFF.md` 另開一項，或併進 U14。
2. **`keep` 的副作用比 notes 寫的大**（T62）：notes 寫「開襟衫配 POLO衫少一顆金釦」。在現在的 `main` 配長褲，兩頭身配 POLO衫、條紋衫兩顆都不見，配襯衫領帶剩一顆；兩頭半配 POLO衫也少一顆。第三輪之前都是兩顆。
3. 聖誕帽配主角刺頭剩的 1 格頭髮，兩頭半也有（notes 寫「應該也一樣，沒看」）。
4. T54（披肩露膚色）兩頭身也有。修法 `drape:true` 在兩頭身仍沒試。
5. T56 的清單可以再加：運動褲的側線、襯裙與兩件燈籠褲內衣的蕾絲（只從字元比對，沒看圖）。
6. T58 兩條褲管都有 3 格寬的亮面，不只右褲管；選「腿：分開」就沒有，所以是併攏時複製造成的。
7. T61 的動物睡衣臀部：第三輪收臀部後，報告寫的 (16, 35) 已經沒有描邊凸出；y37–38 仍比 y36、y39 寬一格。看不看得出來沒有放大判斷，沒有寫進 `KNOWN-ISSUES.md`。

`HANDOFF.md` 要更新的：

- 「現況」最後一句（`docs/KNOWN-ISSUES.md`、`docs/ARCHITECTURE.md` 第三輪還沒寫進去）可以拿掉；資料夾表的外掛檔數 86 → 87。
- 詳情欄 T35、P6、M3、T39 等指到 `KNOWN-ISSUES.md` 的節名都沒變，仍有效。

`notes/README.md` 還沒列這一份。`docs/HISTORY.md` 沒發現要改的地方（第三輪寫的 86 個外掛檔是 `docs/sync-round-two` 當時的數字）。

## 怎麼確認的

- 看程式：上面每個旗標、函式、參數都在 `main` 的 `maker/` 找到實作，行為照程式寫。
- 用 `tools/maker.mjs` 載入後列出來：部件數、`EXTRA`、`REDRAW`、`heads` 與 `keep`、`MASK_HAIR`、`armLine`／`flap`／`noWide` 等旗標在哪些部件、斜向褲子被 `hemRange()` 認到的列、披肩每列的膚色格數、背面規則換掉哪些字元。
- 看圖：髮簪、狐狸面具、嘴巴、五件背面、`keep` 的五件、太空衣與動物睡衣走路、翅膀、帽子、毛領大衣配六種後髮、披巾配蓬蓬裙、條紋襪、T54–T59 的現況。
- 照 notes 寫、沒有重做的：縮圖重算的時間、T49 換色掃描、U14 剩 64 組的判斷理由、裙襬混搭 1,883 格。文件裡有寫明出處。
- 舊文件裡第三輪沒動到的段落沒有重新檢查。

## 驗證

- `node tools/render.mjs --check`：`OK`。
- `node tools/render.mjs --compare origin/main`：390 組、28,080 格，0 格不同。
- 沒有開瀏覽器。
