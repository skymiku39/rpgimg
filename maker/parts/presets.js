/* 預設角色（2026-12-09）：介面「預設角色」那一排按鈕用的整套設定。
   格式跟存檔（snapshot / restore）一樣：part 用部件名稱、col 用 #rrggbb；不含背景、頭身、方向，套用時保留目前的。
   每個角色把 14 個部位都寫出來，沒寫的會回到 DEFAULT（例如過膝襪），容易穿幫。找不到名稱的部件由 restore 換成預設並顯示訊息。

   參考：
   - Final Fantasy 的職業配色慣例 https://finalfantasy.fandom.com/wiki/White_Mage_(Final_Fantasy)
     白魔道士＝白袍＋紅色鋸齒滾邊（神官借用白袍為主色；法師長袍的滾邊固定是金色，改不成紅）；紅魔道士＝紅衣、紅斗篷、羽毛帽。
     https://www.tvtropes.org/pmwiki/pmwiki.php/Characters/FinalFantasyRecurringJobs
     黑魔道士＝深藍袍＋尖帽（魔法師用深紫袍＋魔女帽，帽與袍同色系）。
   - Dragon Quest III 的職業表 https://dragon-quest.org/wiki/Class_system_(Dragon_Quest_III)
     職業組成（勇者、戰士、武鬥家、魔法使、僧侶、商人、盜賊、遊人）與男女都能選的設計；
     借鏡：勇者藍色披肩＋頭環、武鬥家橘色道服、商人綠衣、盜賊暗色蒙面。
   - RPG Maker MZ 預設角色 https://rpgmaker.fandom.com/wiki/Actor
     預設隊伍一行四人、劍士／魔法／治療分工，每人一個主色；借鏡：每個角色只用一個主色＋一個對比色，
     48×48 縮小後職業靠主色和頭上的配件（頭盔、帽子、皇冠、耳朵）就分得出來。
   配色原則：頭髮與衣服、上衣與下身相鄰兩塊明度差要夠大（跟「隨機一個」挑配色的規則一樣）。 */
window.PRESETS = [
  { name: "勇者", note: "藍披肩、紅衣、金頭環",
    part: { front:"刺刺短髮", back:"無", face:"帥氣", mouth:"跟表情", top:"冒險者", coat:"斗篷", suit:"無", bottom:"長褲",
            under:"汗衫＋平口褲", body:"寬肩", socks:"無", shoes:"靴子", acc:"頭帶", acc2:"無" },
    col: { hair:"#6b4a3a", skin:"#ffdcc0", eye:"#3a6fd8", top:"#c83c46", accent:"#fafafc", tie:"#e8c040", coat:"#3a6fd8",
           suit:"#3c4a7c", bottom:"#6b4a3a", under:"#fafafc", socks:"#3c3a48", shoes:"#603834", acc:"#e8c040", acc2:"#f8e070" } },

  { name: "騎士", note: "銀色鎧甲、藍披風、頭盔",
    part: { front:"後梳短髮", back:"無", face:"粗眉", mouth:"一字嘴", top:"無", coat:"斗篷", suit:"鎧甲全套", bottom:"無",
            under:"汗衫＋平口褲", body:"寬肩", socks:"無", shoes:"長靴", acc:"騎士頭盔", acc2:"無" },
    col: { hair:"#ecc878", skin:"#f6c8a0", eye:"#2f9e6e", top:"#fafafc", accent:"#3c4a7c", tie:"#e8c040", coat:"#34406e",
           suit:"#9aa0ac", bottom:"#34406e", under:"#fafafc", socks:"#3c3a48", shoes:"#2e2c38", acc:"#c0c6d0", acc2:"#f8e070" } },

  { name: "魔法師", note: "深紫長袍、同色魔女帽",
    part: { front:"姬髮式", back:"超長髮", face:"鳳眼", mouth:"跟表情", top:"無", coat:"無", suit:"法師長袍", bottom:"無",
            under:"背心＋內褲", body:"收腰", socks:"褲襪", shoes:"厚底鞋", acc:"魔女帽", acc2:"無" },
    col: { hair:"#e9e9f2", skin:"#ffe6d4", eye:"#8a4fd0", top:"#fafafc", accent:"#e8c040", tie:"#e8c040", coat:"#2e2c38",
           suit:"#5a3a8a", bottom:"#2e2c38", under:"#fafafc", socks:"#2e2c38", shoes:"#2e2c38", acc:"#4a3278", acc2:"#f8e070" } },

  { name: "神官", note: "白袍金滾邊、神官帽",
    part: { front:"眉上瀏海", back:"長髮", face:"閉眼", mouth:"一般", top:"無", coat:"無", suit:"法師長袍", bottom:"無",
            under:"襯裙", body:"收腰", socks:"無", shoes:"涼鞋", acc:"神官帽", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#3a6fd8", top:"#fafafc", accent:"#c83c46", tie:"#c83c46", coat:"#fafafc",
           suit:"#fafafc", bottom:"#fafafc", under:"#fafafc", socks:"#fafafc", shoes:"#c9a060", acc:"#fafafc", acc2:"#f8e070" } },

  { name: "盜賊", note: "暗綠兜帽、黑背心、工作褲",
    part: { front:"狼尾", back:"無", face:"冷酷", mouth:"跟表情", top:"無袖帽T", coat:"無", suit:"無", bottom:"工作褲",
            under:"吊嘎＋四角褲", body:"直筒", socks:"無", shoes:"靴子", acc:"兜帽", acc2:"無" },
    col: { hair:"#8e3046", skin:"#d9a070", eye:"#e08a2a", top:"#2e2c38", accent:"#2e2c38", tie:"#6b4a3a", coat:"#2e2c38",
           suit:"#2e2c38", bottom:"#6b4a3a", under:"#9aa0b0", socks:"#3c3a48", shoes:"#2e2c38", acc:"#2f5a40", acc2:"#2e2c38" } },

  { name: "弓箭手", note: "精靈耳、綠衣、高馬尾",
    part: { front:"斜瀏海", back:"高馬尾", face:"大眼", mouth:"跟表情", top:"冒險者", coat:"背心", suit:"無", bottom:"短褲",
            under:"運動內衣＋平口褲", body:"收腰", socks:"過膝襪", shoes:"長靴", acc:"精靈耳", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#2f9e6e", top:"#3a8a6a", accent:"#c9b08a", tie:"#7a4a22", coat:"#7a4a22",
           suit:"#3a8a6a", bottom:"#c9b08a", under:"#cfe0f4", socks:"#3c3a48", shoes:"#603834", acc:"#ffe6d4", acc2:"#7cc49a" } },

  { name: "武鬥家", note: "橘色道服、黑腰帶、紅頭帶",
    part: { front:"亂翹", back:"無", face:"生氣", mouth:"跟表情", top:"和服", coat:"無", suit:"無", bottom:"寬褲",
            under:"吊嘎＋四角褲", body:"寬肩", socks:"無", shoes:"赤腳", acc:"頭帶", acc2:"無" },
    col: { hair:"#2e2a36", skin:"#d9a070", eye:"#5a3a2a", top:"#e8822a", accent:"#2e2c38", tie:"#2e2c38", coat:"#2e2c38",
           suit:"#e8822a", bottom:"#e8822a", under:"#fafafc", socks:"#fafafc", shoes:"#603834", acc:"#d63442", acc2:"#f8e070" } },

  { name: "村民", note: "米色襯衫、咖啡背心、工作靴",
    part: { front:"清爽短髮", back:"無", face:"豆豆眼", mouth:"開口笑", top:"短袖襯衫", coat:"背心", suit:"無", bottom:"工作褲",
            under:"汗衫＋平口褲", body:"直筒", socks:"短襪", shoes:"工作靴", acc:"無", acc2:"無" },
    col: { hair:"#a8744a", skin:"#f6c8a0", eye:"#5a3a2a", top:"#f2e6d0", accent:"#f2e6d0", tie:"#6b4a3a", coat:"#6b4a3a",
           suit:"#6b4a3a", bottom:"#34406e", under:"#fafafc", socks:"#fafafc", shoes:"#603834", acc:"#d63442", acc2:"#f8e070" } },

  { name: "商人", note: "綠大衣、貝雷帽、眼鏡",
    part: { front:"中分短髮", back:"無", face:"開心", mouth:"跟表情", top:"開領襯衫", coat:"長大衣", suit:"無", bottom:"寬褲",
            under:"汗衫＋平口褲", body:"直筒", socks:"短襪", shoes:"皮鞋", acc:"貝雷帽", acc2:"眼鏡" },
    col: { hair:"#6b4a3a", skin:"#ffdcc0", eye:"#5a3a2a", top:"#f2e6d0", accent:"#e8c040", tie:"#e8c040", coat:"#3a8a6a",
           suit:"#3a8a6a", bottom:"#7a4a22", under:"#fafafc", socks:"#3c3a48", shoes:"#603834", acc:"#c83c46", acc2:"#e8c040" } },

  { name: "公主", note: "粉紅禮服、金皇冠、金色長髮",
    part: { front:"姬髮式", back:"超長髮", face:"大眼", mouth:"跟表情", top:"無", coat:"無", suit:"禮服", bottom:"無",
            under:"襯裙", body:"收腰", socks:"無", shoes:"樂福鞋", acc:"皇冠", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#3a6fd8", top:"#fafafc", accent:"#fafafc", tie:"#e8c040", coat:"#f8bccb",
           suit:"#f08ab0", bottom:"#f08ab0", under:"#fafafc", socks:"#fafafc", shoes:"#fafafc", acc:"#f8e070", acc2:"#f8e070" } },

  { name: "女僕", note: "黑白女僕裝、頭飾",
    part: { front:"妹妹頭", back:"丸子頭", face:"開心", mouth:"跟表情", top:"無", coat:"無", suit:"女僕全套", bottom:"無",
            under:"襯裙", body:"收腰", socks:"過膝襪", shoes:"皮鞋", acc:"髮箍", acc2:"無" },
    col: { hair:"#6b4a3a", skin:"#ffe6d4", eye:"#c8323c", top:"#fafafc", accent:"#fafafc", tie:"#d63442", coat:"#2e2c38",
           suit:"#2e2c38", bottom:"#2e2c38", under:"#fafafc", socks:"#fafafc", shoes:"#2e2c38", acc:"#fafafc", acc2:"#f8e070" } },

  { name: "學生", note: "深藍西裝制服、格紋裙、紅領結",
    part: { front:"鮑伯頭", back:"及肩", face:"一般", mouth:"跟表情", top:"西裝制服", coat:"無", suit:"無", bottom:"格紋裙",
            under:"背心＋內褲", body:"收腰", socks:"及膝襪", shoes:"樂福鞋", acc:"髮夾", acc2:"無" },
    col: { hair:"#3c3446", skin:"#ffe6d4", eye:"#5a3a2a", top:"#34406e", accent:"#fafafc", tie:"#d63442", coat:"#34406e",
           suit:"#34406e", bottom:"#7a4a22", under:"#fafafc", socks:"#2e2c38", shoes:"#603834", acc:"#f8e070", acc2:"#f8e070" } },
];
