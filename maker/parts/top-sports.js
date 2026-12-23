/* 上衣（休閒、中性）：球衣、針織高領毛衣。
   參考：
   - https://en.wikipedia.org/wiki/Template:Basketball_kit ：籃球衣的版型是寬肩口無袖、圓領，領口與袖口一圈對比色滾邊，
     胸前與背上都有大號碼——號碼是籃球衣跟一般背心最明顯的差別，所以號碼佔滿胸口，滾邊用配色 A。
   - https://opengameart.org/content/basketball-player （403，只看到搜尋摘要）、
     https://n3cloud.itch.io/basketball-hoops-in-pixel （小尺寸籃球員 sprite）：小人身上的球衣靠「露出的肩膀＋整片底色＋白號碼」辨認，
     不畫皺褶；號碼只要輪廓讀得出來。
   - https://brahp69.itch.io/tall-female-character-sprite/devlog/760610/new-outfit （RPG Maker 的高領毛衣）：
     高領是脖子上一圈獨立的筒，跟身體分開描邊；毛衣本身簡單、靠紋路表現材質。
   借鏡：球衣號碼是 4 列高的兩個數字，分開放在胸口兩半（「1」第 10 欄、「0」第 13–15 欄）；
   高領從 y18 包住脖子，筒的下緣有一列影子；身上每隔一欄一條暗線當羅紋，袖口與下襬是更暗的羅紋邊。 */
(() => {
  /* 號碼「10」：數字 3 欄 × 4 列，中間空兩欄。中間兩列一模一樣——兩頭半抽列時抽掉其中一列，「1」「0」還是讀得出來（試過「23」，中間兩列不同，抽掉後糊成一團）。
     兩頭半撐寬、寬肩都會複製第 9、14 欄：「1」只有第 10 欄一條直槓（頂端的小勾放第 9 欄會被拉長成「7」）；「0」的中空在第 14 欄，撐寬後變胖剛好 */
  const NUM = [
    "22W22WWW",
    "22W22W2W",
    "22W22W2W",
    "22W22WWW",
  ];
  const num = t => ".....OSO" + t + "OSO.....";       // y23–26 素體在第 7 欄有手臂與身體之間的描邊，號碼貼著它才不會跟皮膚糊在一起

  /* 兩頭身另一種畫法（主程式的 byHeads()，2026-12-23）：兩頭身胸口 y21–26 只留 3 列，照上面的畫法「0」的底被抽掉、頂端又跟領口滾邊黏在一起，
     讀成「∩」。改成號碼只用 3 列（頂、中空、底，放 y24–26），keep 讓這 3 列不被抽掉；會被抽掉的 y21–23 是素色（畫號碼的話，寬肩時 bridgeLines() 會從「1」往左補一條白線）；
     y20 不畫滾邊，號碼上面留一列底色。手畫方向放在 TWO.hand（換過的版本名稱多了字尾，用 VIEWS 查不到） */
  const KEEP2 = [5, 6, 7];
  const num2 = f => ["22222222", "22222222", "22222222", NUM[0], NUM[1], NUM[3]].map(f);

  const TWO = { y:19, keep:KEEP2, rows:[
    ".......OSA2SS2ASO.......",
    "......OSS222222SSO......",
  ].concat(num2(num)) };

  /* 球衣：y19 肩帶（外側滾邊 A＋底色），y20 U 字領口滾邊，y21–22 袖口滾邊斜到第 8、15 欄。
     y21、y22 刻意一模一樣：兩頭半抽列時軀幹上半要抽一列，同樣的兩列成本最低，會抽掉其中一列，號碼（y23–26，最下面那列兼下襬）才留得住 */
  const ARM = ".....OSsA222222AsSO.....";
  EXTRA.push({ key:"top", cat:"休閒", item:{ name:"球衣", y:19, rows:[
    ".......OSA2SS2ASO.......",
    "......OSSA2AA2ASSO......",
    ARM, ARM,
  ].concat(NUM.map(num)), heads:{ 2: TWO } } });

  /* 背面：領口高，滾邊在 y19；號碼一樣是 10（從背後看照常讀），同樣讓 y21、y22 一樣 */
  VIEWS["top|球衣"] = { back:{ y:19, rows:[
    ".......OSA2AA2ASO.......",
    "......OSSA2222ASSO......",
    ARM, ARM,
  ].concat(NUM.map(num)) },
  /* 側面（fit：照現在的側面座標，前胸第 9–10 欄、手臂 11–14、背 15–16）：規則轉會把號碼切成兩條白槓，側面改成看不到號碼；
     袖口滾邊在手臂前後各一欄（y21–22），下面是素色的身側 */
  side:{ y:19, fit:true, rows:[
    ".........OS2AASSO.......",
    "........OA2SSSSASO......",
    "........O2AOSsOA2O......",
    "........O2AOSsOA2O......",
    "........O22OSSO22O......",
    "........O22OSSO22O......",
    "........O22OSSO22O......",
    "........O33OSSO33O......",
  ] } };

  /* 斜向的號碼（2026-12-12，混搭檢查 M4）：規則轉斜向時遠側兩欄併一欄（diagTorso()），「0」在遠側的方向（右前、左後）
     三欄擠成兩欄、中空不見，讀起來像「11」。這幾張是照規則轉出來的圖，只把號碼那四列重排：遠側的「0」留滿三欄，
     「1」移到近側那欄身體側面。左前（「0」在近側）照規則就讀得出來，不手畫。
     面向右是鏡像後的角色再整張翻轉，所以右前用 rdiag、右後用 rbdiag（照規則的結果，原本就讀得出來）；
     沒給 rbdiag 的話右後會沿用 bdiag、翻轉後號碼變成鏡像字。
     arms：走路照規則擺手（diagView()），跟素體的手臂一起動 */
  const TOP4 = [
    ".......OASS2AASO........",
    ".......OAAA2AASSO.......",
    ".......OA22223AsSO......",
    ".....OsOA22223AsSO......",
  ];
  const BTOP4 = [
    "......OSAA2AAAO.........",
    ".....OSSAA222AO.........",
    "....OSsA32222AO.........",
    "....OSsA32222AOsO.......",
  ];
  const fourRows = (a, b) => [a, b, b, a];                                  // 號碼中間兩列一樣（兩頭半抽列用，見上面 NUM）
  Object.assign(VIEWS["top|球衣"], {
    /* 右前（鏡像後的角色的左前）：遠側「0」第 9–11 欄、「1」第 13 欄（插進去的身體側面那欄）。
       寬肩照規則複製第 12 欄（makeView()），所以第 12 欄放空隙，「1」不會被拉成兩條 */
    rdiag:{ y:19, arms:true, rows: TOP4.concat(fourRows(
      ".....OsO2WWW2W2OSO......",
      ".....OsO2W2W2W2OSO......")) },
    /* 左後：「1」第 8 欄（插進去的身體側面那欄），隔兩欄，遠側「0」第 11–13 欄；寬肩複製的第 9 欄是空隙 */
    bdiag:{ y:19, arms:true, rows: BTOP4.concat(fourRows(
      "....OSO2W22WWWOsO.......",
      "....OSO2W22W2WOsO.......")) },
    rbdiag:{ y:19, arms:true, rows: BTOP4.concat(fourRows(
      "....OSOWWWW2W2OsO.......",
      "....OSOW32W2W2OsO.......")) },
  });

  /* 兩頭身的手畫方向：號碼的欄位跟上面各方向一樣，只留 3 列；y20 改成底色 */
  const threeRows = (a, b) => { const p = a.replace(/W/g, "2"); return [p, p, p, a, b, a]; };
  const SIDE2 = "........O2AOSsOA2O......";
  TWO.hand = {
    back:{ y:19, rows:[
      ".......OSA2AA2ASO.......",
      "......OSS222222SSO......",
    ].concat(num2(num)) },
    side:{ y:19, fit:true, rows:[
      ".........OS2AASSO.......",
      "........OA2SSSSASO......",
      SIDE2, SIDE2, SIDE2, SIDE2,
      "........O22OSSO22O......",
      "........O33OSSO33O......",
    ] },
    rdiag:{ y:19, arms:true, rows:[
      TOP4[0],
      ".......O222222SSO.......",
    ].concat(threeRows(
      ".....OsO2WWW2W2OSO......",
      ".....OsO2W2W2W2OSO......")) },
    bdiag:{ y:19, arms:true, rows:[
      BTOP4[0],
      ".....OSS222222O.........",
    ].concat(threeRows(
      "....OSO2W22WWWOsO.......",
      "....OSO2W22W2WOsO.......")) },
    rbdiag:{ y:19, arms:true, rows:[
      BTOP4[0],
      ".....OSS222222O.........",
    ].concat(threeRows(
      "....OSOWWWW2W2OsO.......",
      "....OSOW32W2W2OsO.......")) },
  };

  /* 針織高領毛衣：y18 高領包住脖子，y19 領筒兩側描邊、肩膀一欄，y20 領筒下的影子；身上隔欄羅紋，袖口與下襬羅紋邊 */
  EXTRA.push({ key:"top", cat:"休閒", item:{ name:"高領毛衣", y:18, rows:[
    ".........O1223O.........",
    ".......O2O1223O2O.......",
    "......O2223333222O......",
    ".....O222323232322O.....",
    ".....O232323232332O.....",
    ".....O232323232332O.....",
    ".....O232323232332O.....",
    ".....O232323232332O.....",
    ".....O3O43434343O3O.....",
  ] } });
})();
