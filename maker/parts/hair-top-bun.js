/* 包包頭（2026-12-09）：單一個大髮髻綁在頭頂偏後，底部一圈髮圈。
   參考：
   - LPC Expanded Xlong Hair 的 High Bun（https://opengameart.org/content/lpc-expanded-xlong-hair）：
     髮髻是頭頂上另外一顆圓，正面只露出頭頂上方那截，背面整顆都看得到、底下接髮圈。
   - [LPC] Hair（https://opengameart.org/content/lpc-hair）：bangs w/ bun 把髮髻拆成獨立的一層，
     跟瀏海、後髮分開疊；這裡也是後髮只畫髮髻，任何瀏海都接得上。
   - How to Draw Hair in a Bun（https://www.jeyram.org/hair-bun）：頭髮的線條要往髮圈收，
     髮髻本身是一圈一圈繞起來的。像素畫只做得到一條彎的暗線（3）表示繞的方向，加上左上的高光（1）。
   - Chibi Hair Bun Front（https://www.summerengine.com/asset-store/chibi-hair-bun-front-dd30e33a.md）：
     Q 版正面的高髮髻是頭頂正中一顆完整的圓，跟頭一樣看得到輪廓，不是只露出一截。
   - itch.io 上 LPC 髮型的討論（https://itch.io/post/13319232）：髮髻那層要疊在其他頭髮上面，
     疊在下面會看起來像貼在額頭上。所以正面的髮髻也畫在 over（瀏海上面）。
   畫法：
   - 髮髻 8 欄寬（比丸子頭的 5 欄大），最上面到 y-2（三頭身 y<-2 會被裁掉）。
   - 髮圈用 4（最暗），同高馬尾。
   - 正面：整顆髮髻坐在頭頂正中，畫在部件本身的 over（蓋在瀏海頂端上面），y-2 到 y3、9 欄寬；髮圈藏在髮髻後面看不到。
     後髮圖層本身只有一列透明。
   - 背面、左後：整顆髮髻在後腦上方，髮圈在下緣，畫在 over。
   - 側面、左前：髮髻在頭頂後側，往上、往後冒出頭的輪廓，畫在 over。
   - 面向右：autoRelight() 不處理 over，所以 rside、rdiag、rbdiag 把髮髻那幾欄左右反過來，翻轉後高光仍在左上。 */
(function () {
  const V = window.VIEWS;
  const none = { y: 8, rows: ["........................"] };
  const pad = (x, r) => (".".repeat(x) + r + ".".repeat(24)).slice(0, 24);

  /* 髮髻本體（8 欄）：左上高光、一條往右下繞的暗線、右下暗面，最下面是髮圈 */
  const BUN = [
    "..OOOO..",
    ".O1122O.",
    "O112223O",
    "O123322O",
    "O222333O",
    ".O3333O.",
    ".O4444O.",
  ];
  /* 正面：髮髻坐在頭頂正中（頭頂 y0 是第 10–14 欄，中線第 12 欄），畫在 over（蓋在瀏海頂端上面），
     9 欄寬（第 8–16 欄）、y-2 到 y3，左上高光、一條往右下繞的暗線、右下暗面；最下面一列用 3 不用描邊，
     髮髻跟瀏海接起來像是從頭頂長出來，不會像戴了一頂帽子 */
  const FRONT = [
    "..OOOOO..",
    ".O11122O.",
    "O1112223O",
    "O1223332O",
    "O2223333O",
    ".O33333O.",
  ];
  /* 側面、左前：同一顆髮髻，髮圈往右下斜（綁在頭頂偏後，髮髻往後倒一點） */
  const SIDE_BUN = [
    "..OOOO..",
    ".O1122O.",
    "O112223O",
    "O123322O",
    "O222333O",
    ".O33334O",
    "..O444O.",
  ];

  /* 面向右：輪廓和髮圈不動，每一列描邊之間的明暗（1、2、3）左右反過來，翻轉後高光回到左上 */
  const relight = r => r.replace(/[123]+/g, s => s.split("").reverse().join(""));
  const view = (y, rows, x) => ({ ...none, over: { y, rows: rows.map(r => pad(x, r)) } });
  const rview = (y, rows, x) => ({ ...none, over: { y, rows: rows.map(r => pad(x, relight(r))) } });

  window.EXTRA.push({ key: "back", cat: "綁起來", g: "偏女", item: { ...none, name: "包包頭", over: { y: -2, rows: FRONT.map(r => pad(8, r)) } } });
  V["back|包包頭"] = {
    back: view(-2, BUN, 8),
    bdiag: view(-2, BUN, 9),
    side: view(-2, SIDE_BUN, 12),
    diag: view(-2, SIDE_BUN, 12),
    rbdiag: rview(-2, BUN, 9),
    rside: rview(-2, SIDE_BUN, 12),
    rdiag: rview(-2, SIDE_BUN, 12),
  };
})();
