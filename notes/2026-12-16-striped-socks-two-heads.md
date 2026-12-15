# 條紋過膝襪在兩頭身（2026-12-16）

分支 `fix/striped-socks-two-heads`。HANDOFF「已知問題」的條紋過膝襪：兩頭身站姿只剩一列一條，走路踏步多抽一列時襪口被抽掉。

## 做法

1. **部件依頭身比換圖（主程式 `byHeads()`）**：部件可以帶 `heads: { 頭身比: { y, rows, keep? } }`。`compose()` 的 `it()` 先依 `state.heads` 換掉 `y`、`rows`，再照原本的流程（鏡像、側面／斜向規則轉、寬肩、走路、抽列）。換過的版本名稱加「｜兩頭身」這類字尾（同 `topHem()` 的「｜hem」），`viewPart()` 等用名稱當鍵的快取不會混在一起。
   - 限制：換過的版本名稱不同，`VIEWS` 用名稱查不到手畫方向，所以只適合靠規則轉方向的部件（襪子、腿上的東西）。要給有手畫方向的衣服用，得另外讓 `handOf()` 認原本的名稱。
   - 換過的物件快取在 `headsCache`（WeakMap），同一件同一頭身比每次拿到同一個物件，`mirrorPart()` 的快取照常有效。
2. **不要抽的列（`keep`）**：換上的版本帶 `keep:[第幾列]`，`twoHeadRows()` 在正面看得到那件衣服（沒被裙子蓋住）時，抽那列加價 2000（同 `flare`）；踏步多抽的那列（`bob`）也照這個挑。`compose()` 只有在 `state.keepKeys` 時才把每格的圖層名稱留在 `img.keys`（只有 `twoHeadRows()` 的正面那張會帶），平常的輸出不多留記憶體。
3. **條紋過膝襪的兩頭身畫法**（`parts/socks-more.js`）：y34 襪口（keep）、y35–38 四列襪子色、y39 白、y40 襪子色。抽列挑「跟上下最像」的列，四列一樣的襪子色會先被抽；條紋放在不會被抽的 y39、y40。抽完站姿是「襪口、色、白、色」，走路是「襪口、白、色」。代價：兩頭身沒有 y34 那列皮膚（絕對領域）。

為什麼不只在抽列時保護：只加 `keep` 也能留住襪口，但原本的排法在 y34–38 五列裡放了皮膚、襪口、兩條白、一條色，抽掉三到四列後條紋一定剩一列一條或斷掉；要讓條紋讀得出來，得把條紋移到不抽的列，這需要換圖。兩者一起用。

## 參考

- Universal LPC Spritesheet Character Generator（https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator）：每件衣服對每種體型各指一張圖，沒有的用預設。借鏡成「一個欄位、沒帶就照舊」。
- LPC character bases（https://opengameart.org/content/lpc-character-bases）：兒童體型的位置跟其他體型不同，衣服要另外畫。
- Slynyrd Pixelblog 55（https://slynyrd.com/blog/2025/3/24/pixelblog-55-top-down-character-animation）：小尺寸、比例壓縮的俯視角色，走路主要靠頭的起伏。借鏡：下沉照樣抽腿，能辨認的特徵放在不會被抽的位置。

## 驗證

- `node tools/render.mjs --check`：OK。
- 對照圖（暫存區，不進版控）：修改前 `before2.png`、修改後 `after2.png`（百褶裙、短褲、深色襪配深藍配色；兩頭身、兩頭半、三頭身；正面、左前、左、背面 × 站、走兩步）。
- 逐格比對：見回報（每個部位的每個選項、10 種襪子 × 9 種下身，三種頭身 × 8 方向 × 3 走路格）。

## 還留著的

- 兩頭身沒有絕對領域那列皮膚。
- 抬腳那隻由走路規則上移兩格，條紋在抬起的腳上位置不同（斜向、側面走路時白條有時只剩一格寬）。
- 其他襪子（條紋襪、及膝襪等）沒有帶兩頭身畫法；抽查見回報。
