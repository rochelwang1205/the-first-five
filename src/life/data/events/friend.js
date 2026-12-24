import { c, age, has, single, since, working } from "./helpers";
import { buyAsset } from "../../engine/finance";

export default [
  {
    id: "r_zhe_mlm", cat: "friend", w: 3, age: [23, 28], who: "zhe", when: (s) => s.friends.zhe > 25, title: "阿哲要跟你「分享一個機會」", term: "mlm",
    text: "他穿著不合身的西裝，約在一間飯店大廳。旁邊坐著一位笑容很大的「上線」。桌上有一張金字塔圖，他說那不是金字塔，是「倒過來的漏斗」。",
    choices: [
      c("聽完，然後單獨帶他去吃滷肉飯", "吃到第二碗，他小聲說他刷了八萬元進貨。你陪他查到猶豫期內可以退出，隔天一起去辦了退貨。", { zhe: 20, wisdom: 6, mood: 4, flag: "savedZhe" }, { cost: 200 }),
      c("看在朋友份上買一套", "一箱保健食品放在你床底下。過期的那天，你剛好在找拖鞋。", { zhe: 6, mood: -4, wisdom: 3 }, { cost: 12000 }),
      c("直接走人", "他傳來「你不懂夢想」。你打了一大段回覆，最後全部刪掉。", { zhe: -20, mood: -4 }),
    ],
  },
  {
    id: "r_zhe_food", cat: "friend", w: 4, age: [27, 34], who: "zhe", when: (s) => s.friends.zhe > 35, title: "阿哲這次是認真的", term: "duediligence",
    text: "他把一碗牛肉麵放在你面前，不說話，只是看著你吃。湯頭濃得不像話。「我學了三年。」他拿出一本手寫的帳本，每一頁都算到個位數。「我想開店，還差 {300000}。」",
    choices: [
      c("入股，但把股份和退場條件寫清楚", [
        [0.62, "開幕第三個月，門口開始排隊。他把第一筆分紅放在信封裡，信封上寫著「不是機會，是麵」。", { zhe: 22, mood: 12, log: "入股阿哲的牛肉麵店。", flag: "noodle", queue: { r_zhe_noodle: 8 } }],
        [0.38, "撐了十四個月，房東把店面收回去。他把剩下的設備賣掉，還了你三成，一毛都沒有少報。", { zhe: 10, cash: 90000, mood: -4, wisdom: 6 }],
      ], null, { cost: 300000 }),
      c("不投錢，但幫他做菜單和行銷", "你拍了照、寫了文案。開幕那天來了七十個人，他在廚房裡手忙腳亂地對你比愛心。", { zhe: 17, network: 6, skill: 3, stress: 3, mood: 7 }),
      c("提醒他餐飲業的倒閉率", "他點點頭，把帳本收好。「我知道，我都算過了。」你忽然覺得，他變了，而你沒有注意到。", { zhe: -6, wisdom: 2 }),
    ],
  },
  {
    id: "r_zhe_noodle", manual: true, cat: "friend", who: "zhe", title: "第二家分店", term: "equity",
    text: "阿哲打來，背景是炒菜聲：「有人要買下我們的品牌，也可以自己開第二家。你是股東，你說呢？」",
    choices: [
      c("賣，把成果收進口袋", "你們在律師樓簽完字，又回到第一家店，坐在當年那張桌子。他說：「還是這碗最好吃。」", { cash: 980000, zhe: 14, mood: 14, log: "賣掉牛肉麵品牌的股份。", tone: "good" }),
      c("開第二家", [
        [0.6, "第二家也開始排隊。每年過年，他都親自送來一筆分紅，還有一鍋湯。", { cash: 420000, zhe: 18, mood: 13, network: 5 }],
        [0.4, "第二家賠掉了第一家賺的。你們關掉它，守住了原本的那碗麵。", { cash: 150000, zhe: 10, wisdom: 5, mood: -2 }],
      ]),
    ],
  },
  {
    id: "r_zhe_missing", cat: "friend", w: 4, age: [29, 38], who: "zhe", when: (s) => s.friends.zhe < 28, title: "阿哲已讀不回", term: null,
    text: "你們的對話停在兩年前的一個貼圖。朋友說他搬回老家了，手機號碼也換了。",
    choices: [
      c("搭車去找他", "他開門時愣住了，鬍子很長。你們坐在門口的塑膠椅上，喝完了一手啤酒。他說：「你怎麼知道我需要人來。」", { zhe: 38, mood: 13, stress: -5 }, { cost: 1600 }),
      c("寫一封信", "三個月後，你收到一箱芒果。沒有寄件人，但你認得那個字。", { zhe: 22, mood: 7 }),
      c("有些朋友就是會走散", "你把貼圖往上滑，看到大四那年的合照。你們都瘦得可笑。", { mood: -5 }),
    ],
  },
  {
    id: "r_yun_hike", cat: "friend", w: 3, age: [23, 34], who: "yun", title: "小芸約你爬山", term: null,
    text: "「不用錢，風景又好，還附贈運動。」她準備了兩顆飯糰，成本精確到 {30}。",
    choices: [
      c("去", "你在第三個彎就喘不過氣。她在前面等你，沒有說話，只是把水遞過來。山頂的雲很低，你們躺著看了一個小時。", { yun: 12, health: 6, mood: 11, stress: -10 }),
      c("提議改成吃到飽", "她猶豫了十秒，查了折價券。「好，但是要吃回本。」你們吃到走路回家。", { yun: 9, mood: 8, health: -2 }, { cost: 899 }),
      c("這週末想在家", "她傳來山頂的照片，兩顆飯糰，一顆是你的。", { yun: -5, stress: -3 }),
    ],
  },
  {
    id: "r_yun_sick", cat: "friend", w: 4, age: [29, 36], who: "yun", when: (s) => s.friends.yun > 30, title: "小芸沒有來上瑜伽", term: "medical",
    text: "她傳來病房的照片，語氣輕描淡寫：「小手術，自費的部分有點貴，還好我有保險跟預備金。」最後一行寫著：「有點無聊。」",
    choices: [
      c("帶著桌遊和粥出現在病房", "你們玩了三個小時，隔壁床的阿姨也加入了。阿姨贏了。", { yun: 22, mood: 9 }, { cost: 600 }),
      c("傳一個打氣的長訊息", "她回：「我看了四次。」", { yun: 11, mood: 4 }),
      c("問她保單怎麼買的", "她在病床上傳來一份清單。真正的朋友，連打點滴時都願意幫你比較條款。", { yun: 5, wisdom: 5, run: (s) => { s.insurance.med = true; } }),
    ],
  },
  {
    id: "r_yun_soft", cat: "friend", w: 5, age: [30, 38], who: "yun", when: (s) => has(s, "yunSoft"), title: "小芸的長假", term: "opportunity",
    text: "她站在機場，背著一個比她還大的背包。「你上次問我累不累，我想了三年。」她要去歐洲走路，走八百公里。",
    choices: [
      c("請假陪她走最後一百公里", "你的腳起了七個水泡。走進廣場的那一刻，兩個人抱在一起，旁邊的陌生人都在鼓掌。", { yun: 28, mood: 21, health: 6, stress: -18, log: "和小芸在西班牙走了最後一百公里。", tone: "good" }, { cost: 72000 }),
      c("每天等她傳照片來", "第三十三天，是一張空蕩蕩的路，中間有一隻狗。她寫：「我今天沒有算錢。」", { yun: 16, mood: 9 }),
    ],
  },
  {
    id: "r_new_friend", cat: "friend", w: 2, age: [25, 38], when: (s) => s.time.social >= 1, title: "羽球場上的陌生人", term: null,
    text: "少一個人，他們在門口問你要不要一起。你已經八年沒有拿過球拍了。",
    choices: [
      c("下場", "你把球打進了燈具裡。大家笑翻了，然後把你加進群組，群組名稱改成「燈泡羽球隊」。", { health: 5, mood: 10, network: 8, stress: -6 }, { cost: 500 }),
      c("謝謝，下次", "你坐在看台上看了一會。有個人殺球時會喊自己的名字。", { mood: 2 }),
    ],
  },
  {
    id: "r_funeral", cat: "friend", w: 1.8, age: [30, 40], title: "三十幾歲的告別式", term: "estate",
    text: "大學同學，心肌梗塞。他的孩子兩歲，穿著小小的黑外套，在每一張椅子之間跑來跑去。",
    choices: [
      c("回家後，寫下自己的保險受益人和重要資訊", "你把清單封進信封，放在家人知道的地方。寫完後，你去抱了一下你愛的人。", { wisdom: 8, mood: -5, stress: 2, run: (s) => { s.insurance.life = true; } }),
      c("約大學那群人聚一次", "十一個人，沒有人遲到。你們決定以後每年都要見面，而且這次是認真的。", { mood: 4, network: 6, zhe: 7, yun: 7 }, { cost: 1500 }),
      c("去做一次完整的健康檢查", "報告寫著「建議規律運動」。你把它貼在門上。", { health: 6, wisdom: 3 }, { cost: 16000 }),
    ],
  },
  {
    id: "r_flatter", cat: "friend", w: 1.8, age: [26, 38], when: (s) => s.cash + s.deposit > 800000 * s.eco.cpi, title: "忽然多出來的朋友", term: "duediligence",
    text: "自從同學會上有人說你「混得不錯」，你收到了四個投資邀約、三個募資計畫，還有一位小學同學，想聊聊「資產配置」。",
    choices: [
      c("一律回覆：「我的錢都有固定計畫了。」", "你發現這句話好用得驚人。沒有人能反駁一個計畫。", { wisdom: 6, stress: -2 }),
      c("挑一個聽起來有趣的投一點", [
        [0.3, "一間做手工皂的小公司，竟然慢慢賺錢了。你家的肥皂從此用不完。", { cash: 60000, mood: 6 }],
        [0.7, "計畫沒有失敗，只是再也沒有人更新。", { cash: -80000, mood: -5, wisdom: 5 }],
      ]),
    ],
  },
  {
    id: "r_book", cat: "friend", w: 1.6, age: [24, 38], title: "讀書會", term: "compound",
    text: "社區圖書館貼出海報：每月一本書，這個月讀的是一本談金錢和心理的書。參加者有退休老師、計程車司機，還有一個高中生。",
    choices: [
      c("報名", "計程車司機說：「我這輩子最貴的一課，就是不好意思說不。」你把這句話抄在書的第一頁。", { wisdom: 7, network: 5, mood: 6 }),
      c("自己借回家看", "你讀到第三章，放在枕頭邊兩個月。它每天都看著你。", { wisdom: 3 }),
    ],
  },
  {
    id: "r_cat", cat: "life", w: 3, age: [23, 36], when: (s) => !s.pet && s.home.type !== "share", title: "跟著你回家的貓", term: "tco",
    text: "牠從巷口跟到樓梯口，再跟到三樓。你打開門，牠走進去，繞了一圈，在你最好的那件外套上坐了下來。",
    choices: [
      c("好吧，你贏了", "獸醫說牠大約兩歲，健康，而且非常有主見。你的生活多了一筆固定支出，和一個每天等你回家的理由。", { mood: 15, stress: -8, run: (s) => { s.pet = { name: ["麻糬", "米粉", "豆漿", "阿橘"][(s.seed >>> 5) % 4], since: s.q }; s.log.push({ q: s.q, text: `貓咪${s.pet.name}搬了進來。`, tone: "good" }); } }, { cost: 6500 }),
      c("幫牠找一個適合的家", "兩週後，一對老夫妻把牠接走了。他們每個月都會傳照片來。", { mood: 7, network: 3 }, { cost: 1500 }),
      c("輕輕把牠帶回巷口", "牠看了你一眼。那天晚上下雨，你下樓找了兩次。", { mood: -6 }),
    ],
  },
  {
    id: "r_cat_vet", cat: "life", w: 3, when: (s) => s.pet && s.q - s.pet.since > 10, title: "{pet}不吃飯", term: "emergency",
    text: "平常聽到罐頭聲就衝過來的{pet}，今天只是看了一眼。獸醫說要住院，費用大約 {38000}。",
    choices: [
      c("治療", "你每天下班去看牠十五分鐘。第五天，牠在籠子裡對你大聲抱怨，你高興得差點哭出來。", { mood: 9, stress: 4 }, { cost: 38000 }),
      c("請獸醫用最基本的方式照顧", "牠回家了，瘦了一點，窩在你最好的那件外套上。你們一起度過了很安靜的一個冬天。", { mood: -4, stress: 3 }, { cost: 9000 }),
    ],
  },
  {
    id: "r_plant", cat: "life", w: 1.6, title: "陽台上的第一盆植物", term: null,
    text: "老闆說這個很好養，「連放著不管都不會死」。你覺得他在暗示什麼。",
    choices: [
      c("買回家，取個名字", "它叫阿財。阿財長得很慢，但每一片新葉子都讓你高興一整天。", { mood: 7, stress: -5 }, { cost: 250 }),
      c("買十盆", "三個月後剩下四盆。這四盆從此所向無敵。", { mood: 6, stress: -3 }, { cost: 2200 }),
      c("你連自己都快養不活了", "老闆大笑，送了你一小株插枝。它活得比你想的久。", { mood: 5 }),
    ],
  },
  {
    id: "r_volunteer", cat: "life", w: 1.6, age: [25, 40], title: "偏鄉的理財課", term: "budget",
    text: "基金會在找志工，去國中教理財。二十八個學生，其中一個舉手問：「老師，窮人也需要學這個嗎？」",
    choices: [
      c("「最需要的就是我們。」", "你說了自己的故事，從第一份薪水開始說。下課後，那個學生把講義摺得很整齊，放進胸前的口袋。", { mood: 15, wisdom: 6, network: 4, stress: -3, flag: "teachMoney" }),
      c("捐一筆書錢就好", "你收到一張全班簽名的卡片，有一個人畫了一顆蛋。", { mood: 7 }, { cost: 5000 }),
    ],
  },
  {
    id: "r_lonely", cat: "friend", w: (s) => (s.time.social === 0 ? 4 : 0.4), once: false, cool: 14, title: "生日那天", term: null,
    text: (s) => `${age(s)} 歲的這一天，銀行、電信公司和牙醫診所都傳來了祝福。`,
    choices: [
      c("主動打給三個朋友", "第一個在開會，第二個在餵奶，第三個說：「等我，我現在過去。」", { mood: 11, zhe: 6, yun: 6 }),
      c("買一塊蛋糕給自己", "你許了三個願，第三個沒有說出來。", { mood: 6 }, { cost: 160 }),
      c("就當普通的一天", "你在十一點五十八分想起來，對著鏡子說了聲生日快樂。", { mood: -4 }),
    ],
  },
  {
    id: "r_house_party", cat: "friend", w: 2, when: (s) => s.home.type === "apt" || s.home.own, title: "第一次請朋友來家裡", term: null,
    text: "你買了太多菜，椅子不夠，有人坐在洗衣籃上。",
    choices: [
      c("煮一鍋大火鍋", "聊到凌晨兩點。有人說了一個祕密，有人說了一個夢想，沒有人看手機。", { mood: 13, network: 5, zhe: 6, yun: 6, stress: -7 }, { cost: 1800 }),
      c("叫外送，專心聊天", "披薩盒堆成一座塔。小芸把每一張發票都收走了。", { mood: 10, zhe: 4, yun: 5, network: 3 }, { cost: 2600 }),
    ],
  },
  {
    id: "r_old_teacher", cat: "friend", w: 1.2, age: [28, 40], title: "高中老師退休了", term: null,
    text: "他還記得你的座號。「你以前作文寫說，三十歲要環遊世界。」他笑著問，「現在走到哪裡了？」",
    choices: [
      c("「還在路上。」", "他點點頭，像在批改一篇作文。「還在路上就好。」", { mood: 9, stress: -4 }),
      c("回家翻出那篇作文", "字很醜，夢很大。你把它拍下來，設成桌布。", { mood: 8, skill: 1 }),
    ],
  },
  {
    id: "r_single_trip", cat: "life", w: 1.8, age: [26, 38], when: (s) => single(s) && working(s), title: "一個人環島", term: "opportunity",
    text: "九天，一台腳踏車，一件雨衣。出發前一晚你失眠了，從十二點想到三點：如果騎不完怎麼辦？",
    choices: [
      c("出發", "第四天你在壽卡哭了，第九天你回到起點。沒有人在終點等你，你對著鏡頭自己比了一個讚。", { health: 9, mood: 18, stress: -17, log: "一個人騎腳踏車環島。", tone: "good" }, { cost: 14000 }),
      c("改搭火車慢慢晃", "你在一個不認識的小站下車，吃了這輩子最好吃的炒飯。", { mood: 12, stress: -11 }, { cost: 8000 }),
    ],
  },
  {
    id: "r_zhe_thanks", cat: "friend", w: 5, age: [34, 40], who: "zhe", when: (s) => has(s, "savedZhe") && s.friends.zhe > 40, title: "阿哲的婚禮致詞", term: null,
    text: "他拿起麥克風，手還是跟當年一樣會抖。「有一年我差點賣掉自己，有個人帶我去吃了滷肉飯。」全場的人都在找是誰。",
    choices: [
      c("舉杯", "他哭得講不下去，新娘接過麥克風把稿子念完。你把面紙傳給隔壁桌的小芸，她已經用完一包了。", { zhe: 22, mood: 20, yun: 4 }, { cost: 6600 }),
    ],
  },
  {
    id: "r_help_back", cat: "friend", w: (s) => (!s.job && !s.shop ? 7 : 0), once: false, cool: 14, when: (s) => !s.job && !s.shop && (s.friends.zhe > 45 || s.friends.yun > 45) && since(s, "laidOff") > 0, title: "便當店的晚餐", term: null,
    text: "朋友知道你沒有工作，什麼都沒說，只是每個星期三都「剛好多買了一個便當」。",
    choices: [
      c("收下，並且記得", "你在備忘錄裡寫下日期。很多年後的一個星期三，你也多買了一個便當。", { mood: 11, stress: -7, zhe: 4, yun: 4, cash: 1000 }),
      c("請對方幫忙留意職缺", "三天後你收到一串連結，每一個都寫了備註：「這間老闆很好」「這間不要」。", { network: 9, mood: 6, stress: -3 }),
    ],
  },
  {
    id: "r_market", cat: "friend", w: 1.2, age: [24, 38], who: "yun", title: "二手市集", term: "waitrule",
    text: "小芸拉你去擺攤，把用不到的東西賣掉。你看著攤位上的東西，每一件都曾經是「非買不可」。",
    choices: [
      c("全部便宜賣", "那台鬆餅機被一對情侶買走了。你祝他們幸福，並且真心希望他們會用。", { cash: 5200, mood: 7, yun: 7, wisdom: 3 }),
      c("用賣掉的錢買下隔壁攤的古董燈", "小芸看著你，慢慢地搖頭，然後笑了。", { mood: 10, yun: 5, cash: 800 }),
    ],
  },
  {
    id: "r_cofounder", cat: "friend", w: 1.8, age: [28, 36], who: "yun", when: (s) => s.friends.yun > 50 && s.stat.wisdom > 45, title: "一起寫一個理財電子報", term: "sidejob",
    text: "「我有數字，你有故事。」小芸在白板上寫下第一期的標題：〈我們都買過鬆餅機〉。",
    choices: [
      c("一起做", "訂閱人數從十一人變成一萬一千人。有人寫信來說，他還清了卡債。", { side: 2, network: 11, yun: 15, mood: 11, stress: 4, cash: 60000, log: "和小芸一起寫理財電子報。", tone: "good" }),
      c("幫忙出主意就好", "她把你的名字放在致謝欄，每一期都有。", { yun: 7, mood: 4 }),
    ],
  },
  {
    id: "r_invest_club", cat: "friend", w: 1.4, age: [24, 34], title: "同事揪團買 ETF", term: "dca",
    text: "六個人約好每月同一天買進，月底一起吃飯。規則只有一條：吃飯時不准聊股價。",
    choices: [
      c("加入", "兩年後，六個人裡有五個還在買。離開的那個，是唯一一個每天看盤的人。", { wisdom: 6, network: 5, mood: 5, run: (s) => { buyAsset(s, "tw", Math.min(s.cash * 0.2, 10000)); s.budget.invest = Math.max(s.budget.invest, 3000); } }),
      c("只參加吃飯", "這完全符合規則。", { network: 4, mood: 6 }, { cost: 700 }),
    ],
  },
];
