/* 建議顏色（2026-12-10）：有些部件要配對的顏色才像（白大褂要白、頭盔要灰），預設色卡不會跟著部件換。
   window.SUGGEST["部件名稱"] = { main, accent, tie }（值是 #rrggbb，或 "@色卡" 複製另一格當下的顏色）：在介面點選這個部件時，把顏色換成建議色。
   main 是該部位自己的色卡（全套＝全套色、外套＝外套色、配件＝配件色；戴在「配件 2」就換配件 2 的顏色），
   accent、tie 是共用的「配色」「領結・腰帶」。只在介面點選時套用（pickPart），預設角色、匯入、隨機、存檔還原都不套。
   換到別的部件時，如果那格顏色還是當初套的建議色（使用者沒有自己改過），會換回套用前的顏色。
   不想要建議色：套用後直接在色卡點別的顏色即可。
   參考：Gacha／LPC 這類換裝產生器的部件多半自帶預設色（LPC 每個部件的變體就是一組固定配色），
   https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator
   借鏡：部件第一次穿上就該是「看得出是什麼」的顏色，使用者再往下改。 */
(function () {
  const WHITE = "#fafafc", BLACK = "#2e2c38", STEEL = "#9aa0ac", SILVER = "#c0c6d0", STRAW = "#e8d49a", RED = "#c83c46", GOLD = "#e8c040";
  window.SUGGEST = {
    /* 外套 */
    "白大褂": { main: WHITE },
    "吸血鬼斗篷": { main: BLACK },
    "紳士帽": { main: "#6b4a3a" },
    /* 全套 */
    "鎧甲全套": { main: STEEL },
    "太空衣": { main: WHITE },
    "護士服": { main: WHITE },
    "廚師服": { main: WHITE },
    "巫女服": { main: WHITE },
    "魔法學院袍": { main: BLACK },
    "燕尾服": { main: BLACK },
    "修女服": { main: BLACK },
    "聖誕裝": { main: RED },
    /* 上衣、下身、鞋子 */
    "鎧甲": { main: STEEL },
    "輕甲": { main: STEEL },
    "鎧甲裙": { main: STEEL },
    "鐵靴": { main: STEEL },
    /* 配件 */
    "騎士頭盔": { main: SILVER },
    "角盔": { main: SILVER },
    "太空頭盔": { main: WHITE },
    "護士帽": { main: WHITE },
    "廚師帽": { main: WHITE },
    "頭紗": { main: WHITE },
    "斗笠": { main: STRAW },
    "草帽": { main: STRAW },
    "聖誕帽": { main: RED },
    "皇冠": { main: GOLD },
    "光環": { main: "#f8e070" },
    "修女頭巾": { main: BLACK },
    "禮帽": { main: BLACK },
    "學士帽": { main: BLACK },
    /* 跟另一個部位同色（"@色卡"，pickPart 的 linkedColor）：獸耳、尾巴跟頭髮；動物帽兜跟全套（動物睡衣）。
       參考：Picrew 的「色リンク」把前髮、後髮這類要一起換色的部件綁在一起 https://support.picrew.me/en/creator_functions/color_link_settings
       借鏡：只在點選當下複製一次，之後各自可改（不做持續連動，免得使用者想要不同色時改不動）。 */
    "貓耳": { main: "@hair" },
    "狐耳": { main: "@hair" },
    "狼耳": { main: "@hair" },
    "狗耳": { main: "@hair" },
    "垂耳兔耳": { main: "@hair" },
    "狐尾": { main: "@hair" },
    "狼尾巴": { main: "@hair" },
    "貓尾": { main: "@hair" },
    "動物帽兜": { main: "@suit" },
  };
})();
