import { c, has, investing, months, office, owning, renting, working } from "./helpers";

const regime = (...list) => (s) => list.includes(s.eco.regime);

export default [
  // ── 健康 ──
  {
    id: "x_checkup", cat: "health", w: 2.6, once: false, cool: 14, age: [26, 40], title: "公司的健康檢查", term: "medical",
    text: "報告厚厚一疊，紅字三個。其中一個後面寫著「建議儘速至專科門診追蹤」。",
    choices: [
      c("這週就去掛號", [
        [0.75, "虛驚一場。醫師說睡飽一點、少喝飲料。你走出診所，覺得空氣特別好。", { health: 6, stress: -5, mood: 5 }],
        [0.25, "還好來得早，小小的手術就處理好了。醫師說，再晚兩年就不一樣了。", { health: 9, cash: -18000, stress: 3, wisdom: 4 }],
      ]),
      c("先放著，等有空", "你把報告夾進一本書裡，那本書你再也沒有打開。", { health: -7, stress: 3 }),
    ],
  },
  {
    id: "x_gym", cat: "health", w: 2, age: [22, 36], title: "健身房的年約", term: "waitrule",
    text: "教練摸著你的手臂說：「很有潛力。」年約 {16800}，今天簽送十堂教練課。你昨天才發誓要開始運動。",
    choices: [
      c("簽年約", [
        [0.3, "你真的去了，一週三次，持續了一整年。教練說的潛力是真的。", { health: 12, mood: 7, stress: -5 }],
        [0.7, "你去了七次。平均每次 {2400}，是全台灣最貴的淋浴間。", { health: 2, mood: -4, wisdom: 3 }],
      ], null, { cost: 16800 }),
      c("去運動中心，單次付費", "一次五十元。旁邊的阿伯舉的重量是你的兩倍，還教你怎麼呼吸。", { health: 7, mood: 5, wisdom: 2 }, { cost: 1500 }),
      c("樓下跑步就好", "第一天跑了八百公尺。第三十天，你跑到了河邊。", { health: 7, stress: -4 }),
    ],
  },
  {
    id: "x_sleep", cat: "health", w: (s) => (s.stat.stress > 55 ? 4 : 1), once: false, cool: 14, title: "凌晨兩點的天花板", term: null,
    text: "你算過了，現在睡著還可以睡五小時。現在是四小時五十分。四小時四十分。",
    choices: [
      c("起來把擔心的事寫在紙上", "寫完才發現，十二件事裡有九件今晚什麼也做不了。你把紙摺起來，關了燈。", { stress: -10, wisdom: 2 }),
      c("滑手機滑到睡著", "你看了一個人徒手蓋游泳池的影片，看了四集。", { stress: 3, health: -3 }),
      c("去看睡眠門診", "醫師給你一張睡眠日記。第四週，你的那條線終於變直了。", { stress: -8, health: 5 }, { cost: 1800 }),
    ],
  },
  {
    id: "x_tooth", cat: "health", w: 2, age: [24, 38], title: "吃冰的時候閃過一道閃電", term: "medical",
    text: "牙醫看著 X 光片，發出一聲「喔——」。你不喜歡那個長度。",
    choices: [
      c("根管治療加全瓷牙冠", "健保給付根管，牙冠自費。你從此每天使用牙線，像在贖罪。", { health: 5, wisdom: 2 }, { cost: 22000 }),
      c("先補起來就好", "牙醫說：「那我們明年見。」語氣非常篤定。", { health: -2 }, { cost: 500 }),
    ],
  },
  {
    id: "x_marathon", cat: "health", w: (s) => (s.time.move >= 2 ? 4 : 0.6), age: [25, 40], title: "人生第一場馬拉松", term: null,
    text: "四十二公里。朋友們在群組裡起鬨，你按下報名後，才看清楚是全馬，不是半馬。",
    choices: [
      c("練三個月，去跑", [
        [(s) => s.stat.health / 100, "三十五公里處你想放棄，一個穿玉米裝的人超過了你。你追著那根玉米，跑到了終點。", { health: 9, mood: 15, stress: -9, log: "跑完人生第一場馬拉松。", tone: "good" }],
        [0.4, "你在二十八公里上了回收車。車上每個人都在分享餅乾，氣氛很好。", { health: 4, mood: 6 }],
      ], null, { cost: 3500 }),
      c("改報健走組", "你走在最後面，跟著一位八十歲的阿嬤。她說她每年都來。", { health: 4, mood: 7 }, { cost: 800 }),
    ],
  },
  {
    id: "x_therapy", cat: "health", w: 4, when: (s) => has(s, "therapy"), title: "第八次諮商", term: null,
    text: "諮商師問：「如果那個很努力的小孩現在坐在這裡，你會跟他說什麼？」你張開嘴，發現自己需要面紙。",
    choices: [
      c("把話說出來", "走出來的時候下過雨，路面亮亮的。你覺得腳步輕了一點，不是很多，但是有。", { mood: 13, stress: -13, wisdom: 3 }, { cost: 2400 }),
      c("說「我不知道」", "「不知道也可以。」你們一起坐了一會，那是一種很好的安靜。", { mood: 6, stress: -7 }, { cost: 2400 }),
    ],
  },
  {
    id: "x_drink", cat: "health", w: 1.4, age: [23, 34], title: "手搖飲之都", term: "budget",
    text: "公司樓下新開了第七家手搖飲，開幕買一送一。你今天已經喝過一杯了。",
    choices: [
      c("喝，人生苦短", "珍珠很 Q，下午的會議變得可以忍受。", { mood: 4, health: -2 }, { cost: 65 }),
      c("改成自己泡茶", "你用省下的錢買了一個漂亮的杯子。算一算，三個月回本。", { health: 3, wisdom: 3 }, { cost: 480 }),
    ],
  },
  // ── 時事 ──
  {
    id: "x_rate_up", cat: "world", w: (s) => (s.eco.policy > 0.024 ? 4 : 0), once: false, cool: 14, title: "央行又升息了", term: "interest",
    text: (s) => `新聞說升息半碼，記者站在央行門口，風很大。${owning(s) ? "你的房貸是機動利率，下個月開始會多繳一點。" : "定存利率也跟著往上跳了一格。"}`,
    choices: (s) => (owning(s)
      ? [
        c("檢查預算，把緊急預備金補足", "半碼是 0.125 個百分點，聽起來很小，乘上一千萬就不小了。你把數字寫進表格。", { wisdom: 5, stress: 1, run: (x) => { x.budget.fun = Math.min(1, x.budget.fun); } }),
        c("詢問其他銀行能不能轉貸", "轉貸省下的利息扣掉手續費，剛好打平。原本的銀行聽到你在問，主動降了一點。", { wisdom: 6, cash: 9000 }),
      ]
      : [
        c("把閒錢存一筆定存", "你把一時用不到的錢鎖進去。錢會變多一點點，你會安心很多。", { wisdom: 4, run: (x) => { const v = Math.min(x.cash * 0.4, 200000); x.cash -= v; x.deposit += v; } }),
        c("繼續照原本的計畫", "利率會上會下，你的計畫不用每次都跟著跳。", { wisdom: 4, term: "holding" }),
      ]),
  },
  {
    id: "x_recession", cat: "world", w: (s) => (regime("crisis")(s) ? 14 : 0), once: false, cool: 14, title: "街上空了幾間店", term: "emergency",
    text: "常去的早餐店拉下鐵門，貼著「感謝三十年的照顧」。公司宣布凍結人事，茶水間的零食也不見了。",
    choices: [
      c("盤點自己能撐幾個月", [
        [(s) => (months(s) >= 6 ? 1 : 0), "你算了一下：超過半年。你去早餐店對面的攤子買了三份蛋餅，分給同事。", { stress: -4, wisdom: 4, mood: 3 }],
        [(s) => (months(s) < 6 && months(s) >= 2 ? 1 : 0), "兩個多月。不算多，但不是零。你決定暫停幾筆不急的支出。", { stress: 4, wisdom: 4 }],
        [(s) => (months(s) < 2 ? 1 : 0), "不到兩個月。你盯著那個數字，終於明白為什麼大家都說要先存緊急預備金。", { stress: 10, wisdom: 6 }],
      ]),
      c("去支持還開著的小店", "老闆多送你一顆滷蛋。你們都沒有提起生意，只聊了天氣。", { mood: 7, network: 3 }, { cost: 1200 }),
    ],
  },
  {
    id: "x_boom_job", cat: "world", w: (s) => (regime("boom")(s) ? 4 : 0), once: false, cool: 16, when: (s) => working(s) && s.eco.regime === "boom", title: "到處都在搶人", term: "raise",
    text: "同事一個接一個離職，去了薪水更高的地方。人資忽然變得很親切，桌上多了一盒水果。",
    choices: [
      c("趁現在談加薪", [
        [(s) => 0.35 + s.job.perf / 160, "你準備了三個成果和一個市場行情。主管嘆口氣：「你都準備成這樣了。」", { raise: 0.07, mood: 8, wisdom: 3 }],
        [0.35, "「明年一定。」你把這句話寫在便條紙上，旁邊註明日期。", { mood: -3, network: 2 }],
      ]),
      c("享受水果", "是水梨，很甜。", { mood: 3 }),
      c("趁景氣好多學一點", "等到浪退下去時，會游泳的人比較不怕。", { skill: 6, stress: 3 }),
    ],
  },
  {
    id: "x_inflation", cat: "world", w: 2, once: false, cool: 18, age: [23, 40], title: "滷肉飯又漲了五元", term: "inflation",
    text: "老闆不好意思地把價目表貼上新的紙條。你想起剛畢業時的價格，和那時候的薪水。",
    choices: [
      c("算一算自己的薪水有沒有跟上", [
        [(s) => (s.job && s.job.salary > 36000 * s.eco.cpi * 1.15 ? 1 : 0), "有，而且跑得比物價快。你多點了一份燙青菜。", { mood: 6, wisdom: 4 }],
        [(s) => (s.job && s.job.salary > 36000 * s.eco.cpi * 1.15 ? 0 : 1), "沒有。你的薪水數字變大了，能買到的東西卻差不多。這就是通膨安靜的地方。", { mood: -3, wisdom: 6 }],
      ]),
      c("改成自己在家滷一鍋", "試了三次，第三次終於不像醬油湯。冷凍起來可以吃兩個禮拜。", { wisdom: 3, mood: 4, health: 1 }, { cost: 350 }),
    ],
  },
  {
    id: "x_pandemic", cat: "world", w: 0.9, age: [25, 38], title: "新的流感大流行", term: "emergency",
    text: "口罩又開始排隊。學校停課，餐廳只剩外帶，所有人都在螢幕前開會。這一次，大家都比較熟練了，也比較累。",
    choices: [
      c("在家裡過規律的生活", "你開始烤麵包、做伏地挺身、每天固定打電話回家。日子變小了，但很扎實。", { health: 3, parents: 7, stress: 3, mood: -2, skill: 3 }),
      c("替獨居的鄰居買菜", "你們隔著門說話。解封那天，你才第一次看到他們的長相，每個人都比聲音年輕。", { network: 9, mood: 9, stress: 3 }),
      c("整天滑新聞", "你知道了所有的數字，睡得越來越少。", { stress: 13, mood: -9 }),
    ],
  },
  {
    id: "x_subsidy", cat: "world", w: 4, when: (s) => renting(s) && !s.home.subsidy, title: "「你沒有申請租金補貼？」", term: "rentsubsidy",
    text: "同事瞪大眼睛。單身租屋族每個月可以領幾千元，線上申請，不用房東同意，十八到三十九歲還有加碼。",
    choices: [
      c("現在就申請", "二十分鐘就填完了。補貼每個月直接進帳戶。你想起過去沒有申請的那些月份，心有點痛。", { wisdom: 5, mood: 5, run: (s) => { s.home.subsidy = true; } }),
      c("怕房東生氣，先算了", "同事說：「那是你的錢耶。」你把網址存了下來。", { stress: 2 }),
    ],
  },
  {
    id: "x_etax", cat: "world", w: 1.8, age: [24, 38], title: "簡訊：您有一筆退稅未領", term: "scam",
    text: "「請於 24 小時內點擊連結確認帳戶，逾期視同放棄。」網址看起來很像真的，只是多了一個減號。",
    choices: [
      c("刪除，自己打開官方網站確認", "沒有任何未領的退稅。政府不會用簡訊的連結要你填銀行帳號。", { wisdom: 6 }),
      c("點進去看看", [
        [0.5, "頁面要你輸入信用卡號「驗證身分」。你在最後一秒停了下來。", { wisdom: 6, stress: 4 }],
        [0.5, "你輸入了卡號。三分鐘後，有人在你沒去過的國家買了一張機票。銀行擋下了一半。", { cash: -21000, wisdom: 8, mood: -7, stress: 5 }],
      ]),
    ],
  },
  {
    id: "x_ticket", cat: "world", w: 1.4, title: "雨刷上的紅單", term: null,
    text: "你只停了六分鐘。六分鐘！",
    choices: [
      c("乖乖繳", "你在超商的機器前按了很多個鍵，每一個都很不甘心。", { mood: -3 }, { cost: 900 }),
      c("申訴", [
        [0.3, "你附上了照片，標線真的磨到看不見。罰單撤銷了，你覺得自己像個律師。", { mood: 8, wisdom: 2 }],
        [0.7, "回函很有禮貌，結論是要繳。", { cash: -900, stress: 2 }],
      ]),
    ],
  },
  {
    id: "x_election_gift", cat: "world", w: 1, once: false, cool: 14, title: "全民普發現金", term: "windfall",
    text: "政府宣布稅收超出預期，每人發 {6000}。提款機前又開始排隊。",
    choices: [
      c("存進緊急預備金", "很無聊的決定，就像大部分好的決定一樣。", { cash: 6000, wisdom: 3 }),
      c("請自己吃一頓大餐", "你點了平常會先看價錢的那一道。", { cash: 2500, mood: 8 }),
      c("全部捐給需要的單位", "收據寄來的那天，你把它夾在月曆上。", { mood: 10 }),
    ],
  },
  {
    id: "x_power_out", cat: "world", w: 1, title: "整個城市停電", term: null,
    text: "電梯、捷運、紅綠燈，全部停了。你爬了十四層樓，第一次認識了每一層的鄰居。",
    choices: [
      c("坐在樓梯間一起分享冰箱裡的冰", "再不吃就要融化了。那是這棟大樓有史以來最熱鬧的一晚。", { mood: 11, network: 6 }),
      c("早早上床睡覺", "十年來第一次九點半睡著。醒來時電來了，你有點捨不得。", { health: 4, stress: -7 }),
    ],
  },
  {
    id: "x_viral", cat: "life", w: 1.1, age: [23, 36], title: "你的影片紅了", term: "sidejob",
    text: "你隨手拍的一段「月薪三萬六怎麼過一個月」，觀看次數破百萬。廣告商寫信來，酸民也來了。",
    choices: [
      c("繼續拍下去", [
        [0.4, "你找到自己的節奏，每週一支，分享真實的帳單。這變成一份小小但穩定的收入。", { side: 3, network: 10, cash: 45000, stress: 6, mood: 7, log: "開始經營自己的理財頻道。", tone: "good" }],
        [0.6, "第二支影片有四百人看，其中三個是你媽。你決定把這次當成有趣的紀念。", { mood: 5, network: 3 }],
      ]),
      c("接一檔可疑的投資廣告", "報酬很高。兩個月後，那個平台倒了，留言區都是你的粉絲。", { cash: 80000, mood: -16, network: -12, stress: 13, wisdom: 6 }),
      c("關掉通知，回到生活", "影片慢慢沉下去，像一塊小石頭。湖面很快就平了。", { stress: -5, mood: 3 }),
    ],
  },
  {
    id: "x_learn_lang", cat: "life", w: 1.6, age: [23, 38], title: "想學一種新的語言", term: "humancapital",
    text: "你在旅行時想問路，比手畫腳了十分鐘，對方笑著帶你走到門口。你想好好跟他說聲謝謝。",
    choices: [
      c("報名每週兩晚的課", "第一堂課全班輪流自我介紹，你說「我是一顆蘋果」。半年後，你可以完整地說出那句謝謝。", { skill: 7, network: 4, mood: 6, stress: 2 }, { cost: 13000 }),
      c("每天用 App 學十分鐘", "連續三百天的紀錄。那隻催你上課的鳥，你有點怕牠。", { skill: 4, mood: 2 }),
    ],
  },
  {
    id: "x_minimal", cat: "life", w: 1.2, age: [25, 38], title: "整理房間的下午", term: "waitrule",
    text: "你翻出三條一樣的充電線、五件標籤還在的衣服，和一張寫著「新年新希望」的紙，日期是四年前。",
    choices: [
      c("留下真正喜歡的，其他送人", "房間空了一半，呼吸的聲音變清楚了。四年前的願望，有兩個實現了。", { mood: 8, stress: -7, wisdom: 3 }),
      c("塞回去", "櫃門要用膝蓋頂著才關得起來。", { stress: 2 }),
    ],
  },
  {
    id: "x_lost_wallet", cat: "life", w: 1.3, title: "計程車上撿到的錢包", term: null,
    text: "裡面有三萬多元現金、一張全家福，還有一張寫著「看護薪水」的信封。",
    choices: [
      c("送到警察局", "失主是一位老先生，他握著你的手一直鞠躬。你婉拒了謝禮，他還是把一袋柳丁掛在你的機車上。", { mood: 12, network: 2 }),
      c("在現場等失主回來找", "你等了一個半小時，錯過了電影，等到一個哭著跑回來的人。", { mood: 11 }, { cost: 300 }),
    ],
  },
  {
    id: "x_birthday30", cat: "life", w: 80, age: [30, 31], when: (s) => s.q === 32, title: "三十歲", term: "networth",
    text: "以前你以為三十歲的人什麼都知道。現在你三十歲了，正在查「襯衫可以用烘的嗎」。",
    choices: [
      c("寫一封信給四十歲的自己", "你寫了三頁，封好，寫上日期。「希望你還記得怎麼笑，」你寫，「還有，襯衫不能用烘的。」", { mood: 9, stress: -4, flag: "letter30", log: "三十歲，寫了一封信給四十歲的自己。" }),
      c("辦一場派對", "每個人都帶了一樣你二十幾歲時的糗事當禮物。", { mood: 13, network: 5, zhe: 5, yun: 5, log: "三十歲，和朋友們辦了一場派對。" }, { cost: 7000 }),
      c("檢查一次自己的財務", "你拿出二十二歲的第一張薪資單放在旁邊。不管數字多少，你都走了很遠。", { wisdom: 8, mood: 3, log: "三十歲，盤點了自己的前八年。" }),
    ],
  },
  {
    id: "x_letter_open", cat: "life", w: 90, when: (s) => has(s, "letter30") && s.q >= 68, title: "三十歲的信", term: null,
    text: "信封的邊角已經黃了。你認得那個字，寫得比現在用力。第一行是：「嗨，你還好嗎？」",
    choices: [
      c("「我很好。」", "你把信讀完，拿出一張新的紙，寫下：「五十歲的你，展信愉快。」", { mood: 16, stress: -8 }),
      c("「有好有壞，但我在這裡。」", "你讀到最後一行笑了出來。襯衫的事，你後來真的烘壞了兩件。", { mood: 13, stress: -8 }),
    ],
  },
  {
    id: "x_midlife", cat: "life", w: 3, age: [36, 40], title: "夢見二十二歲", term: null,
    text: "夢裡你站在畢業典禮的草地上，學士帽飛得很高。有人問你：「如果可以重來，你要改哪一個決定？」",
    choices: [
      c("想了很久，一個都不改", "醒來時天剛亮。你躺了一會，聽見廚房裡水壺的聲音。", { mood: 12, stress: -5 }),
      c("有幾個，但是不後悔", "你把那幾個決定在心裡唸了一遍，像唸老朋友的名字。", { mood: 8, wisdom: 4 }),
      c("今天就做一件當年不敢做的事", "你請了半天假，去報了一堂鋼琴課。老師的年紀比你小十歲。", { mood: 13, skill: 3, stress: -5 }, { cost: 4000 }),
    ],
  },
  {
    id: "x_portfolio_calm", cat: "market", w: 2, age: [28, 40], when: (s) => investing(s) && has(s, "heldCrash"), title: "後輩問你股災那年", term: "holding",
    text: "「你那時候不怕嗎？」新來的同事問。他的眼睛很像當年盯著「全部賣出」按鈕的你。",
    choices: [
      c("「怕死了。」", "你告訴他，你做的唯一一件事，就是什麼都不做。他看起來有點失望，又有點安心。", { mood: 7, wisdom: 4, network: 3 }),
      c("給他看你那幾年的紀錄", "那條線往下掉，然後往上。在圖表上只有兩公分，你卻記得裡面的每一天。", { mood: 6, wisdom: 5 }),
    ],
  },
  {
    id: "x_overtime_pay", cat: "world", w: 1.2, when: office, title: "多出來的連假", term: null,
    text: "颱風轉向，但假已經放了。外面出太陽，全台灣的人都收到了一份不好意思說出口的禮物。",
    choices: [
      c("去河邊野餐", "你躺在草地上，雲走得很快。隔壁的狗偷走了你的三明治。", { mood: 9, stress: -8 }, { cost: 300 }),
      c("把家裡打掃乾淨", "晚上洗完澡，躺在有陽光味道的床單上，你覺得自己是最富有的人。", { mood: 7, stress: -7 }),
      c("趕上落後的工作", "辦公室只有你和冷氣。效率好得不可思議。", { perf: 6, stress: 3 }),
    ],
  },
  {
    id: "x_savings_goal", cat: "money", w: (s) => (months(s) >= 6 ? 6 : 0), when: (s) => months(s) >= 6, title: "六個月的安全感", term: "emergency",
    text: "你的存款第一次超過六個月的生活費。沒有獎盃，也沒有人知道，但你走路時背挺直了一點。",
    choices: [
      c("之後多的錢開始投資", "地基打好了，可以往上蓋了。", { wisdom: 5, mood: 6, run: (s) => { s.budget.invest += 3000; } }),
      c("犒賞自己一次小旅行", "你坐在海邊的民宿，想著：就算明天丟了工作，我也沒事。", { mood: 11, stress: -9 }, { cost: 9000 }),
    ],
  },
  {
    id: "x_age_mirror", cat: "life", w: 2, age: [31, 37], title: "第一根白頭髮", term: null,
    text: "你對著鏡子看了很久。它很亮，很直，非常有自信。",
    choices: [
      c("拔掉", "三天後，它帶著朋友回來了。", { mood: -1 }),
      c("留著，叫它「第一筆長期投資」", "你開始塗防曬了，這是另一筆。", { mood: 6, health: 2 }),
    ],
  },
];
