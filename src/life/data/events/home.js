import { c, age, atHome, has, owning, renting, together, parent, months, working } from "./helpers";
import { CITIES } from "../../engine/params";
import { moveTo } from "../../engine/housing";
import { homeValue } from "../../engine/finance";
import { money } from "../../engine/util";

export default [
  {
    id: "h_leave_nest", cat: "home", w: 5, age: [23, 27], when: atHome, title: "晚餐桌上的安靜", term: "opportunity",
    text: "媽媽問你幾點回家，爸爸問你為什麼還沒睡。你愛他們，但房間的門好像越來越薄了。",
    choices: [
      c("搬出去，租一間雅房", "第一個晚上，隔壁的人在練吉他，水壓很小，你躺在新床上笑了出來。", { mood: 8, stress: 3, parents: -3, run: (s) => { moveTo(s, "share"); } }),
      c("留下來，每月固定拿錢回家", "你把這件事講清楚：不是房租，是一起生活。媽媽把錢收進抽屜，第二天桌上多了你愛吃的魚。", { parents: 8, mood: 2, run: (s) => { s.budget.family = Math.max(1, s.budget.family); } }),
      c("留下來，把省下的房租全存起來", "你在牆上貼了一個目標數字。忍耐有期限的時候，就不那麼難。", { wisdom: 4, stress: 3, run: (s) => { s.budget.invest += 5000; } }),
    ],
  },
  {
    id: "h_contract", cat: "home", w: 7, when: (s) => renting(s) && s.q < 30, title: "房東遞來的合約", term: "lease",
    text: "合約上寫著「不得申報租金、不得遷戶籍」。房東陳太太笑著說：「大家都這樣簽啦，水電一度六塊。」",
    choices: [
      c("指出這些條款是無效的", [
        [0.6, "你把定型化契約的規定拿給她看。她戴上老花眼鏡讀了很久：「這樣喔，那改一下。」", { wisdom: 7, stress: 2, run: (s) => { s.home.subsidy = true; } }],
        [0.4, "她說那租給別人好了。你又多看了六間房子，最後找到一個願意好好簽約的。", { wisdom: 5, stress: 6, cash: -3000, run: (s) => { s.home.subsidy = true; } }],
      ]),
      c("簽了，但偷偷申請租金補貼", "申請租金補貼不需要房東同意。補助下來時，你才發現這件事這麼簡單。", { wisdom: 5, run: (s) => { s.home.subsidy = true; } }),
      c("直接簽", "鑰匙交到你手上。你沒有看第七條，它在一年後變得很重要。", { mood: 2, flag: "badLease" }),
    ],
  },
  {
    id: "h_deposit", cat: "home", w: 5, when: (s) => renting(s) && has(s, "badLease"), title: "押金不退", term: "lease",
    text: "陳太太指著牆上一個釘孔：「這個要扣一萬。」那個洞，你搬進來的時候就在了。",
    choices: [
      c("拿出入住時拍的照片", [
        [0.5, "你翻到第一天的照片，釘孔清清楚楚。她嘟囔了幾句，還是還了。", { wisdom: 4, mood: 4, unflag: "badLease" }],
        [0.5, "你翻遍手機，一張都沒有。你從此搬家第一件事就是錄影。", { cash: -10000, wisdom: 6, mood: -5, unflag: "badLease" }],
      ]),
      c("申請租賃調解", "調解委員聽完兩邊，各讓一步。你拿回一半，也拿回一點自信。", { cash: -5000, wisdom: 6, stress: 4, unflag: "badLease" }),
    ],
  },
  {
    id: "h_rent_up", cat: "home", w: 2.4, once: false, cool: 10, when: (s) => renting(s) && s.q - s.home.since > 4, title: "「下個月開始漲一千五」", term: "lease",
    text: "房東說附近都漲了。你查了一下，附近確實漲了，但沒有漲那麼多。",
    choices: [
      c("談談看：你是準時繳租的好房客", [
        [(s) => 0.4 + s.stat.network / 160, "你提出簽兩年約，換取不漲。房東想了想，好房客也不好找。", { wisdom: 4, mood: 4 }],
        [0.4, "最後漲了八百。也算是談過了。", { run: (s) => { s.home.deal *= 1.07; }, wisdom: 2 }],
      ]),
      c("接受", "搬一次家要兩個月押金、一天假和一整個星期的腰痛。你決定不搬。", { run: (s) => { s.home.deal *= 1.13; } }),
      c("趁機搬去更喜歡的地方", "新房間朝東，早上六點就有陽光，你決定買一個窗簾。", { mood: 5, stress: 4, run: (s) => { moveTo(s, s.home.type); } }),
    ],
  },
  {
    id: "h_roommate", cat: "home", w: 4, when: (s) => renting(s) && s.home.type === "share", title: "室友的碗", term: null,
    text: "水槽裡的碗已經放了九天，開始有自己的生態系。冰箱上你寫的便利貼，被人在旁邊畫了一個笑臉。",
    choices: [
      c("約所有人開一次會", "你們排出值日表，還順便發現大家都喜歡同一部動畫。週五變成固定的火鍋日。", { mood: 8, network: 5, stress: -3 }),
      c("自己洗掉", "你洗了那個碗。第二天水槽裡有兩個。", { stress: 6, mood: -4 }),
      c("存錢搬去獨立套房", "你把這個念頭寫下來，壓在桌墊底下。", { stress: 2, wisdom: 2 }),
    ],
  },
  {
    id: "h_leak", cat: "home", w: 2, once: false, cool: 18, when: (s) => owning(s) && s.q - s.home.own.bought > 2, title: "天花板上的地圖", term: "houseCost",
    text: "一圈水漬慢慢長大，形狀有點像澳洲。樓上說不是他們家的問題，管委會說要先抓漏。",
    choices: [
      c("找專業的人徹底處理", "師傅敲了三天，找到一根裂掉的管子。你終於明白，房子不是買完就結束了。", { stress: 4, wisdom: 3 }, { cost: 65000 }),
      c("先擺一個水桶", "澳洲長成了非洲。", { stress: 7, mood: -5, run: (s) => { s.home.own.quality *= 0.97; } }, { cost: 200 }),
      c("跟樓上好好談，費用對分", [
        [0.55, "你帶了一盒水果上去。原來樓上住著一位獨居的老先生，你們後來變成會互相按電鈴的鄰居。", { network: 4, mood: 6 }],
        [0.45, "對方把門關上。你最後還是自己付了，還學會了調解委員會的電話。", { stress: 8, mood: -6, wisdom: 3 }],
      ], null, { cost: 33000 }),
    ],
  },
  {
    id: "h_grace_end", cat: "home", w: 30, when: (s) => { const l = s.loans.find((x) => x.type === "mortgage"); return l && l.grace > 0 && l.grace <= 9; }, title: "寬限期快結束了", term: "grace",
    text: (s) => { const l = s.loans.find((x) => x.type === "mortgage"); return `銀行寄來通知：再過 ${l.grace} 個月，就要開始連本金一起還。你看了一下剩下的本金 ${money(l.left)}，再看一下每個月的餘額，月付會一下子多出一大截。`; },
    choices: [
      c("從現在開始，練習存下未來的月付額", "你提前把差額轉到定存。真的開始還的那個月，你幾乎沒有感覺。", { wisdom: 7, stress: 2, run: (s) => { s.budget.fun = Math.min(s.budget.fun, 1); } }),
      c("先還一部分本金", "你按下轉帳。數字往下跳的時候，肩膀也跟著往下放了一點。", { wisdom: 5, mood: 3, run: (s) => { const l = s.loans.find((x) => x.type === "mortgage"); const v = Math.min(s.cash * 0.5, l.left); s.cash -= v; l.left -= v; } }),
      c("到時候再想辦法", "你把通知放進抽屜。抽屜裡已經有很多「到時候」了。", { stress: 4 }),
    ],
  },
  {
    id: "h_neighbor", cat: "home", w: 1.4, age: [24, 40], title: "樓上的腳步聲", term: null,
    text: "凌晨一點，樓上又開始了。像有人在練習搬家，或是養了一隻穿鞋的馬。",
    choices: [
      c("寫一張客氣的紙條", "隔天門口掛著一袋餅乾：「對不起！是我家剛學走路的弟弟。」你把紙條留了下來。", { mood: 7, network: 2 }),
      c("戴耳塞", "世界安靜了，你也錯過了兩次鬧鐘。", { stress: 2, perf: -2 }),
      c("用掃把柄敲天花板", "樓上敲了回來，還有節奏。你們就這樣建立了奇妙的關係。", { mood: 2, stress: 2 }),
    ],
  },
  {
    id: "h_view", cat: "home", w: (s) => (months(s) > 10 ? 4 : 1.4), age: [27, 37], when: (s) => !owning(s) && working(s), title: "第一次看房", term: "homebuy",
    text: (s) => `仲介按下所有的燈：「${CITIES[s.home.city].name}這個地段，現在不買，明年只會更貴。」主臥的窗外看得到一小塊山。你在心裡默默擺好了書桌。`,
    choices: [
      c("回家後認真試算", "頭期款、交易成本、裝潢、寬限期後的月付，你列出六個數字。買得起和住得起是兩件事。「住處」頁裡有完整的試算。", { wisdom: 8, stress: 2, flag: "househunting" }),
      c("被話術說動，當場付斡旋金", [
        [0.5, "隔天早上你冷靜下來，發現屋齡、漏水和公設比都不對。還好契約有審閱期，錢拿回來了。", { stress: 8, wisdom: 7 }],
        [0.5, "屋主不賣，斡旋金退回。你鬆了一口氣，才發現自己其實沒那麼想要。", { stress: 5, wisdom: 5 }],
      ]),
      c("比較租和買，決定先租", "你把差額算出來，設定成每月投資。租房子不是輸，是另一種算法。", { wisdom: 6, mood: 3, term: "rentbuy", run: (s) => { s.budget.invest += 2000; } }),
    ],
  },
  {
    id: "h_presale", cat: "home", w: 1.8, age: [27, 36], when: (s) => !owning(s) && working(s), title: "預售屋的樣品屋", term: "presale",
    text: "水晶燈、小提琴音樂、還有一位遞上熱毛巾的小姐。「頭期可以慢慢付，工程期零付款喔。」樣品屋的床比標準尺寸小了二十公分。",
    choices: [
      c("拿出捲尺", "小姐的笑容僵了一秒。你把每一面牆都量了，順便問了建商的上一個建案。", { wisdom: 7, mood: 3 }),
      c("帶資料回家研究", "你查到建商三年前才成立。你把那本漂亮的冊子拿來墊鍋子。", { wisdom: 5 }),
      c("沉浸在想像裡喝完咖啡", "咖啡是真的好喝。", { mood: 4, stress: -2 }),
    ],
  },
  {
    id: "h_typhoon", cat: "home", w: 1.8, once: false, cool: 14, when: (s) => (s.q + 2) % 4 === 2, title: "颱風夜", term: null,
    text: "窗戶在搖，路燈在搖，連冰箱裡的燈都在閃。氣象說是中颱，看起來像強颱。",
    choices: [
      c("提早備好水、電池和泡麵", "停電了六個小時。你點著蠟燭讀完一本小說，風聲像一首很長的歌。", { mood: 6, wisdom: 1 }, { cost: 600 }),
      c("出去看看海浪", "你被一塊招牌追了五十公尺。消防隊員看你的眼神，你到現在還記得。", { health: -5, stress: 5, wisdom: 2 }),
      c("打電話回家關心", "爸爸說家裡沒事，然後講了四十分鐘民國八十五年的那場颱風。", { parents: 7, mood: 4 }),
    ],
  },
  {
    id: "h_quake", cat: "home", w: 0.9, title: "清晨的地震", term: "insurance",
    text: "手機的警報聲比地震早了四秒。書架倒了，杯子碎了，你躲在桌子底下，發現自己抱著的是枕頭。",
    choices: [
      c("確認家人和鄰居都平安", "群組一個一個報平安，最慢的那個是還在睡的阿哲。", { parents: 5, network: 3, mood: 2, stress: 3 }),
      c("整理一個避難包", "手電筒、水、藥、證件影本，還有一包你愛吃的餅乾。", { wisdom: 4, stress: -1 }, { cost: 1500 }),
    ],
  },
  {
    id: "h_urban_renew", cat: "home", w: 1.4, age: [32, 40], when: (s) => owning(s) && s.q - s.home.own.bought > 8, title: "都更說明會", term: "homebuy",
    text: "里民活動中心坐滿了人。建商說重建後坪數一比一，三樓的阿伯拍桌子，二樓的阿姨在問有沒有便當。",
    choices: [
      c("仔細研究條件，加入住戶小組", "你成了整棟樓最懂權利變換的人。談判很慢，但房子的行情先漲了一點。", { wisdom: 6, network: 6, stress: 5, run: (s) => { s.home.own.quality *= 1.1; } }),
      c("暫時不同意", "阿伯跟你握手，說你有骨氣。便當是雞腿飯。", { network: 2 }),
    ],
  },
  {
    id: "h_decorate", cat: "home", w: 2.6, when: (s) => (owning(s) && s.q - s.home.own.bought < 8) || (renting(s) && s.home.type === "apt"), title: "空蕩蕩的客廳", term: "opportunity",
    text: "回音很大。你站在中間，想像這裡會長成什麼樣子。",
    choices: [
      c("找設計師好好裝潢", "三個月後，朋友走進來都說「哇」。你最喜歡的，其實是窗邊那個小小的位子。", { mood: 14, stress: 4, run: (s) => { if (s.home.own) s.home.own.quality *= 1.04; } }, { cost: 450000 }),
      c("二手家具，慢慢湊", "每一件都有故事。那張桌子是跟一位要出國的老師買的，抽屜裡還有一枚迴紋針。", { mood: 10, wisdom: 2 }, { cost: 38000 }),
      c("一張沙發就好", "你躺在沙發上看著空牆，覺得空空的也不錯。", { mood: 5 }, { cost: 12000 }),
    ],
  },
  {
    id: "h_house_up", cat: "home", w: (s) => (owning(s) && s.eco.house[s.home.own.city] * s.home.own.base > s.home.own.paid * 1.2 ? 3 : 0), when: owning, title: "隔壁成交價曝光", term: "wealtheffect",
    text: (s) => `實價登錄更新了。照這個價格，你的房子現在大約值 ${money(homeValue(s))}。你什麼都沒做，只是住在裡面。`,
    choices: [
      c("很開心，但提醒自己還是得住在裡面", "帳面上變有錢了，晚餐還是一樣的水餃。你多加了一顆蛋。", { mood: 7, wisdom: 5 }),
      c("用增貸的錢去投資", "銀行很樂意。你把房子的一部分，變成了另一種風險。", { stress: 7, term: "leverage", loan: { amount: 1000000, name: "房屋增貸", rate: 0.029, months: 240, type: "equity" } }),
    ],
  },
  {
    id: "h_solo_night", cat: "home", w: 1.6, when: (s) => renting(s) && !together(s), title: "發燒的晚上", term: null,
    text: "38.9 度。你躺在床上，發現退燒藥過期了兩年，而最近的便利商店要走六分鐘，今天感覺像六公里。",
    choices: [
      c("傳訊息給住附近的朋友", "二十分鐘後門鈴響了。藥、粥、運動飲料，還有一句「笨蛋，早點講」。", { mood: 9, health: 2, network: 3, zhe: 3 }),
      c("撐到天亮再去看醫生", "你夢到媽媽煮的稀飯，醒來時枕頭是濕的。", { health: -4, mood: -5, stress: 3 }),
      c("打電話給媽媽", "她在電話裡指揮你燒水、量體溫、換衣服。隔天中午，她出現在門口。", { parents: 9, mood: 6, health: 1 }),
    ],
  },
  {
    id: "h_social_housing", cat: "home", w: 3, age: [23, 36], when: (s) => renting(s) && s.job?.salary < 62000, title: "社會住宅抽籤", term: "socialhousing",
    text: "新蓋好的社會住宅開放申請，租金大約是市價的七折。兩百戶，六千人登記。",
    choices: [
      c("花一個晚上準備文件去抽", [
        [0.13, "候補第三號，一個月後補上了！電梯會自己說「您好」，陽台看得到夕陽。", { mood: 15, stress: -6, run: (s) => { s.home.deal *= 0.68; s.home.type = s.home.type === "share" ? "studio" : s.home.type; }, log: "抽中社會住宅。", tone: "good" }],
        [0.87, "候補第一千四百零二號。你把號碼截圖，傳給一樣沒中的朋友們。", { mood: -2, wisdom: 2 }],
      ]),
      c("太麻煩了", "你把網頁加進書籤，跟其他四十個書籤放在一起。", {}),
    ],
  },
  {
    id: "h_school_zone", cat: "home", w: 3, when: (s) => parent(s) && age(s) >= 30, title: "學區", term: "opportunity",
    text: "鄰居媽媽說，好國小的學區要提前三年設籍。同樣大小的房子，過一條馬路，租金貴 {8000}。",
    choices: [
      c("搬過去", "你簽了新租約，站在校門口往裡面看。操場上有孩子在追一顆球。", { stress: 5, mood: 3, run: (s) => { if (!s.home.own) s.home.deal *= 1.3; else s.stat.stress += 3; } }),
      c("念附近的學校，把差額存成教育金", "開學那天，{kid1}牽著隔壁班同學的手走進去，沒有回頭。你站在門口揮了很久。", { wisdom: 5, mood: 6, run: (s) => { s.budget.invest += 3000; } }),
    ],
  },
];
