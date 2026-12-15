/* 城鎮衛兵（2026-12-09）：RPG 城門衛兵的全套，中性。
   參考：
   - https://pixeljoint.com/pixelart/157267.htm（Guardsman，照拜占庭瓦蘭吉衛兵畫）：
     鎖子甲從罩袍下面露出一圈裙擺（waist/skirt），小尺寸靠「布的大色塊＋金屬的碎點」兩種質感對比辨認。
   - https://www.summerengine.com/asset-store/ashhaven-gate-guard-walk-cycle-0e3296a9.md（城門衛兵的造型描述）：
     鎖子甲長衫外罩粗布罩袍、皮腰帶、靴子，是最典型的「城鎮民兵」配置。
   - https://pixeljoint.com/Forum/printer_friendly_posts.asp?TID=26958（鎖子甲 WIP 的討論）：
     環太小畫不出來，用規則重複的網點（dither）暗示就好，縮小到原尺寸看會不會變成雜訊。
   跟現有的區別：鎧甲全套是整片金屬板甲；騎士服是 R 色罩袍蓋滿胸口、金色十字、護肩、深色布袖。
   城鎮衛兵是鎖子甲（固定的中性灰 Y 為底、亮 W 暗 y 的網點交錯：衣領、袖子、罩袍兩側的甲裙。
   2026-12-12 改：原本用配色 A／a，配色不是灰色時網點像花布；Y／y 是 2026-12-09 才有的固定灰，鎖子甲不再跟配色走，全套不用配色），
   罩袍（主色 2）比身體窄、從胸口垂到大腿，正中一個金色小盾紋章（中間一列暗紋，兩頭半抽列後仍看得出形狀），
   皮腰帶加金扣與皮褲（R，腰帶色），靴子用主色最暗的 4。
   背面：罩袍沒有紋章、腰帶沒有扣；其他方向照規則轉。 */
(function () {
  const V = window.VIEWS;
  const FRONT = [
    ".......OYyYSSYyYO.......",   // y19 鎖子甲的領子
    "......OyWO1221OWyO......",   // y20 肩上的鎖子甲（W 是肩頭反光）、罩袍的肩
    ".....OYyO122223OyYO.....",   // y21
    ".....OWO12GGGG23OWO.....",   // y22 紋章（金色小盾）
    ".....OyO12G44G23OyO.....",   // y23 紋章中間的暗紋（每列不同，兩頭半抽列時才不會只剩一條金槓）
    ".....OYO122GG223OYO.....",   // y24
    ".....OWO12222223OWO.....",   // y25
    ".....OyORRRGGRRrOyO.....",   // y26 皮腰帶、金扣
    ".......OWy1223yWO.......",   // y27 罩袍下片、兩側甲裙：灰底上亮（W）暗（y）的網點交錯
    ".......OYY1223YYO.......",
    ".......OyW1223WyO.......",
    ".......OYY1223YYO.......",
    ".......OOO1223OOO.......",   // y31 甲裙下緣
    ".......ORO3333ORO.......",   // y32 罩袍下緣（大腿）、皮褲
    ".......ORROOOORRO.......",
    ".......ORRO..ORrO.......",   // y34 長褲
    ".......ORRO..ORrO.......",
    ".......ORRO..ORrO.......",
    ".......O33O..O33O.......",   // y37 靴口
    ".......O44O..O44O.......",
    ".......O44O..O44O.......",
    ".......O44O..O44O.......",   // y40
  ];
  const BACK = FRONT.map((r, i) => {
    const y = 19 + i;
    if (y === 19) return r.replace("SS", "OW");
    if (y >= 22 && y <= 24) return r.replace(/[G4]/g, "2");
    if (y === 26) return r.replace("GG", "RR");
    return r;
  });
  window.EXTRA.push({ key: "suit", cat: "奇幻・傳統", item: { name: "城鎮衛兵", y: 19, rows: FRONT } });
  V["suit|城鎮衛兵"] = { ...(V["suit|城鎮衛兵"] || {}), back: { y: 19, rows: BACK } };
})();
