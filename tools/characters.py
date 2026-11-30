"""角色定義。每個角色是一個 dict，交給 spritegen.make_sheet 產生行走圖。"""

SKIN = (255, 226, 200)
SKIN_TAN = (236, 190, 150)
SKIN_PALE = (255, 236, 224)
SKIN_DARK = (176, 120, 88)
W_ = (250, 250, 252)
NAVY = (44, 56, 96)
BLACK = (46, 46, 58)
RED = (214, 48, 60)
BROWN_SHOE = (104, 66, 48)
BLACK_SHOE = (52, 46, 56)


def hair(c, **kw):
    d = dict(c=c)
    d.update(kw)
    return d


def fit(top, tc, **kw):
    d = dict(top=top, tc=tc)
    d.update(kw)
    return d


# ===== 你的原創角色重繪 =====
REDRAW = [
    dict(name="Natsumi_Red", zh="夏實（紅髮巫女）", skin=SKIN_PALE, eyes=(214, 60, 70),
         hair=hair((150, 44, 60), bangs="hime", lock=33, lockw=14, back=38),
         outfit=fit("kimono", W_, ac=RED, sleeve="wide", bottom="skirt", bc=RED, hem=41,
                    socks="ankle", sc=W_, shoes=RED),
         acc=[("horns", (205, 60, 60)), "crown", "hairties"]),
    dict(name="Natsumi_Pink", zh="夏實（粉髮巫女）", skin=SKIN_PALE, eyes=(222, 70, 90),
         hair=hair((255, 190, 205), bangs="hime", lock=33, lockw=14, back=38),
         outfit=fit("kimono", W_, ac=RED, sleeve="wide", bottom="skirt", bc=RED, hem=41,
                    socks="ankle", sc=W_, shoes=RED),
         acc=[("horns", (205, 60, 60)), "crown", "hairties"]),
    dict(name="Rika_Beo", zh="Rika（雙馬尾紅緞帶）", skin=SKIN, eyes=((214, 50, 64), (70, 110, 220)),
         hair=hair((214, 196, 166), bangs="straight", lock=30, extra="twin", tail=38, tie=(170, 30, 40)),
         outfit=fit("blazer", W_, shirt=W_, tie=RED, bow=True, sleeve="short", bottom="skirt",
                    bc=(196, 44, 56), hemline=W_, socks="knee", sc=W_, shoes=(150, 40, 50)),
         acc=[("ribbon", (176, 30, 44)), "plush"]),
    dict(name="Rika_Lilith", zh="Lilith（兔耳女僕）", skin=SKIN_PALE, eyes=((214, 50, 64), (70, 110, 220)),
         hair=hair((240, 220, 180), bangs="straight", lock=28, extra="twin", tail=30, tie=(150, 200, 240)),
         outfit=fit("maid", (120, 160, 220), tie=(90, 130, 210), sleeve="short", bottom="skirt",
                    bc=(120, 160, 220), hem=41, socks="knee", sc=W_, shoes=(90, 120, 190)),
         acc=[("bow", (150, 205, 245)), ("bunny", (248, 238, 214))]),
    dict(name="Rika_Liss", zh="Liss（長髮咖啡緞帶）", skin=SKIN, eyes=((214, 50, 64), (70, 110, 220)),
         hair=hair((206, 190, 164), bangs="parted", lock=34, back=40),
         outfit=fit("cardigan", (236, 228, 214), tie=(150, 40, 50), bow=True, bottom="skirt",
                    bc=(170, 40, 54), socks="knee", sc=W_, shoes=(150, 40, 50)),
         acc=[("ribbon", (120, 76, 52)), ("bunny", (206, 190, 164))]),
    dict(name="Rika99", zh="Rika99（兔耳白外套）", skin=SKIN, eyes=((214, 60, 110), (70, 90, 220)),
         hair=hair((226, 190, 120), bangs="swept", lock=32, back=36, extra="sidepony", tail=36,
                   tie=(190, 40, 60)),
         outfit=fit("coat", W_, shirt=(250, 230, 150), tie=(60, 110, 200), bottom="shorts",
                    bc=(60, 60, 80), socks="knee", sc=W_, shoes=BLACK_SHOE),
         acc=[("bunny", (226, 190, 120)), ("ribbon", (190, 40, 60))]),
    dict(name="K", zh="K（金髮少年）", skin=SKIN, eyes=(90, 70, 50), eye_style="closed", blush=False,
         hair=hair((246, 200, 80), bangs="spiky", lock=22, spikes=True, strands=(20, 27)),
         outfit=fit("blazer", (150, 104, 44), tie=RED, bottom="pants", bc=(58, 58, 70),
                    shoes=(130, 40, 40))),
    dict(name="Rabbit_BlueDress", zh="藍洋裝兔子", skin=(176, 180, 196), eyes=(40, 40, 60), eye_style="dot",
         bald=True, blush=True, snout=(255, 150, 170), mouth="dot", hair=hair((176, 180, 196)),
         outfit=fit("maid", (80, 130, 220), tie=RED, sleeve="short", bottom="skirt", bc=(80, 130, 220),
                    hem=42, shoes=(176, 180, 196)),
         acc=[("bunny", (176, 180, 196))]),
    dict(name="Penguin_DarkBlue", zh="深藍企鵝", kind="penguin", body=(62, 74, 110)),
]

# ===== 新角色：校園 =====
SCHOOL = [
    dict(name="Sailor_Yuki", zh="水手服・黑長直", skin=SKIN_PALE, eyes=(90, 70, 160),
         hair=hair((52, 48, 74), bangs="hime", lock=32, back=40),
         outfit=fit("sailor", W_, ac=NAVY, tie=RED, sleeve="short", bottom="skirt", bc=NAVY,
                    socks="knee", sc=BLACK, shoes=BROWN_SHOE)),
    dict(name="Sailor_Haru", zh="水手服・橘髮短馬尾", skin=SKIN, eyes=(60, 150, 90), mouth="open",
         hair=hair((240, 140, 70), bangs="swept", lock=25, extra="pony", tail=28, tie=(250, 220, 90)),
         outfit=fit("sailor", W_, ac=(60, 130, 110), tie=(250, 210, 80), sleeve="short", bottom="skirt",
                    bc=(60, 130, 110), socks="ankle", sc=W_, shoes=BROWN_SHOE),
         acc=["ahoge"]),
    dict(name="Blazer_Mio", zh="西裝外套・棕髮馬尾", skin=SKIN, eyes=(170, 100, 50),
         hair=hair((130, 84, 60), bangs="parted", lock=28, extra="pony", tail=36, tie=(90, 150, 230)),
         outfit=fit("blazer", (70, 80, 120), tie=(200, 50, 70), bow=True, bottom="skirt",
                    bc=(150, 60, 70), hemline=(210, 120, 120), socks="knee", sc=NAVY, shoes=BROWN_SHOE)),
    dict(name="Cardigan_Sora", zh="針織衫・水藍鮑伯頭", skin=SKIN_PALE, eyes=(70, 150, 210),
         hair=hair((150, 200, 235), bangs="straight", lock=28, back=30, backw=13),
         outfit=fit("cardigan", (250, 226, 170), tie=(70, 130, 200), bow=True, bottom="skirt",
                    bc=(90, 110, 160), socks="tights", sc=(60, 60, 76), shoes=BROWN_SHOE),
         acc=["glasses"]),
    dict(name="Gakuran_Ren", zh="立領學生服・黑髮少年", skin=SKIN, eyes=(60, 80, 130), blush=False,
         hair=hair((44, 44, 60), bangs="spiky", lock=22, spikes=True, strands=(20, 27)),
         outfit=fit("gakuran", (44, 46, 62), bottom="pants", bc=(44, 46, 62), shoes=(90, 60, 44))),
    dict(name="Blazer_Kai", zh="西裝外套・眼鏡班長", skin=SKIN, eyes=(70, 110, 90), blush=False,
         hair=hair((90, 70, 60), bangs="swept", lock=22),
         outfit=fit("blazer", (60, 90, 80), tie=(40, 60, 120), bottom="pants", bc=(90, 90, 104),
                    shoes=BLACK_SHOE),
         acc=["glasses"]),
    dict(name="Gym_Aoi", zh="體育服・短髮運動少女", skin=SKIN_TAN, eyes=(220, 130, 40), mouth="open",
         hair=hair((70, 60, 90), bangs="swept", lock=23),
         outfit=fit("tee", W_, ac=(40, 90, 200), slc=W_, sleeve="short", bottom="shorts",
                    bc=(40, 70, 170), socks="ankle", sc=W_, shoes=W_)),
    dict(name="Gym_Taiga", zh="體育服・熱血少年", skin=SKIN_TAN, eyes=(190, 60, 40), mouth="open", blush=False,
         hair=hair((200, 70, 50), bangs="spiky", lock=22, spikes=True, strands=(20, 27)),
         outfit=fit("tee", W_, ac=(210, 50, 50), sleeve="short", bottom="shorts", bc=(190, 40, 50),
                    socks="ankle", sc=W_, shoes=W_),
         acc=[("scarf", (255, 255, 255))]),
    dict(name="Hoodie_Nico", zh="連帽衫・貓耳少女", skin=SKIN, eyes=(240, 190, 50), mouth="cat",
         hair=hair((250, 240, 235), bangs="straight", lock=27, back=31, backw=12),
         outfit=fit("hoodie", (255, 150, 170), bottom="shorts", bc=(60, 60, 80), socks="knee",
                    sc=(60, 60, 80), shoes=(255, 150, 170)),
         acc=["cat", "tail"]),
    dict(name="Teacher_Shiori", zh="老師・包頭套裝", skin=SKIN, eyes=(120, 80, 150),
         hair=hair((110, 60, 90), bangs="parted", lock=26, extra="buns"),
         outfit=fit("blazer", (80, 70, 100), tie=None, bottom="skirt", bc=(80, 70, 100), hem=42,
                    socks="tights", sc=(70, 60, 76), shoes=BLACK_SHOE),
         acc=["glasses"]),
    dict(name="Nurse_Mint", zh="保健室老師・白袍", skin=SKIN_PALE, eyes=(60, 170, 150),
         hair=hair((120, 210, 190), bangs="parted", lock=32, back=37),
         outfit=fit("coat", W_, shirt=(255, 180, 190), tie=None, bottom="long", bc=W_,
                    shoes=(240, 240, 245))),
    dict(name="Transfer_Luna", zh="轉學生・銀髮雙丸子", skin=SKIN_DARK, eyes=(120, 220, 230),
         hair=hair((226, 226, 240), bangs="straight", lock=30, extra="buns", tie=(240, 90, 120)),
         outfit=fit("sailor", (60, 60, 80), ac=(230, 80, 110), tie=W_, stripe=W_, bottom="skirt",
                    bc=(60, 60, 80), hemline=(230, 80, 110), socks="knee", sc=W_, shoes=BLACK_SHOE)),
]

# ===== 新角色：奇幻 / 其他風格 =====
FANTASY = [
    dict(name="Witch_Vio", zh="魔女", skin=SKIN_PALE, eyes=(170, 80, 220),
         hair=hair((250, 210, 110), bangs="straight", lock=33, back=38),
         outfit=fit("robe", (70, 50, 110), ac=(240, 200, 80), bottom="long", bc=(70, 50, 110),
                    shoes=(90, 60, 50)),
         acc=["witch"]),
    dict(name="Maid_Noir", zh="經典女僕", skin=SKIN, eyes=(150, 60, 70),
         hair=hair((60, 50, 60), bangs="straight", lock=28, extra="twin", tail=32, tie=W_),
         outfit=fit("maid", (56, 52, 70), tie=RED, bottom="skirt", bc=(56, 52, 70), hem=42,
                    socks="tights", sc=W_, shoes=BLACK_SHOE),
         acc=["headdress"]),
    dict(name="Knight_Leon", zh="騎士", skin=SKIN, eyes=(60, 110, 200), blush=False,
         hair=hair((230, 190, 110), bangs="swept", lock=23),
         outfit=fit("armor", (176, 186, 204), bottom="pants", bc=(90, 100, 130), shoes=(110, 80, 60)),
         acc=[("cape", (40, 80, 170))]),
    dict(name="Angel_Sera", zh="天使", skin=SKIN_PALE, eyes=(90, 170, 240),
         hair=hair((255, 240, 190), bangs="parted", lock=34, back=40),
         outfit=fit("robe", W_, ac=(255, 215, 110), bottom="long", bc=W_, shoes=(240, 220, 160)),
         acc=["wings", "halo"]),
    dict(name="Demon_Rue", zh="小惡魔", skin=(236, 214, 226), eyes=(250, 200, 60), eye_style="sharp",
         mouth="cat",
         hair=hair((110, 60, 150), bangs="swept", lock=30, extra="twin", tail=34, tie=(40, 36, 50)),
         outfit=fit("tee", (50, 44, 60), ac=(220, 60, 120), sleeve="short", bottom="skirt",
                    bc=(140, 40, 90), socks="tights", sc=(50, 44, 60), shoes=(140, 40, 90)),
         acc=[("horns", (60, 40, 60)), "dwings"]),
    dict(name="Fox_Kon", zh="狐耳和服", skin=SKIN, eyes=(230, 150, 40),
         hair=hair((250, 190, 90), bangs="hime", lock=32, back=37),
         outfit=fit("kimono", (250, 240, 225), ac=(60, 100, 170), sleeve="wide", bottom="long",
                    bc=(60, 100, 170), shoes=(150, 60, 50)),
         acc=["cat", "tail"]),
    dict(name="Penguin_Pink", zh="粉紅企鵝", kind="penguin", body=(240, 140, 170), bow=(120, 190, 250)),
    dict(name="Penguin_Mint", zh="薄荷企鵝", kind="penguin", body=(70, 170, 160), bow=(250, 210, 80)),
]

GROUPS = [("redraw", "原創角色重繪", REDRAW), ("school", "新角色・校園", SCHOOL),
          ("fantasy", "新角色・奇幻與吉祥物", FANTASY)]
