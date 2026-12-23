/* 預設角色第二批（2026-12-23）：盾衛、吟遊詩人、偵探、煉金術士、運動少女。
   由子程序各自設計與渲染檢查，問題清單在 notes/2026-12-23-presets/。太空飛行員等斜向破圖修好後才加進來（在這個檔的最後）。
   格式同 presets.js；載入順序在 presets.js 之後。 */
window.PRESETS = Array.isArray(window.PRESETS) ? window.PRESETS : [];
window.PRESETS.push({ name: "盾衛", group: "冒險者", note: "鋼灰重甲、深紅滾邊、角盔",
  part: { front:"清爽短髮", back:"無", face:"粗眉", mouth:"一字嘴", top:"鎧甲", coat:"無", suit:"無", bottom:"鎧甲裙",
          under:"汗衫＋平口褲", body:"寬肩", socks:"無", shoes:"鐵靴", acc:"角盔", acc2:"無", wing:"無" },
  col: { hair:"#6b4a3a", skin:"#f6c8a0", eye:"#3a6fd8", top:"#7c8492", accent:"#a83240", tie:"#a83240", coat:"#a83240",
         suit:"#7c8492", bottom:"#7c8492", under:"#fafafc", socks:"#3c3a48", shoes:"#7c8492", acc:"#a4acb8", acc2:"#a83240", wing:"#a4acb8" } });

window.PRESETS.push({ name: "吟遊詩人", group: "冒險者", note: "酒紅斗篷披巾、貝雷帽別白花、低馬尾",
  part: { front:"中分", back:"低馬尾", face:"一般", mouth:"開口笑", top:"開領襯衫", coat:"斗篷披巾", suit:"無", bottom:"長褲",
          under:"汗衫＋平口褲", body:"直筒", socks:"無", shoes:"長靴", acc:"貝雷帽", acc2:"花", wing:"無" },
  col: { hair:"#d9965a", skin:"#ffe6d4", eye:"#2f9e6e", top:"#fafafc", accent:"#e8c040", tie:"#e8c040", coat:"#7c2c44",
         suit:"#7c2c44", bottom:"#c9b08a", under:"#fafafc", socks:"#3c3a48", shoes:"#6b4a3a", acc:"#7c2c44", acc2:"#fafafc", wing:"#fafafc" } });

window.PRESETS.push({ name: "偵探", group: "城鎮與其他", note: "米色風衣、棕紳士帽、襯衫領帶",
  part: { front:"側分短髮", back:"無", face:"帥氣", mouth:"一字嘴", top:"襯衫領帶", coat:"風衣", suit:"無", bottom:"西裝褲",
          under:"汗衫＋平口褲", body:"直筒", socks:"短襪", shoes:"皮鞋", acc:"紳士帽", acc2:"無", wing:"無" },
  col: { hair:"#4a3228", skin:"#ffdcc0", eye:"#5a8a6a", top:"#fafafc", accent:"#fafafc", tie:"#a83a3a", coat:"#c8a878",
         suit:"#6b4a3a", bottom:"#5a4438", under:"#fafafc", socks:"#3c3a48", shoes:"#4a2c24", acc:"#6b4a3a", acc2:"#f8e070", wing:"#fafafc" } });

window.PRESETS.push({ name: "煉金術士", group: "城鎮與其他", note: "白大褂、綠高領、頭上護目鏡、低馬尾",
    part: { front:"中分", back:"低馬尾", face:"一般", mouth:"一般", top:"高領毛衣", coat:"白大褂", suit:"無", bottom:"工作褲",
            under:"汗衫＋平口褲", body:"直筒", socks:"短襪", shoes:"工作靴", acc:"護目鏡（頭上）", acc2:"無", wing:"無" },
    col: { hair:"#b0582e", skin:"#ffe6d4", eye:"#8a4fd0", top:"#2f9e6e", accent:"#e8c040", tie:"#8a4fd0", coat:"#fafafc",
           suit:"#2f9e6e", bottom:"#5a6070", under:"#fafafc", socks:"#3c3a48", shoes:"#7a4a22", acc:"#5aa86a", acc2:"#e8c040", wing:"#fafafc" } });

window.PRESETS.push({ name: "運動少女", group: "城鎮與其他", note: "紅白球衣、深藍短褲、高馬尾、白頭帶",
    part: { front:"眉上瀏海", back:"高馬尾", face:"一般", mouth:"貓嘴", top:"球衣", coat:"無", suit:"無", bottom:"短褲",
            under:"運動內衣＋平口褲", body:"收腰", socks:"短襪", shoes:"運動鞋", acc:"頭帶", acc2:"無", wing:"無" },
    col: { hair:"#c87840", skin:"#ffdcc0", eye:"#3a6fd8", top:"#d63442", accent:"#fafafc", tie:"#fafafc", coat:"#d63442",
           suit:"#d63442", bottom:"#34406e", under:"#fafafc", socks:"#fafafc", shoes:"#d63442", acc:"#fafafc", acc2:"#f8e070", wing:"#fafafc" } });

window.PRESETS.push({ name: "太空飛行員", group: "冒險者", note: "銀灰太空衣、橘色環、玻璃頭盔",
    part: { front:"兩側推短", back:"無", face:"一般", mouth:"跟表情", top:"無", coat:"無", suit:"太空衣", bottom:"無",
            under:"汗衫＋平口褲", body:"直筒", socks:"無", shoes:"靴子", acc:"太空頭盔", acc2:"無", wing:"無" },
    col: { hair:"#6b4a3a", skin:"#ffdcc0", eye:"#3a6fd8", top:"#fafafc", accent:"#e87830", tie:"#3a6fd8", coat:"#9aa0ac",
           suit:"#c0c6d0", bottom:"#9aa0ac", under:"#fafafc", socks:"#3c3a48", shoes:"#9aa0ac", acc:"#c0c6d0", acc2:"#f8e070", wing:"#fafafc" } });
