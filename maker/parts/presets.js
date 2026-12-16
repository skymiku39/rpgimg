/* 預設角色（2026-12-09）：介面「預設角色」那一排按鈕用的整套設定。
   格式跟存檔（snapshot / restore）一樣：part 用部件名稱、col 用 #rrggbb；不含背景、頭身、方向，套用時保留目前的。
   每個角色把 14 個部位都寫出來（2026-12-09 加了「背後」wing 成 15 個，沒寫 wing 的角色是「無」），沒寫的會回到 DEFAULT（例如過膝襪），容易穿幫。找不到名稱的部件由 restore 換成預設並顯示訊息。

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
   配色原則：頭髮與衣服、上衣與下身相鄰兩塊明度差要夠大（跟「隨機一個」挑配色的規則一樣）。

   第二批 12 個（2026-12-09）：巫女、修女、忍者、海盜、狐娘、狼族戰士、新娘、大小姐、研究員、村姑、女武鬥家、浪人。
   參考：
   - 巫女服 https://en.wikipedia.org/wiki/Miko_clothing
     白色小袖＋紅色袴、髮帶多用白或紅。借鏡：巫女只用白、紅兩色，黑長髮綁低馬尾、紅髮箍呼應袴。
   - 小尺寸像素角色配色 https://divoom.com/blogs/setup-ideas/pixel-art-palette-how-many-colors
     與 https://pixeljoint.com/forum/printer_friendly_posts.asp?TID=24922
     60-30-10（主色、次色、點綴色）；中性色打底、飽和色只當小面積點綴。借鏡：每人一個大面積主色（海盜紅大衣、忍者深藍、
     村姑綠裙、女武鬥家紅功夫裝），點綴色放在腰帶、頭帶、盤扣、蝴蝶結這種小地方；新娘、研究員以白為主，靠頭紗、眼鏡辨識。
   眼睛：深棕眼珠配淺膚色在 48×48 會像閉眼（尤其被妹妹頭、鮑伯頭瀏海壓到時），所以用「大眼」或亮一點的眼珠色；
   「開心」「閉眼」是瞇眼，只留給刻意要閉眼的角色（神官、商人）。
   group：介面依此分兩列（「冒險者」「城鎮與其他」），沒寫的歸「其他」。 */
window.PRESETS = [
  { name: "勇者", group: "冒險者", note: "藍披肩、紅衣、金頭環",
    part: { front:"刺刺短髮", back:"無", face:"帥氣", mouth:"跟表情", top:"冒險者", coat:"斗篷", suit:"無", bottom:"長褲",
            under:"汗衫＋平口褲", body:"寬肩", socks:"無", shoes:"靴子", acc:"頭帶", acc2:"無" },
    col: { hair:"#6b4a3a", skin:"#ffdcc0", eye:"#3a6fd8", top:"#c83c46", accent:"#fafafc", tie:"#e8c040", coat:"#3a6fd8",
           suit:"#3c4a7c", bottom:"#6b4a3a", under:"#fafafc", socks:"#3c3a48", shoes:"#603834", acc:"#e8c040", acc2:"#f8e070" } },

  /* 騎士（2026-12-16 改）：原本是鎧甲全套＋斗篷，但全套會鎖住上衣、外套、下身（LOCKED_BY_SUIT），說明寫的藍披風八個方向都看不到
     （混搭檢查 U15）。改成可以疊外套的「鎧甲」上衣＋配套的「鎧甲裙」＋勇者披風（跟勇者的短斗篷區別），腳換成鐵靴，跟說明一致。 */
  { name: "騎士", group: "冒險者", note: "銀色鎧甲、藍披風、頭盔",
    part: { front:"後梳短髮", back:"無", face:"粗眉", mouth:"一字嘴", top:"鎧甲", coat:"勇者披風", suit:"無", bottom:"鎧甲裙",
            under:"汗衫＋平口褲", body:"寬肩", socks:"無", shoes:"鐵靴", acc:"騎士頭盔", acc2:"無" },
    col: { hair:"#ecc878", skin:"#f6c8a0", eye:"#2f9e6e", top:"#9aa0ac", accent:"#3c4a7c", tie:"#e8c040", coat:"#34406e",
           suit:"#9aa0ac", bottom:"#9aa0ac", under:"#fafafc", socks:"#3c3a48", shoes:"#9aa0ac", acc:"#c0c6d0", acc2:"#f8e070" } },

  { name: "魔法師", group: "冒險者", note: "深紫長袍、同色魔女帽",
    part: { front:"姬髮式", back:"超長髮", face:"鳳眼", mouth:"跟表情", top:"無", coat:"無", suit:"法師長袍", bottom:"無",
            under:"背心＋內褲", body:"收腰", socks:"褲襪", shoes:"厚底鞋", acc:"魔女帽", acc2:"無" },
    col: { hair:"#e9e9f2", skin:"#ffe6d4", eye:"#8a4fd0", top:"#fafafc", accent:"#e8c040", tie:"#e8c040", coat:"#2e2c38",
           suit:"#5a3a8a", bottom:"#2e2c38", under:"#fafafc", socks:"#2e2c38", shoes:"#2e2c38", acc:"#4a3278", acc2:"#f8e070" } },

  { name: "神官", group: "冒險者", note: "白袍金滾邊、神官帽",
    part: { front:"眉上瀏海", back:"長髮", face:"閉眼", mouth:"一般", top:"無", coat:"無", suit:"法師長袍", bottom:"無",
            under:"襯裙", body:"收腰", socks:"無", shoes:"涼鞋", acc:"神官帽", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#3a6fd8", top:"#fafafc", accent:"#c83c46", tie:"#c83c46", coat:"#fafafc",
           suit:"#fafafc", bottom:"#fafafc", under:"#fafafc", socks:"#fafafc", shoes:"#c9a060", acc:"#fafafc", acc2:"#f8e070" } },

  { name: "盜賊", group: "冒險者", note: "暗綠兜帽、黑背心、工作褲",
    part: { front:"狼尾", back:"無", face:"冷酷", mouth:"跟表情", top:"無袖帽T", coat:"無", suit:"無", bottom:"工作褲",
            under:"吊嘎＋四角褲", body:"直筒", socks:"無", shoes:"靴子", acc:"兜帽", acc2:"無" },
    col: { hair:"#8e3046", skin:"#d9a070", eye:"#e08a2a", top:"#2e2c38", accent:"#2e2c38", tie:"#6b4a3a", coat:"#2e2c38",
           suit:"#2e2c38", bottom:"#6b4a3a", under:"#9aa0b0", socks:"#3c3a48", shoes:"#2e2c38", acc:"#2f5a40", acc2:"#2e2c38" } },

  { name: "弓箭手", group: "冒險者", note: "精靈耳、綠衣、高馬尾",
    part: { front:"斜瀏海", back:"高馬尾", face:"大眼", mouth:"跟表情", top:"冒險者", coat:"背心", suit:"無", bottom:"短褲",
            under:"運動內衣＋平口褲", body:"收腰", socks:"過膝襪", shoes:"長靴", acc:"精靈耳", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#2f9e6e", top:"#3a8a6a", accent:"#c9b08a", tie:"#7a4a22", coat:"#7a4a22",
           suit:"#3a8a6a", bottom:"#c9b08a", under:"#cfe0f4", socks:"#3c3a48", shoes:"#603834", acc:"#ffe6d4", acc2:"#7cc49a" } },

  { name: "武鬥家", group: "冒險者", note: "橘色道服、黑腰帶、紅頭帶",
    part: { front:"亂翹", back:"無", face:"生氣", mouth:"跟表情", top:"和服", coat:"無", suit:"無", bottom:"寬褲",
            under:"吊嘎＋四角褲", body:"寬肩", socks:"無", shoes:"赤腳", acc:"頭帶", acc2:"無" },
    col: { hair:"#2e2a36", skin:"#d9a070", eye:"#5a3a2a", top:"#e8822a", accent:"#2e2c38", tie:"#2e2c38", coat:"#2e2c38",
           suit:"#e8822a", bottom:"#e8822a", under:"#fafafc", socks:"#fafafc", shoes:"#603834", acc:"#d63442", acc2:"#f8e070" } },

  { name: "村民", group: "城鎮與其他", note: "米色襯衫、咖啡背心、工作靴",
    part: { front:"清爽短髮", back:"無", face:"大眼", mouth:"開口笑", top:"短袖襯衫", coat:"背心", suit:"無", bottom:"工作褲",
            under:"汗衫＋平口褲", body:"直筒", socks:"短襪", shoes:"工作靴", acc:"無", acc2:"無" },
    col: { hair:"#a8744a", skin:"#f6c8a0", eye:"#3a8a6a", top:"#f2e6d0", accent:"#f2e6d0", tie:"#6b4a3a", coat:"#6b4a3a",
           suit:"#6b4a3a", bottom:"#34406e", under:"#fafafc", socks:"#fafafc", shoes:"#603834", acc:"#d63442", acc2:"#f8e070" } },

  { name: "商人", group: "城鎮與其他", note: "綠大衣、貝雷帽、眼鏡",
    part: { front:"中分短髮", back:"無", face:"開心", mouth:"跟表情", top:"開領襯衫", coat:"長大衣", suit:"無", bottom:"寬褲",
            under:"汗衫＋平口褲", body:"直筒", socks:"短襪", shoes:"皮鞋", acc:"貝雷帽", acc2:"眼鏡" },
    col: { hair:"#6b4a3a", skin:"#ffdcc0", eye:"#5a3a2a", top:"#f2e6d0", accent:"#e8c040", tie:"#e8c040", coat:"#3a8a6a",
           suit:"#3a8a6a", bottom:"#7a4a22", under:"#fafafc", socks:"#3c3a48", shoes:"#603834", acc:"#c83c46", acc2:"#e8c040" } },

  { name: "公主", group: "城鎮與其他", note: "粉紅禮服、金皇冠、金色長髮",
    part: { front:"姬髮式", back:"超長髮", face:"大眼", mouth:"跟表情", top:"無", coat:"無", suit:"禮服", bottom:"無",
            under:"襯裙", body:"收腰", socks:"無", shoes:"樂福鞋", acc:"皇冠", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#3a6fd8", top:"#fafafc", accent:"#fafafc", tie:"#e8c040", coat:"#f8bccb",
           suit:"#f08ab0", bottom:"#f08ab0", under:"#fafafc", socks:"#fafafc", shoes:"#fafafc", acc:"#f8e070", acc2:"#f8e070" } },

  { name: "女僕", group: "城鎮與其他", note: "黑白女僕裝、頭飾",
    part: { front:"妹妹頭", back:"丸子頭", face:"大眼", mouth:"跟表情", top:"無", coat:"無", suit:"女僕全套", bottom:"無",
            under:"襯裙", body:"收腰", socks:"過膝襪", shoes:"皮鞋", acc:"髮箍", acc2:"無" },
    col: { hair:"#6b4a3a", skin:"#ffe6d4", eye:"#c8323c", top:"#fafafc", accent:"#fafafc", tie:"#d63442", coat:"#2e2c38",
           suit:"#2e2c38", bottom:"#2e2c38", under:"#fafafc", socks:"#fafafc", shoes:"#2e2c38", acc:"#fafafc", acc2:"#f8e070" } },

  { name: "學生", group: "城鎮與其他", note: "深藍西裝制服、格紋裙、紅領結",
    part: { front:"鮑伯頭", back:"及肩", face:"大眼", mouth:"跟表情", top:"西裝制服", coat:"無", suit:"無", bottom:"格紋裙",
            under:"背心＋內褲", body:"收腰", socks:"及膝襪", shoes:"樂福鞋", acc:"髮夾", acc2:"無" },
    col: { hair:"#3c3446", skin:"#ffe6d4", eye:"#8a4fd0", top:"#34406e", accent:"#fafafc", tie:"#d63442", coat:"#34406e",
           suit:"#34406e", bottom:"#7a4a22", under:"#fafafc", socks:"#2e2c38", shoes:"#603834", acc:"#f8e070", acc2:"#f8e070" } },

  { name: "巫女", group: "城鎮與其他", note: "白衣緋袴、黑長髮低馬尾、草鞋",
    part: { front:"姬髮式", back:"低馬尾", face:"大眼", mouth:"跟表情", top:"無", coat:"無", suit:"巫女服", bottom:"無",
            under:"襯裙", body:"收腰", socks:"足袋", shoes:"草鞋", acc:"髮箍", acc2:"無" },
    col: { hair:"#2e2a36", skin:"#ffe6d4", eye:"#8a4a3a", top:"#fafafc", accent:"#fafafc", tie:"#d63442", coat:"#fafafc",
           suit:"#7a2a36", bottom:"#d63442", under:"#fafafc", socks:"#fafafc", shoes:"#c9a060", acc:"#d63442", acc2:"#f8e070" } },

  { name: "修女", group: "城鎮與其他", note: "黑白修女服、頭巾",
    part: { front:"眉上瀏海", back:"無", face:"一般", mouth:"跟表情", top:"無", coat:"無", suit:"修女服", bottom:"無",
            under:"襯裙", body:"收腰", socks:"褲襪", shoes:"皮鞋", acc:"修女頭巾", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#3a6fd8", top:"#fafafc", accent:"#fafafc", tie:"#e8c040", coat:"#2e2c38",
           suit:"#2e2c38", bottom:"#2e2c38", under:"#fafafc", socks:"#2e2c38", shoes:"#2e2c38", acc:"#2e2c38", acc2:"#f8e070" } },

  { name: "忍者", group: "冒險者", note: "深藍忍者裝、面罩、紅頭帶",
    part: { front:"刺刺短髮", back:"無", face:"冷酷", mouth:"跟表情", top:"無", coat:"無", suit:"忍者裝", bottom:"無",
            under:"汗衫＋平口褲", body:"直筒", socks:"無", shoes:"草鞋", acc:"忍者面罩", acc2:"頭帶" },
    col: { hair:"#2e2a36", skin:"#f6c8a0", eye:"#5a3a2a", top:"#34406e", accent:"#9aa0ac", tie:"#d63442", coat:"#34406e",
           suit:"#2e3456", bottom:"#2e3456", under:"#fafafc", socks:"#3c3a48", shoes:"#6b4a3a", acc:"#2e3456", acc2:"#d63442" } },

  { name: "海盜", group: "冒險者", note: "紅長大衣、三角帽、眼罩",
    part: { front:"狼尾", back:"低馬尾", face:"帥氣", mouth:"跟表情", top:"開領襯衫", coat:"長大衣", suit:"無", bottom:"長褲",
            under:"汗衫＋平口褲", body:"寬肩", socks:"無", shoes:"長靴", acc:"海盜帽", acc2:"眼罩" },
    col: { hair:"#3c3446", skin:"#e8b088", eye:"#2f9e6e", top:"#f2e6d0", accent:"#e8c040", tie:"#e8c040", coat:"#a02838",
           suit:"#a02838", bottom:"#2e2c38", under:"#fafafc", socks:"#3c3a48", shoes:"#2e2c38", acc:"#2e2c38", acc2:"#2e2c38" } },

  { name: "狐娘", group: "冒險者", note: "金橘狐耳、狐尾、紫和服、狐狸面具、木屐",
    part: { front:"姬髮式", back:"大波浪", face:"單眼眨眼", mouth:"跟表情", top:"無", coat:"無", suit:"和服全套", bottom:"無",
            under:"襯裙", body:"收腰", socks:"足袋", shoes:"木屐", acc:"狐耳", acc2:"狐狸面具", wing:"狐尾" },
    col: { hair:"#e8a040", skin:"#ffe6d4", eye:"#c8323c", top:"#5a3a8a", accent:"#d63442", tie:"#d63442", coat:"#5a3a8a",
           suit:"#5a3a8a", bottom:"#5a3a8a", under:"#fafafc", socks:"#fafafc", shoes:"#6b4a3a", acc:"#e8a040", acc2:"#fafafc", wing:"#e8a040" } },

  { name: "狼族戰士", group: "冒險者", note: "銀灰狼耳、狼尾、皮甲、鎧甲裙",
    part: { front:"亂翹", back:"無", face:"生氣", mouth:"跟表情", top:"盜賊皮甲", coat:"無", suit:"無", bottom:"鎧甲裙",
            under:"吊嘎＋四角褲", body:"寬肩", socks:"無", shoes:"長靴", acc:"狼耳", acc2:"無", wing:"狼尾巴" },
    col: { hair:"#9aa0ac", skin:"#d9a070", eye:"#e8c040", top:"#6b4a3a", accent:"#c9b08a", tie:"#3c3a48", coat:"#6b4a3a",
           suit:"#6b4a3a", bottom:"#7a808c", under:"#3c3a48", socks:"#3c3a48", shoes:"#3c3a48", acc:"#9aa0ac", acc2:"#f8e070", wing:"#9aa0ac" } },

  { name: "新娘", group: "城鎮與其他", note: "白禮服、頭紗、花冠",
    part: { front:"姬髮式", back:"公主頭", face:"害羞", mouth:"跟表情", top:"無", coat:"無", suit:"禮服", bottom:"無",
            under:"襯裙", body:"收腰", socks:"吊帶襪", shoes:"高跟鞋", acc:"頭紗", acc2:"花冠" },
    col: { hair:"#a8744a", skin:"#ffe6d4", eye:"#3a6fd8", top:"#fafafc", accent:"#fafafc", tie:"#f8bccb", coat:"#fafafc",
           suit:"#f4f0ea", bottom:"#f4f0ea", under:"#fafafc", socks:"#fafafc", shoes:"#fafafc", acc:"#fafafc", acc2:"#f08ab0" } },

  { name: "大小姐", group: "城鎮與其他", note: "金色螺旋雙馬尾、紅洋裝、大蝴蝶結",
    part: { front:"八字瀏海", back:"螺旋雙馬尾", face:"鳳眼", mouth:"跟表情", top:"蝴蝶結洋裝", coat:"無", suit:"無", bottom:"蓬蓬裙",
            under:"襯裙", body:"收腰", socks:"蕾絲襪", shoes:"瑪莉珍鞋", acc:"蝴蝶結", acc2:"無" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#c8323c", top:"#c83c46", accent:"#fafafc", tie:"#2e2c38", coat:"#c83c46",
           suit:"#c83c46", bottom:"#c83c46", under:"#fafafc", socks:"#fafafc", shoes:"#2e2c38", acc:"#2e2c38", acc2:"#f8e070" } },

  { name: "研究員", group: "城鎮與其他", note: "白大褂、藍襯衫領帶、眼鏡",
    part: { front:"側分短髮", back:"無", face:"一般", mouth:"一般", top:"襯衫領帶", coat:"白大褂", suit:"無", bottom:"西裝褲",
            under:"汗衫＋平口褲", body:"直筒", socks:"短襪", shoes:"皮鞋", acc:"眼鏡", acc2:"無" },
    col: { hair:"#3c3446", skin:"#ffdcc0", eye:"#3a6fd8", top:"#a8c8e8", accent:"#a8c8e8", tie:"#34406e", coat:"#fafafc",
           suit:"#5a6070", bottom:"#5a6070", under:"#fafafc", socks:"#3c3a48", shoes:"#2e2c38", acc:"#2e2c38", acc2:"#2e2c38" } },

  { name: "村姑", group: "城鎮與其他", note: "村姑裙、麻花辮、花",
    part: { front:"中分", back:"麻花辮", face:"大眼", mouth:"跟表情", top:"無", coat:"無", suit:"村姑裙", bottom:"無",
            under:"襯裙", body:"收腰", socks:"及膝襪", shoes:"樂福鞋", acc:"花", acc2:"無" },
    col: { hair:"#b0582e", skin:"#ffe6d4", eye:"#2f9e6e", top:"#fafafc", accent:"#fafafc", tie:"#d63442", coat:"#3a8a6a",
           suit:"#3a8a6a", bottom:"#c83c46", under:"#fafafc", socks:"#fafafc", shoes:"#603834", acc:"#f8e070", acc2:"#f8e070" } },

  { name: "女武鬥家", group: "冒險者", note: "紅功夫裝金盤扣、包包頭",
    part: { front:"M字瀏海", back:"包包頭", face:"帥氣", mouth:"跟表情", top:"無", coat:"無", suit:"功夫裝", bottom:"無",
            under:"運動內衣＋平口褲", body:"收腰", socks:"短襪", shoes:"室內鞋", acc:"無", acc2:"無" },
    col: { hair:"#2e2a36", skin:"#ffe6d4", eye:"#5a3a2a", top:"#c83c46", accent:"#e8c040", tie:"#e8c040", coat:"#c83c46",
           suit:"#c83c46", bottom:"#2e2c38", under:"#fafafc", socks:"#fafafc", shoes:"#2e2c38", acc:"#d63442", acc2:"#f8e070" } },

  { name: "浪人", group: "冒險者", note: "灰藍和服、深色袴、低馬尾、草鞋",
    part: { front:"中分短髮", back:"低馬尾", face:"帥氣", mouth:"跟表情", top:"和服", coat:"無", suit:"無", bottom:"袴",
            under:"汗衫＋平口褲", body:"寬肩", socks:"足袋", shoes:"草鞋", acc:"無", acc2:"無" },
    col: { hair:"#2e2a36", skin:"#f6c8a0", eye:"#3a6fd8", top:"#6a7c96", accent:"#2e2c38", tie:"#2e2c38", coat:"#3c4a5c",
           suit:"#3c4a5c", bottom:"#2e2c38", under:"#fafafc", socks:"#fafafc", shoes:"#c9a060", acc:"#d63442", acc2:"#f8e070" } },
  /* 第三批 4 個（2026-12-10）：用上「背後」部位的天使、小惡魔、貓娘、妖精。
     參考：RPG Maker MZ 的追加產生器包（Heroine Character Generator 5 等）把獸耳、尾巴、翅膀當成一組賣，
     https://rpgmakerweb.com/blog/new-releases-heroine-character-generator-5-for-mz-sf-beats-music-pack
     借鏡：種族靠「頭上＋背後」成對辨識（光環＋白翅、角＋黑翅、貓耳＋貓尾、尖耳＋透明翅），尾巴、耳朵跟頭髮同色。 */
  { name: "天使", group: "城鎮與其他", note: "光環、白翅膀、白洋裝、金長髮",
    part: { front:"姬髮式", back:"超長髮", face:"大眼", mouth:"跟表情", top:"無", coat:"無", suit:"連身洋裝", bottom:"無",
            under:"襯裙", body:"收腰", socks:"無", shoes:"涼鞋", acc:"光環", acc2:"無", wing:"天使翅膀" },
    col: { hair:"#ecc878", skin:"#ffe6d4", eye:"#3a6fd8", top:"#fafafc", accent:"#e8c040", tie:"#e8c040", coat:"#fafafc",
           suit:"#fafafc", bottom:"#fafafc", under:"#fafafc", socks:"#fafafc", shoes:"#c9a060", acc:"#f8e070", acc2:"#f8e070", wing:"#fafafc" } },

  { name: "小惡魔", group: "城鎮與其他", note: "惡魔角、黑翅膀、黑洋裝、粉紅雙馬尾",
    part: { front:"斜瀏海", back:"雙馬尾", face:"單眼眨眼", mouth:"吐舌", top:"無", coat:"無", suit:"連身洋裝", bottom:"無",
            under:"襯裙", body:"收腰", socks:"過膝襪", shoes:"厚底鞋", acc:"惡魔角", acc2:"無", wing:"惡魔翅膀" },
    col: { hair:"#f08ab0", skin:"#ffe6d4", eye:"#c8323c", top:"#2e2c38", accent:"#c83c46", tie:"#c83c46", coat:"#2e2c38",
           suit:"#2e2c38", bottom:"#2e2c38", under:"#fafafc", socks:"#2e2c38", shoes:"#aa2c34", acc:"#3c3446", acc2:"#f8e070", wing:"#3c3446" } },

  { name: "貓娘", group: "城鎮與其他", note: "棕貓耳、貓尾、鈴鐺頸圈、女僕裝",
    part: { front:"妹妹頭", back:"及肩", face:"大眼", mouth:"貓嘴", top:"無", coat:"無", suit:"女僕全套", bottom:"無",
            under:"襯裙", body:"收腰", socks:"過膝襪", shoes:"瑪莉珍鞋", acc:"貓耳", acc2:"鈴鐺頸圈", wing:"貓尾" },
    col: { hair:"#a8744a", skin:"#ffe6d4", eye:"#2f9e6e", top:"#2e2c38", accent:"#fafafc", tie:"#d63442", coat:"#2e2c38",
           suit:"#2e2c38", bottom:"#2e2c38", under:"#fafafc", socks:"#fafafc", shoes:"#2e2c38", acc:"#a8744a", acc2:"#d63442", wing:"#a8744a" } },

  { name: "妖精", group: "冒險者", note: "尖耳、透明翅膀、花冠、綠紗裙",
    part: { front:"眉上瀏海", back:"披肩長髮", face:"開心", mouth:"跟表情", top:"細肩帶", coat:"無", suit:"無", bottom:"紗裙",
            under:"襯裙", body:"收腰", socks:"無", shoes:"赤腳", acc:"精靈耳", acc2:"花冠", wing:"妖精翅膀" },
    col: { hair:"#a8d878", skin:"#ffe6d4", eye:"#2f9e6e", top:"#5aa86a", accent:"#fafafc", tie:"#f08ab0", coat:"#5aa86a",
           suit:"#5aa86a", bottom:"#3c7a50", under:"#fafafc", socks:"#fafafc", shoes:"#6b4a3a", acc:"#ffe6d4", acc2:"#f08ab0", wing:"#cfe0f4" } },
];
