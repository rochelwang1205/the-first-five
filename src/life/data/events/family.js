import { c, age, atHome, has, parent, since, working } from "./helpers";

export default [
  {
    id: "f_filial", cat: "family", w: 8, age: [22, 25], when: (s) => s.budget.family === 0, title: "要不要拿錢回家", term: "boundary",
    text: "媽媽說「家裡不缺」，爸爸說「你自己存好就好」。但你看到餐桌上的藥袋，還有那台用了十八年的冰箱。",
    choices: [
      c("每月固定 {3000}", "媽媽把它存進一個帳戶，存摺封面寫著你的名字。你過了很多年才知道。", { parents: 9, mood: 4, run: (s) => { s.budget.family = 1; } }),
      c("不給錢，但負責買新冰箱", "新冰箱很安靜。媽媽說不習慣，然後每天打開來看三次。", { parents: 11, mood: 6 }, { cost: 22000 }),
      c("先顧好自己，等穩定再說", "飛機上的安全須知也是這麼說的：先戴好自己的氧氣面罩。", { wisdom: 4, parents: -1 }),
    ],
  },
  {
    id: "f_brother", cat: "family", w: (s) => (s.bg === "carry" ? 8 : 0), age: [23, 26], when: (s) => s.bg === "carry", title: "弟弟的志願卡", term: "humancapital",
    text: "弟弟把志願卡推到你面前，第一志願空著。「我去工作好了，這樣你就不用一個人扛。」他說得很小聲。",
    choices: [
      c("「去念，學費我們一起想辦法。」", "他報到那天，穿著你的舊襯衫。你在校門口拍了一張照片，姿勢和當年媽媽幫你拍的一模一樣。", { parents: 14, mood: 10, stress: 7, flag: "brotherStudy", queue: { f_brother_grad: 16 } }, { cost: 60000 }),
      c("陪他研究學貸和助學金", "你把自己走過的路講給他聽：緩繳、只繳息、打工上限。他一條一條記在本子上。", { parents: 10, mood: 7, wisdom: 5, flag: "brotherStudy", queue: { f_brother_grad: 16 }, term: "studentloan" }),
      c("尊重他想工作的決定", "他去學了烘焙。半年後，家裡每天早上都有麵包的味道。", { parents: 4, mood: 5 }),
    ],
  },
  {
    id: "f_brother_grad", manual: true, cat: "family", title: "弟弟畢業了", term: "humancapital",
    text: "他把第一個月的薪水袋放在你手上。「這是利息，」他說，「本金我慢慢還。」",
    choices: [
      c("收下，然後帶全家去吃飯", "媽媽一直夾菜給你們兩個，自己沒吃幾口。你發現弟弟已經比你高了。", { parents: 13, mood: 16, cash: 20000, log: "弟弟畢業，找到工作。", tone: "good" }),
      c("還給他：「存起來，付自己的第一份。」", "你教他設定自動轉帳，就像當年有人教你一樣。", { mood: 14, parents: 9, wisdom: 3, log: "弟弟畢業，找到工作。", tone: "good" }),
    ],
  },
  {
    id: "f_rich_job", cat: "family", w: (s) => (s.bg === "rich" ? 6 : 0), age: [23, 28], when: (s) => s.bg === "rich" && working(s), title: "「回來公司幫忙」", term: "opportunity",
    text: "爸爸把一張名片推過來，上面已經印好你的名字和「特助」。「外面那點薪水，你要做到什麼時候？」",
    choices: [
      c("回家裡的公司", "會議室裡每個人都對你很客氣，客氣到你不知道自己做得好不好。", { raise: 0.32, parents: 14, mood: -9, network: 6, stress: 6, log: "回家裡的公司上班。" }),
      c("「我想先靠自己試試看。」", "爸爸沉下臉，把名片收回去。媽媽送你到門口，偷偷塞給你一盒水餃。", { parents: -10, mood: 9, stress: 3, skill: 2 }),
      c("談條件：從基層做起，兩年後再說", "爸爸愣了一下，然後第一次用跟客戶談判的眼神看你。「可以。」", { raise: 0.1, parents: 10, skill: 7, network: 4, mood: 3 }),
    ],
  },
  {
    id: "f_rich_house", cat: "family", w: (s) => (s.bg === "rich" ? 4 : 0), age: [26, 33], when: (s) => s.bg === "rich" && !s.home.own, title: "爸媽想幫你出頭期款", term: "gifttax",
    text: "「先拿 {2000000} 去，贈與稅的額度我們算過了，兩個人一年加起來不超過免稅額。」媽媽接著說：「不過，要買在我們家附近。」",
    choices: [
      c("收下，也接受條件", "有人先替你走了十年的路。你心存感激，也在心裡記下：這不是每個人都有的起點。", { cash: 2000000, parents: 13, stress: 4, flag: "familyHelp" }),
      c("當作無息借款，寫清楚怎麼還", "爸爸看完借據，笑了：「你比我當年還會談。」", { parents: 9, wisdom: 6, mood: 4, run: (s) => { const v = Math.round(1500000 * s.eco.cpi); s.cash += v; s.loanId = (s.loanId ?? 0) + 1; s.loans.push({ id: s.loanId, type: "family", name: "爸媽的無息借款", principal: v, left: v, rate: 0, months: 180, grace: 0, start: s.q }); } }),
      c("婉拒", "你走路回租屋處，月亮很大。有點後悔，也有點驕傲，比例大約是四比六。", { mood: 7, parents: -5, wisdom: 2 }),
    ],
  },
  {
    id: "f_checkup", cat: "family", w: 4, age: [25, 34], title: "爸爸的健檢報告", term: "medical",
    text: "紅字有九個。他把報告塞在電視櫃下面，被你找藥膏時翻到。「年紀到了都這樣啦。」",
    choices: [
      c("請假陪他回診", "候診的兩個小時，他跟你說了很多年輕時的事。醫師開了藥，也開了一張「每天走路三十分鐘」的處方。", { phealth: 13, parents: 11, perf: -2 }),
      c("買一支手環，跟他比步數", "他每天晚上傳截圖給你。他贏的日子比較多，你懷疑他是把手環戴在狗身上。", { phealth: 9, parents: 8, mood: 5, health: 2 }, { cost: 3200 }),
      c("提醒他要去看醫生", "他說好。他每次都說好。", { phealth: -4 }),
    ],
  },
  {
    id: "f_parent_insurance", cat: "family", w: 2.6, age: [25, 35], title: "爸媽的保單", term: "insurance",
    text: "一個鐵盒，十七張保單，其中五張是親戚賣的，三張已經失效，沒有一張是醫療險。",
    choices: [
      c("花一個週末全部整理好", "你做了一張一頁的摘要，貼在盒蓋內側。爸爸說，這是他第一次知道自己買了什麼。", { parents: 10, wisdom: 8, stress: 3 }),
      c("幫他們補一張實支實付", "年紀大了，保費比你貴三倍，而且還要體檢。你慶幸現在發現，不是五年後。", { parents: 7, wisdom: 5, flag: "parentIns" }, { cost: 26000 }),
      c("把鐵盒蓋回去", "它很重。你假裝沒有看到。", { stress: 3 }),
    ],
  },
  {
    id: "parent_stroke", cat: "family", w: (s) => (age(s) >= 30 ? 1.6 : 0), age: [28, 40], when: (s) => !s.care && !has(s, "strokeDone"), title: "清晨五點的電話", term: "longcare",
    text: "是媽媽。她說爸爸講話不清楚，右手拿不起杯子。救護車已經在路上了。你發現自己穿著不同腳的鞋子衝出門。",
    choices: [
      c("自己照顧，搬回去或常常往返", "你學會了翻身、拍背、量血壓。爸爸說話很慢，你也學會了等。", { phealth: 12, parents: 17, stress: 14, mood: -9, flag: "strokeDone", log: "爸爸中風，自己擔起照顧。", tone: "bad", run: (s) => { s.care = { time: 2, cost: 6000, since: s.q }; s.queue.push({ id: "f_care_talk", at: s.q + 4 }); } }),
      c("申請長照 2.0，搭配居家服務", "你撥了 1966。照管專員來家裡評估，排好了居服、復能和接送。原來有一整個系統可以接住你們。", { phealth: 15, parents: 9, stress: 8, mood: -6, wisdom: 6, flag: "strokeDone", log: "爸爸中風，申請長照服務。", tone: "bad", run: (s) => { s.care = { time: 1, cost: 13000, since: s.q }; s.queue.push({ id: "f_care_talk", at: s.q + 4 }); } }),
      c("請全日看護", "看護阿姨唱歌很好聽。帳單每個月來，你把投資的扣款先停了。", { phealth: 14, parents: 5, stress: 6, mood: -7, flag: "strokeDone", log: "爸爸中風，請了看護。", tone: "bad", run: (s) => { s.care = { time: 0, cost: 32000, since: s.q }; s.budget.invest = Math.round(s.budget.invest / 2000) * 1000; s.queue.push({ id: "f_care_talk", at: s.q + 4 }); } }),
    ],
  },
  {
    id: "f_care_talk", manual: true, cat: "family", title: "照顧者的星期天", when: (s) => s.care, term: "longcare",
    text: "爸爸已經能自己走到陽台了。你坐在旁邊，忽然發現自己已經一年沒有看過電影。",
    choices: [
      c("使用喘息服務，休息兩天", "你睡了十二個小時，去看了電影，哭在完全不該哭的地方。回來時，爸爸問你電影好不好看。", { stress: -18, mood: 11, parents: 3, run: (s) => { s.care.time = Math.min(1, s.care.time); s.queue.push({ id: "f_care_end", at: s.q + 6 }); } }),
      c("和兄弟姊妹、親戚重新分工", [
        [0.6, "一張輪值表，六個名字。有人出錢，有人出力，有人負責煮湯。", { stress: -12, parents: 7, mood: 6, run: (s) => { s.care.time = Math.max(0, s.care.time - 1); s.care.cost *= 0.6; s.queue.push({ id: "f_care_end", at: s.q + 6 }); } }],
        [0.4, "大家都說很忙。你掛掉電話，把碗洗了，水開得很大聲。", { stress: 7, mood: -8, run: (s) => { s.queue.push({ id: "f_care_end", at: s.q + 6 }); } }],
      ]),
      c("繼續這樣，還撐得住", "你說了很多次「我沒事」，說到自己都快相信了。", { stress: 9, health: -7, parents: 6, run: (s) => { s.queue.push({ id: "f_care_end", at: s.q + 6 }); } }),
    ],
  },
  {
    id: "f_care_end", manual: true, cat: "family", title: "陽台上的番茄", when: (s) => s.care, term: null,
    text: (s) => (s.parents.health > 34
      ? "爸爸在陽台種了番茄。他一個人走到樓下倒垃圾，回來時很得意，手上還多了一包鄰居給的菜。治療師說，不用每天來了。"
      : "番茄熟的那個早晨，爸爸在睡夢中離開了。前一天晚上，他慢慢地、清楚地跟你說：「你做得很好。」"),
    choices: (s) => (s.parents.health > 34
      ? [c("和他一起吃第一顆番茄", "有點酸。你們兩個都說很甜。", { parents: 13, mood: 15, stress: -14, phealth: 8, log: "爸爸恢復到能自己生活。", tone: "good", run: (x) => { x.care = null; } })]
      : [
        c("好好地告別", "你們把番茄的種子分給每一個來的人。隔年春天，好幾個陽台上都長出了綠色的芽。", { mood: -17, stress: 7, log: "爸爸離開了。", tone: "bad", run: (x) => { x.care = null; x.parents.gone = x.q; x.parents.health = 60; } }),
      ]),
  },
  {
    id: "f_retire", cat: "family", w: 3, age: [28, 36], title: "爸媽的退休金", term: "pension",
    text: "他們從來沒有算過。你問了三次，媽媽才說：「大概……夠吧？」語氣最後是上揚的。",
    choices: [
      c("一起把數字算出來", "勞保年金、勞退、存款、房子。缺口有，但沒有想像中大。媽媽那天晚上睡得特別早。", { parents: 11, wisdom: 7, stress: -2 }),
      c("提高每月給家裡的錢", "你默默把轉帳金額改了。媽媽打電話來罵你，罵了二十秒，然後問你吃飽沒。", { parents: 10, run: (s) => { s.budget.family = Math.min(3, s.budget.family + 1); } }),
      c("不問了，順其自然", "有些問題不問，不會消失，只是換一個比較不好的時間出現。", { stress: 3 }),
    ],
  },
  {
    id: "f_home_visit", cat: "family", w: 2, once: false, cool: 8, when: (s) => !atHome(s), title: "很久沒回家了", term: null,
    text: "媽媽傳來一張照片：你的房間，床單換了新的。沒有問你什麼時候回來，只寫「今天太陽很大，棉被曬好了」。",
    choices: [
      c("這週末就回去", "棉被有太陽的味道。你睡到中午，醒來時桌上有五道菜。", { parents: 10, mood: 10, stress: -8 }, { cost: 1400 }),
      c("視訊", "媽媽的臉占滿整個螢幕，只看得到額頭。你們聊了半小時。", { parents: 5, mood: 4 }),
      c("最近真的太忙", "「沒關係，忙是好事。」她傳了一個貼圖，是一隻揮手的熊。", { parents: -6, mood: -3 }),
    ],
  },
  {
    id: "f_newyear", cat: "family", w: 2.6, once: false, cool: 12, when: (s) => (s.q + 2) % 4 === 0 && working(s), title: "紅包的方向改變了", term: "budget",
    text: "今年輪到你發紅包了。你在便利商店的提款機前，算著要換幾張新鈔。",
    choices: [
      c("爸媽包厚一點", "爸爸當場打開來數，被媽媽打了一下手。", { parents: 9, mood: 6 }, { cost: 16000 }),
      c("心意到就好", "媽媽把紅包壓在枕頭下，跟你小時候一樣。", { parents: 5, mood: 4 }, { cost: 5000 }),
      c("今年手頭緊，帶一盒水果", "沒有人介意，只有你自己介意了一下下。", { parents: 2, mood: -1 }, { cost: 800 }),
    ],
  },
  {
    id: "f_expect", cat: "family", w: 2, age: [23, 32], title: "「去考公務員啦」", term: "stable",
    text: "親戚聚會上，三位長輩輪流說明鐵飯碗的好處。媽媽沒說話，但是把報名簡章放進了你的包包。",
    choices: [
      c("認真考慮看看", "你翻開考古題，發現自己其實不討厭這些條文。「職涯」頁可以開始準備考試。", { flag: "examIdea", parents: 5, wisdom: 2 }),
      c("說明你現在工作的樣子", "你打開手機，把做過的東西給媽媽看。她看得很慢，最後問：「這個是你做的喔？」", { parents: 9, mood: 8 }),
      c("把簡章拿去墊泡麵", "剛好是那個厚度。", { parents: -4, mood: 2 }),
    ],
  },
  {
    id: "f_oldphone", cat: "family", w: 1.8, age: [24, 38], title: "教媽媽用手機", term: "scam",
    text: "「這個叉叉要按哪裡？」你教第七次了。她的螢幕上有四個購物 App、兩個抽獎頁面，還有一個說她中了一台車。",
    choices: [
      c("坐下來，慢慢教第八次", "你把防詐騙的重點寫成大大的三行字，貼在她的手機背面。", { parents: 9, wisdom: 3, stress: 1, flag: "momReady" }),
      c("直接幫她設定好", "設定很完美。隔天她打電話來說，字變小了。", { parents: 3 }),
      c("「你不要亂按就好。」", "她安靜地把手機收起來。你後來想到這句話，胸口緊了一下。", { parents: -8, mood: -5 }),
    ],
  },
  {
    id: "f_photo", cat: "family", w: 2, age: [30, 40], title: "全家福", term: null,
    text: "相簿最後一張全家合照，是你大學畢業那天。你算了一下，十幾年了。",
    choices: [
      c("約大家去照相館", "攝影師說「靠近一點」，每個人都往中間挪了一小步。照片洗出來，爸媽的頭髮比你記得的白。", { parents: 13, mood: 12 }, { cost: 4800 }),
      c("用手機自拍一張", "有人閉眼，有人沒入鏡，有一根手指頭。這是你最喜歡的一張。", { parents: 9, mood: 9 }),
    ],
  },
  {
    id: "f_will", cat: "family", w: 2, age: [33, 40], title: "媽媽想談一件事", term: "estate",
    text: "「如果有一天，」她關掉電視，「我不要插管。還有，存摺放在米桶後面。」你想說不要講這個，但她的表情很認真。",
    choices: [
      c("坐下來，把每一件事都記下來", "你們談了醫療意願、財產，還有告別式要放哪一首歌。最後她笑了：「講完好輕鬆。」", { parents: 14, wisdom: 7, mood: -2, stress: -2 }),
      c("「以後再說啦。」", "她點點頭，重新打開電視。你們看完了整集連續劇，誰都沒有在看。", { parents: -4, mood: -4 }),
    ],
  },
  {
    id: "f_trip", cat: "family", w: 2.4, age: [27, 39], when: (s) => !s.care, title: "爸媽沒搭過飛機", term: "opportunity",
    text: "爸爸看著旅遊節目說：「這個冰川，不知道還會在那裡多久。」他說的是冰川。",
    choices: [
      c("訂三張機票", "媽媽把機上的餐點全部拍照。爸爸站在冰川前面，很久沒有說話，然後把帽子拿了下來。", { parents: 20, mood: 17, phealth: 2, stress: 2, log: "帶爸媽去看冰川。", tone: "good" }, { cost: 210000 }),
      c("先帶他們去日本", "爸爸在便利商店待了一個小時，買了十七種飯糰。", { parents: 14, mood: 12, log: "帶爸媽出國玩。", tone: "good" }, { cost: 85000 }),
      c("明年吧", "你在行事曆的明年寫下「爸媽旅行」。去年的行事曆上也有這一行。", { parents: -2, mood: -3 }),
    ],
  },
  {
    id: "f_grandkid", cat: "family", w: 3, when: (s) => parent(s), title: "阿公阿嬤的寵法", term: null,
    text: "你說一天只能吃一顆糖。{kid1}從阿公家回來，口袋裡有九顆，臉上有一顆的痕跡。",
    choices: [
      c("算了，這就是阿公阿嬤的特權", "爸爸偷偷對孫子眨眼。你忽然想起，小時候阿公也對你眨過同樣的眼。", { parents: 9, mood: 7 }),
      c("認真溝通教養原則", "爸爸說知道了知道了。下次回來，口袋裡只有八顆。", { parents: -3, stress: 3 }),
    ],
  },
  {
    id: "f_gone_letter", cat: "family", w: 9, when: (s) => s.parents.gone && since(s, "strokeDone") > 12, title: "抽屜裡的存摺", term: null,
    text: "整理爸爸的書桌時，你找到一本存摺，封面寫著你的名字。你每個月拿回家的錢，一筆都沒有少。",
    choices: [
      c("把它留作一個有意義的用途", "你用它成立了一個小小的獎學金，每年幫助一個像當年的你一樣的學生。", { mood: 13, stress: -5, flag: "scholarship", log: "用爸爸留下的存摺成立小小的獎學金。", tone: "good" }),
      c("留給家裡用", "媽媽說：「他就是這樣。」你們坐在地板上，把存摺從第一頁翻到最後一頁。", { mood: 7, parents: 8, cash: 180000 }),
    ],
  },
];
