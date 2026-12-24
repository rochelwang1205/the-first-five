import { c, age, cq, has, inCareer, office, working, field, parent } from "./helpers";
import { quitJob } from "../../engine/career";

export default [
  {
    id: "w_first_pay", cat: "work", w: 60, age: [22, 23], when: (s) => s.q === 0 && working(s), title: "第一份薪水", term: "payslip",
    text: "手機跳出薪資入帳通知。你點開薪資單，發現和面試時談的數字不太一樣：勞保、健保已經先扣掉了。雇主另外提繳 6% 到你的勞退專戶，那筆錢不會出現在這裡。",
    choices: [
      c("請爸媽吃一頓飯", "爸爸嘴上說浪費，卻把菜單拍了照。媽媽說這是她吃過最好吃的牛肉麵。", { mood: 8, parents: 9 }, { cost: 2400 }),
      c("先存起來，設定自動轉帳", "你設定每月發薪日自動轉出一筆。錢還沒看到就先存好，是最不需要意志力的方法。", { wisdom: 4, mood: 2, term: "payfirst", run: (s) => { const v = Math.min(8000, s.cash); s.cash -= v; s.deposit += v; } }),
      c("買下看了半年的那雙鞋", "你穿著它走進辦公室，覺得自己是大人了。月底吃了一週的泡麵。", { mood: 9 }, { cost: 4800 }),
    ],
  },
  {
    id: "w_lin_meet", cat: "work", w: 20, age: [22, 24], when: working, who: "lin", title: "很直的前輩",
    text: "你交出第一份報告，坐在隔壁的林姐看了兩分鐘，說：「重點在第四頁，前三頁都不用看。」空氣安靜了一下。",
    choices: [
      c("請她教你怎麼改", "她拉了張椅子坐下，花了一個小時。最後說：「你肯問，就會進步。」", { skill: 5, network: 3, lin: 48, mood: 2 }),
      c("謝謝她，回家自己重寫", "你改到半夜。隔天她看完點了點頭，沒說話，但留了一顆糖在你桌上。", { skill: 4, stress: 3, lin: 38 }),
      c("覺得她針對你", "你跟同期抱怨了一頓午餐。後來才發現，整層樓只有她會認真看完每份報告。", { mood: -3, lin: 18, stress: 2 }),
    ],
  },
  {
    id: "w_overtime", cat: "work", w: 1.2, once: false, cool: 14, when: (s) => working(s) && s.job.career !== "civil", title: "「今天可以晚點走嗎？」", term: "overtime",
    text: "下班前十五分鐘，主管走過來。客戶臨時改需求，這週大概都要留到九點。他沒有提到加班費。",
    choices: [
      c("留下來，但照實申報加班", [
        [0.75, "你在系統上填了時數。人資照規定發了加班費，沒有人說什麼。原來開口沒那麼難。", { cash: 5200, stress: 6, wisdom: 2, perf: 3 }],
        [0.25, "主管皺了一下眉頭，還是簽了。你拿到加班費，也看懂了這家公司的文化。", { cash: 5200, stress: 8, perf: -2, wisdom: 3 }],
      ]),
      c("留下來，不提加班費", "專案準時交出去了。主管說「年輕人就是要這樣」，你笑了笑，沒接話。", { stress: 9, perf: 7, mood: -4 }),
      c("說明今天有約，明早提前來處理", "你六點半就到了。事情做完了，也讓對方知道你的時間有界線。", { stress: 2, mood: 3, perf: 1 }),
    ],
  },
  {
    id: "w_mistake", cat: "work", w: 1, age: [22, 30], when: working, title: "寄錯的報價單",
    text: "你把報價少打了一個零，信已經寄給客戶了。沒有人發現，還沒有。",
    choices: [
      c("馬上跟主管報告", [
        [0.8, "主管深吸一口氣，立刻打給客戶。事後他說：「出錯很正常，我怕的是有人藏起來。」", { stress: 6, perf: 3, network: 2, skill: 2 }],
        [0.2, "你被念了一頓，但損失止住了。那天之後，你寄信前都會倒著檢查一次數字。", { stress: 9, perf: -4, skill: 3 }],
      ]),
      c("自己偷偷跟客戶更正", [
        [0.5, "對方很好說話，換了一份新的。你一整天心臟都跳得很快。", { stress: 7 }],
        [0.5, "客戶直接打給你主管確認。會議室裡的那十分鐘，是你這年最長的十分鐘。", { stress: 13, perf: -12, mood: -7 }],
      ]),
    ],
  },
  {
    id: "w_course", cat: "work", w: 1.4, once: false, cool: 14, when: (s) => working(s), title: "要不要報這門課", term: "humancapital",
    text: (s) => `${field(s)}圈最近很紅的進階課程，六個週末，學費 {28000}。講師的履歷很漂亮，早鳥優惠今晚截止。`,
    choices: [
      c("報名", [
        [0.72, "扎實得超乎想像。第三週你就把學到的東西用在工作上，連主管都來問。", { skill: 9, network: 4, stress: 4 }],
        [0.28, "講師有一半時間在介紹他的下一門課。你學到最貴的一件事是：先看試聽。", { skill: 2, mood: -6, wisdom: 3 }],
      ], null, { cost: 28000 }),
      c("問公司能不能補助", [
        [(s) => 0.3 + s.job.perf / 220, "公司有進修補助，只是沒有人問過。你成了部門第一個申請的人。", { skill: 9, perf: 3, wisdom: 2 }],
        [0.45, "預算已經用完了，不過主管記住了你想學東西這件事。", { perf: 3, skill: 1 }],
      ]),
      c("先看免費資源", "你列了書單和影片，每晚讀半小時。慢一點，但是真的有讀。", { skill: 4, stress: 2, wisdom: 1 }),
    ],
  },
  {
    id: "w_headhunt", cat: "work", w: (s) => 0.5 + s.stat.network / 40, once: false, cool: 14, age: [25, 40], when: (s) => working(s) && s.stat.skill > 38 && !s.offer && s.job.career !== "civil", title: "獵頭傳來的訊息", term: "jobhop",
    text: "「您好，看到您的經歷很適合我們客戶的職缺，薪資可以談。」頭像是一位笑得很專業的人。",
    choices: [
      c("聊聊看，知道自己的行情也好", [
        [0.6, "對方開出的數字比你想的高。你回家以後，把它寫在便條紙上看了很久。", { network: 3, run: (s) => { s.offer = { career: s.job.career, level: s.job.level, salary: Math.round((s.job.salary * 1.14) / 100) * 100 }; s.queue.push({ id: "sys_offer", at: s.q + 1 }); } }],
        [0.4, "聊了三輪，客戶最後決定內部升遷。至少你更新了三年沒動的履歷。", { network: 3, wisdom: 1 }],
      ]),
      c("謝謝，目前沒有打算", "你把對方加進聯絡人。有些門不用現在走進去，知道在哪裡就好。", { network: 2 }),
    ],
  },
  {
    id: "w_credit_stolen", cat: "work", w: 0.9, age: [23, 36], when: office, title: "簡報上沒有你的名字",
    text: "部門大會上，同事站在台上講你做了兩個月的企劃，最後一頁寫著「感謝團隊」。掌聲很熱烈。",
    choices: [
      c("私下找對方談", [
        [0.6, "對方愣了一下，臉紅了。隔天全組收到一封信，把你的貢獻寫得清清楚楚。", { mood: 4, network: 3, perf: 4 }],
        [0.4, "「我以為你不介意。」對方聳聳肩。你決定以後的檔案都留下紀錄。", { mood: -5, stress: 4, wisdom: 2 }],
      ]),
      c("帶著工作紀錄去找主管", "你沒有指責誰，只是把版本紀錄打開。主管看完說：「下次你自己上台講。」", { perf: 8, stress: 4, network: -2 }),
      c("算了，不想把氣氛弄僵", "你微笑著鼓掌。那天晚上洗澡時，你把想說的話對著牆壁說了一遍。", { mood: -7, stress: 5 }),
    ],
  },
  {
    id: "w_lin_leave", cat: "work", w: 4, age: [25, 30], when: (s) => s.friends.lin >= 35 && working(s), who: "lin", title: "林姐要離職了",
    text: "她在茶水間跟你說的，語氣像在說午餐吃什麼。「我存了五年，夠我兩年沒收入。我要去開一間小工作室。」她問你要不要一起。",
    choices: [
      c("跟她一起出去闖", [
        [0.5, "前半年接不到案子，你們在漏水的辦公室裡吃便當。後來一個大客戶簽了三年，你升了，頭髮也白了幾根。", { raise: 0.18, skill: 10, stress: 14, network: 9, lin: 18, log: "跟著林姐出去闖，熬過了第一年。" }],
        [0.5, "工作室撐了八個月。你回頭找了一份類似的工作，薪水少一點，膽子大一點。", { raise: -0.07, skill: 9, stress: 12, lin: 12, cash: -30000, network: 6, log: "跟林姐創業沒成功，但沒有後悔。" }],
      ], { term: "runway" }),
      c("留下來，但幫她介紹客戶", "你牽了兩條線，其中一條成了。她寄來一盒水果，卡片只寫了「欠你一次」。", { lin: 14, network: 6, flag: "lin_owes" }),
      c("問她怎麼存到兩年生活費", "她打開一張表，三個帳戶、每月固定轉帳、一年檢查一次。「沒有祕訣，就是無聊。」", { wisdom: 6, lin: 8, term: "emergency" }),
    ],
  },
  {
    id: "w_lin_return", cat: "work", w: 5, age: [30, 38], when: (s) => has(s, "lin_owes") && working(s), who: "lin", title: "林姐來還人情",
    text: "多年沒見，她的工作室已經有二十個人。「我在找一個信得過的人來管一個部門，第一個就想到你。」",
    choices: [
      c("去她那裡", "第一天，她把一顆糖放在你桌上，跟當年一樣。", { raise: 0.22, mood: 10, stress: 7, lin: 20, network: 8, log: "到林姐的公司帶一個部門。" }),
      c("留在原本的地方，改當她的顧問", "一個月兩個晚上，你幫她看案子。多一份收入，也多一個可以說真話的朋友。", { cash: 90000, lin: 14, skill: 4, side: 1 }),
    ],
  },
  {
    id: "w_abroad", cat: "work", w: 1.6, age: [25, 33], when: (s) => working(s) && s.job.level >= 1 && s.job.career !== "civil" && !parent(s), title: "派駐海外兩年",
    text: "公司在東南亞設了新據點，要找人過去。薪水加三成，公司租房子，一年飛回來四次。名單明天要報上去。",
    choices: [
      c("去", "你在機場轉身揮手，忍住沒哭。兩年後回來，你會講第三種語言，也知道自己可以在任何地方活下來。", { cash: 380000, raise: 0.14, skill: 9, network: 8, stress: 10, love: -24, parents: -7, mood: 3, log: "外派海外兩年。", flag: "abroad" }),
      c("問伴侶和家人的想法再決定", [
        [0.55, "他們說的都是「你想去就去」，但眼神不一樣。你想了一晚，決定留下來，並且不後悔。", { love: 12, parents: 7, mood: 2 }],
        [0.45, "大家一起列了一張表，連視訊時間都排好了。你去了一年，提早回來。", { cash: 190000, raise: 0.08, skill: 6, network: 4, love: -7, log: "外派海外一年。", flag: "abroad" }],
      ]),
      c("不去", "名單上寫了別人的名字。你在便利商店買了一支冰，覺得這條街也很好。", { mood: 1, perf: -3 }),
    ],
  },
  {
    id: "w_toxic", cat: "work", w: 1.1, age: [23, 38], when: (s) => working(s) && s.job.career !== "trade", title: "新主管的早晨訊息",
    text: "新主管上任第二週。早上六點五十分，群組跳出一長串文字，點名三個人，其中一個是你。",
    choices: [
      c("把每一則訊息截圖存檔", "你建了一個資料夾，按日期排好。三個月後公司啟動調查，你的紀錄成了關鍵。新主管換人了。", { stress: 9, wisdom: 3, perf: 2, mood: -4 }),
      c("開始找別的機會", "你把履歷打開，更新了第一行。光是知道自己會離開，早上六點五十分就沒那麼可怕。", { stress: 4, network: 3, flag: "wantsOut" }),
      c("跟主管約時間，直接說清楚", [
        [0.4, "主管沉默了一下，說自己以前也是這樣被帶的。之後，訊息改到九點才傳。", { stress: -2, perf: 5, network: 3, mood: 4 }],
        [0.6, "對方說「你太敏感了」。那一季的考績，你一看就懂了。", { stress: 12, perf: -12, mood: -8 }],
      ]),
      c("忍著，總會過去", "你開始在星期天晚上就睡不著。", { stress: 14, mood: -8, health: -4 }),
    ],
  },
  {
    id: "w_ai", cat: "work", w: 2, age: [23, 32], when: office, title: "公司導入 AI 工具", term: "humancapital",
    text: "新系統把你原本要做一整天的工作縮短到二十分鐘。大家在茶水間聊得很小聲，都在算自己的工作還剩多少。",
    choices: [
      c("成為第一個用熟的人", "你花了三個週末研究，整理出一份教學。後來每個部門都來找你，你的工作內容整個變了。", { skill: 10, perf: 10, stress: 6, network: 5 }),
      c("加強機器做不到的部分", "你開始花更多時間跟客戶見面，聽他們沒有寫在信裡的話。", { network: 9, skill: 4, perf: 4 }),
      c("觀望一下", "半年後，你發現會議上大家講的詞，你有一半聽不懂。", { perf: -8, stress: 5, skill: -1 }),
    ],
  },
  {
    id: "w_night_shift", cat: "work", w: 2.4, once: false, cool: 12, when: inCareer("nurse", "chip"), title: "連續第六個大夜班",
    text: "清晨六點，天空是灰藍色的。你跟上早班的人反方向走，身體不知道現在該吃早餐還是宵夜。同事問你下個月要不要多接兩個班，加給不錯。",
    choices: [
      c("接，趁年輕多賺一點", "薪資單變漂亮了，黑眼圈也是。", { cash: 24000, health: -7, stress: 8, mood: -3 }),
      c("不接，照排班就好", "你把手機調成靜音，拉上遮光窗簾，睡了完整的八小時。", { health: 2, stress: -2, mood: 2 }),
      c("申請調整成固定班", [
        [0.55, "排了三個月的隊，終於等到了。你重新認識了「晚上睡覺」這件事。", { health: 6, stress: -8, mood: 6, raise: -0.03 }],
        [0.45, "人力不足，主管說再等等。你把申請單的日期記在手機裡。", { stress: 3, mood: -3 }],
      ]),
    ],
  },
  {
    id: "w_client_dinner", cat: "work", w: 2, once: false, cool: 14, when: inCareer("sales", "finance", "marketing"), title: "客戶說「邊吃邊聊」",
    text: "大客戶約在熱炒店，桌上已經有三手啤酒。這張單如果簽下來，整季業績就達標了。",
    choices: [
      c("陪到底", [
        [0.6, "凌晨一點，對方拍拍你的肩：「明天把合約寄來。」你在計程車上吐了。", { cash: 42000, perf: 12, health: -5, stress: 5, network: 4 }],
        [0.4, "喝到最後，對方說要再想想。你隔天頭痛了一整天，什麼都沒有。", { health: -6, stress: 6, mood: -5 }],
      ]),
      c("以茶代酒，準備好資料談重點", [
        [(s) => 0.35 + s.stat.skill / 160, "你二十分鐘講清楚三個方案。對方放下酒杯：「你跟別人不太一樣。」", { cash: 42000, perf: 13, network: 5, mood: 6 }],
        [0.4, "這次沒有談成，但他把你介紹給另一個不喝酒的朋友。", { network: 5, mood: 1 }],
      ]),
    ],
  },
  {
    id: "w_portfolio", cat: "work", w: 2.2, when: inCareer("design", "software", "marketing"), title: "深夜的個人作品", term: "sidejob",
    text: "你利用週末做了一個小東西，純粹因為好玩。放上網路三天，分享數超過一萬次。",
    choices: [
      c("把它變成接案的招牌", "私訊開始湧入。你學會了報價、簽約，以及最重要的：先收三成訂金。", { side: 2, network: 6, stress: 4, cash: 25000 }),
      c("免費開源，讓大家一起用", "有人從很遠的地方寄信來，說你的作品幫了他大忙。這封信你存在最愛資料夾。", { network: 11, mood: 8, skill: 4 }),
      c("好玩就好，繼續做下一個", "你把它關掉，打開新的空白檔案。這是一整週裡最自由的兩個小時。", { mood: 9, stress: -5, skill: 4 }),
    ],
  },
  {
    id: "w_design_spec", cat: "work", w: 2, when: inCareer("design"), title: "先做一版看看",
    text: "一間很有名氣的品牌找你比稿：「沒有比稿費，但曝光很高喔。」要做完整的三款提案。",
    choices: [
      c("婉拒，附上你的報價單", [
        [0.4, "一週後對方回信：「那就照你的報價。」你盯著螢幕，尖叫了一聲。", { cash: 48000, mood: 10, network: 4, wisdom: 3 }],
        [0.6, "對方沒有再回信。你把那個週末拿去爬山。", { mood: 2, stress: -3, wisdom: 2 }],
      ]),
      c("拚一次，說不定是機會", [
        [0.25, "你贏了。作品被貼在捷運站，媽媽專程搭車去拍照。", { cash: 30000, network: 9, mood: 11, stress: 9, parents: 4 }],
        [0.75, "對方選了別人。三個月後，你在他們的新廣告裡看到很像你第二款的東西。", { stress: 10, mood: -11, wisdom: 3 }],
      ]),
    ],
  },
  {
    id: "w_teacher_exam", cat: "work", w: 3, when: (s) => s.job?.career === "teacher" && s.job.level === 0, title: "教師甄試", term: "stable",
    text: "全縣開三個缺，報名的有一百八十人。代理老師的聘書一年一簽，暑假過後你可能又要搬家。",
    choices: [
      c("全力準備", [
        [(s) => 0.16 + s.stat.skill / 160, "試教那天，台下的評審笑了兩次。放榜時你把名字看了五遍才敢打電話回家。", { mood: 18, stress: 5, parents: 9, skill: 5, run: (s) => { s.job.level = 1; s.job.salary = Math.round((s.job.salary * 1.16) / 100) * 100; s.job.levelSince = s.q; s.maxLevel = Math.max(1, s.maxLevel); }, log: "考上正式老師。" }],
        [0.6, "差兩分。你把准考證夾進書裡，明年再來。", { mood: -9, stress: 8, skill: 5 }],
      ]),
      c("今年先不考，把班帶好", "學期末，一個從來不說話的孩子塞給你一張畫。上面有你。", { mood: 9, stress: -2, network: 2 }),
    ],
  },
  {
    id: "w_nurse_thanks", cat: "work", w: 2, when: inCareer("nurse"), title: "病房裡的卡片",
    text: "出院的阿公在護理站留下一張卡片，字歪歪的：「謝謝你半夜陪我講話。」你想起那晚自己其實累到快站不住。",
    choices: [
      c("把卡片收進置物櫃", "之後每次想離職，你就打開來看一次。有時候有用，有時候沒有，但它一直在那裡。", { mood: 11, stress: -5 }),
      c("提議改善夜班人力", [
        [0.45, "主管把你的數據帶進會議。三個月後，夜班多了一個人。", { perf: 8, stress: -6, network: 5, mood: 6 }],
        [0.55, "會議紀錄寫著「再行研議」。你嘆了口氣，至少有人記下來了。", { stress: 3, network: 2 }],
      ]),
    ],
  },
  {
    id: "w_trade_call", cat: "work", w: 2.4, once: false, cool: 16, when: inCareer("trade"), title: "半夜十一點的漏水", term: "sidejob",
    text: "一位老太太打來，水從天花板一直滴，她一個人不知道怎麼辦。你剛洗完澡。",
    choices: [
      c("現在就過去", "你跪在她家廚房四十分鐘。她硬塞給你紅包和一袋橘子，之後整棟樓的人都存了你的電話。", { cash: 9000, network: 7, mood: 6, health: -2, side: 1 }),
      c("電話裡教她關總開關，明早再去", "水停了。隔天你八點到，她說她昨晚睡得很好。", { cash: 5000, network: 4, mood: 3 }),
    ],
  },
  {
    id: "w_civil_routine", cat: "work", w: 2, when: inCareer("civil"), title: "蓋了第三百個章",
    text: "窗口前排了很長的隊。一位先生因為少一張影本，已經跑第三趟了，語氣很差。",
    choices: [
      c("幫他把流程從頭寫成一張清單", "他愣了一下，語氣軟了。後來你把清單貼在窗口，補件的人少了一半。", { perf: 8, mood: 6, skill: 3 }),
      c("照規定請他補件", "他走的時候把門甩得很大聲。你沒有做錯什麼，只是心裡悶悶的。", { mood: -4, stress: 3 }),
    ],
  },
  {
    id: "w_food_rush", cat: "work", w: 2, when: inCareer("food"), title: "跨年夜的店裡",
    text: "店長臨時生病，三個工讀生沒來。外面排了四十個人，而你是現場最資深的。",
    choices: [
      c("重新分工，扛下來", "你把菜單砍成五樣，親自站收銀。打烊時有人開始鼓掌，然後每個人都坐在地上笑。", { skill: 8, perf: 14, stress: 8, network: 4, cash: 6000 }),
      c("貼公告提早打烊", "你跟客人一一道歉，然後請大家吃宵夜。老闆事後說，這個決定也沒有錯。", { stress: 3, mood: 5, perf: 2 }),
    ],
  },
  {
    id: "w_startup_option", cat: "work", w: 1.8, age: [25, 35], when: (s) => inCareer("software", "marketing", "design", "chip", "sales")(s) && !s.offer, title: "薪水低一點，股票多一點", term: "equity",
    text: "一間十五人的新創找上你。月薪少一成五，但給你一筆認股權。創辦人說三年內要上市，眼睛裡有光。",
    choices: [
      c("加入", "你把識別證交回去，走進一間共用辦公室。桌子是你自己組的。", { raise: -0.13, mood: 7, stress: 7, skill: 6, network: 5, queue: { w_startup_result: 11 }, log: "加入一間新創公司。" }),
      c("問清楚條款再決定", "你問了估值、稀釋和離職時怎麼算。創辦人答不出第二題。你禮貌地說再考慮看看。", { wisdom: 6 }),
      c("不考慮，穩定比較重要", "幾年後你在新聞上看到這家公司的名字，但不記得是好消息還是壞消息。", {}),
    ],
  },
  {
    id: "w_startup_result", manual: true, cat: "work", title: "那筆認股權", term: "equity",
    text: "三年到了。創辦人約所有早期員工一起吃飯，這次沒有熱炒，是一間安靜的餐廳。",
    choices: [
      c("聽他說", [
        [0.18, "公司被併購了。你打開試算表算了三次，數字都一樣。你走到餐廳外面，打電話給媽媽。", { cash: 2600000, mood: 22, log: "新創被併購，認股權變成一大筆錢。", tone: "good", flag: "exitWin" }],
        [0.32, "公司還活著，小賺。認股權換了一筆現金，剛好補回這幾年少領的薪水。", { cash: 260000, mood: 6 }],
        [0.5, "公司下個月結束營業。認股權變成一張有紀念價值的紙。他說對不起，你說沒關係，是真的沒關係。", { mood: -6, wisdom: 5, skill: 4 }],
      ]),
    ],
  },
  {
    id: "w_union", cat: "work", w: 0.8, age: [24, 38], when: (s) => working(s) && s.job.career !== "civil", title: "投保薪資對不上", term: "laborins",
    text: (s) => `你下載了勞保資料，發現公司幫你投保的薪資比實際低了一截。這會影響失業給付、育嬰津貼，還有以後的退休金。${s.job.level > 1 ? "帶你的老闆還是很客氣，每次都說會計弄錯了。" : ""}`,
    choices: [
      c("請人資更正", [
        [0.7, "人資說是舊資料，隔月就補正了。你順便教了隔壁同事怎麼查。", { wisdom: 5, network: 3 }],
        [0.3, "人資遲遲不處理。你撥了 1955 專線申訴，兩個月後全公司都補了。沒有人知道是你。", { wisdom: 7, stress: 6 }],
      ]),
      c("算了，差一點點而已", "差的那一點點，在你最需要的時候會變得很明顯。", { flag: "underInsured", mood: -2 }),
    ],
  },
  {
    id: "w_reunion", cat: "work", w: 1.2, age: [26, 38], title: "同學會上的名片",
    text: "有人遞出印著「總監」的名片，有人聊剛交屋的房子，有人只是笑笑地說「還在努力」。輪到你了。",
    choices: [
      c("誠實說說最近的生活", "你說了好的，也說了不好的。散場時有三個人走過來，說謝謝你願意講。", { mood: 6, network: 6 }),
      c("稍微修飾一下", "大家都說好厲害。你在回家的捷運上看著自己的倒影，有點累。", { mood: -4, stress: 3, network: 3 }),
      c("提早離開去吃喜歡的那間麵", "老闆還記得你要加蛋。", { mood: 5 }, { cost: 200 }),
    ],
  },
  {
    id: "w_year_end_party", cat: "work", w: 3, once: false, cool: 16, when: (s) => working(s) && cq(s) === 1, title: "尾牙抽獎",
    text: "主持人念號碼的速度很慢。你看了看手上的抽獎券，再看看台上那台還沒送出去的大電視。",
    choices: [
      c("握緊抽獎券", [
        [0.12, "是你的號碼！全桌的人都站起來了。你把電視賣掉，換成現金。", { cash: 22000, mood: 12 }],
        [0.4, "你抽到一台氣炸鍋。它後來成了你家最常使用的電器。", { mood: 5 }],
        [0.48, "你抽到一張咖啡兌換券。隔壁桌的實習生抽到了電視，他哭了，你替他鼓掌。", { mood: 2 }],
      ]),
      c("趁機跟別部門的人聊聊天", "你認識了三個只在信件裡看過名字的人。年後的專案順利了很多。", { network: 6, mood: 2 }),
    ],
  },
  {
    id: "w_sabbatical", cat: "work", w: (s) => (s.stat.stress > 60 ? 2.5 : 0.8), age: [29, 37], when: (s) => working(s) && s.job.level >= 1 && !parent(s), title: "想停下來一陣子", term: "runway",
    text: "工作沒有不好，生活也沒有不好，只是你開始數日子。你打開試算表，想知道如果半年沒有收入，會怎麼樣。",
    choices: [
      c("辭職，給自己一段空白", "你在東部待了兩個月，學會看雲。回來時還不知道下一步，但不害怕了。", { stress: -30, mood: 18, health: 8, cash: -60000, run: (s) => { if (!s.past.includes(s.job.career)) s.past.push(s.job.career); quitJob(s); }, log: "離職，給自己一段空白。" }, { need: (s) => (s.cash + s.deposit > 250000 * s.eco.cpi ? true : "至少要有 25 萬元現金才走得安心") }),
      c("跟公司談留職停薪一個月", [
        [0.6, "主管同意了。一個月不長，但足夠讓你想起自己喜歡什麼。", { cash: -45000, stress: -18, mood: 11 }],
        [0.4, "公司說沒有前例。你請了一週特休，把手機關機。", { stress: -8, mood: 5 }],
      ]),
      c("把試算表關掉，繼續上班", "你把檔案命名為「有一天」。", { stress: 3 }),
    ],
  },
  {
    id: "w_mentor", cat: "work", w: 1.8, age: [30, 40], when: (s) => working(s) && s.job.level >= 2, title: "新人交來的第一份報告",
    text: "重點在第四頁。你看著前三頁，忽然想起當年坐在你隔壁的那個人。",
    choices: [
      c("拉張椅子坐下，一起改", "一個小時後，新人眼睛亮了起來。你在他桌上留了一顆糖。", { mood: 10, network: 4, perf: 4, lin: 4 }),
      c("把修改意見寫在信裡", "你寫得很仔細，刪掉了三句太直接的話。對方回信說謝謝，並且隔天就改好了。", { perf: 4, mood: 3 }),
      c("自己改比較快", "你在十點半關燈離開。明天還會有下一份。", { stress: 6, perf: 3, mood: -3 }),
    ],
  },
  {
    id: "w_mgr_layoff", cat: "work", w: (s) => (["crisis", "slow"].includes(s.eco.regime) ? 6 : 0.2), age: [28, 40], when: (s) => working(s) && s.job.level >= 3 && s.job.career !== "civil", title: "名單要你來寫",
    text: "公司要你從團隊裡選兩個人。表格上有年資、績效、薪水，沒有一欄寫著誰剛生小孩。",
    choices: [
      c("提議全組減薪，保住所有人", [
        [0.5, "全組開了一次很長的會，然後一個一個舉手。一年後景氣回來，沒有人忘記那個下午。", { raise: -0.06, mood: 9, network: 9, perf: 5, log: "帶著團隊一起減薪，沒有裁掉任何人。" }],
        [0.5, "公司不接受。你把最好的推薦信寫給了那兩個人。", { stress: 10, mood: -9, network: 4 }],
      ]),
      c("照績效選，親自告訴他們", "你沒有讓人資代勞。其中一個人說謝謝你當面講，另一個沒有看你。", { stress: 13, mood: -12, perf: 6 }),
    ],
  },
  {
    id: "w_whistle", cat: "work", w: 0.6, age: [26, 38], when: office, title: "一筆奇怪的發票",
    text: "你在整理單據時發現，同一家廠商的發票金額每次都剛好低於簽核上限。經手人是跟你很好的同事。",
    choices: [
      c("先問同事", [
        [0.5, "原來是分期付款，合約在另一個資料夾。你們都鬆了一口氣，他還請你喝飲料。", { mood: 4, network: 3 }],
        [0.5, "他臉色變了，求你不要說。你那天沒有睡好，隔天還是去了稽核室。", { stress: 13, mood: -7, perf: 6 }],
      ]),
      c("直接通報稽核", "調查花了兩個月。公司追回了損失，有些人開始不跟你一起吃午餐。", { perf: 8, stress: 9, network: -4 }),
      c("當作沒看見", "半年後事情爆發，調查報告裡有一行寫著「相關人員未及時反映」。", { stress: 9, perf: -13, mood: -6 }),
    ],
  },
  {
    id: "w_award", cat: "work", w: (s) => (s.job?.perf > 66 ? 2.4 : 0), age: [24, 40], when: working, title: "年度優秀員工",
    text: "名字被念到時你正在喝水。獎牌很重，獎金一萬五，照片裡你眼睛閉著。",
    choices: [
      c("請整組喝飲料", "三十杯，甜度冰塊寫了一整張紙。你發現自己記得每個人的喜好。", { cash: 9000, network: 7, mood: 9 }),
      c("把獎金存起來", "獎牌放在書架上，旁邊是大學時的那一面。", { cash: 15000, mood: 7 }),
      c("趁機提出調薪", [
        [0.6, "時機抓得很好。主管笑著說：「我就知道你會來。」", { cash: 15000, raise: 0.05, mood: 9, wisdom: 2 }],
        [0.4, "主管說獎金就是心意了。你點點頭，把這次談話的日期記下來。", { cash: 15000, mood: 2 }],
      ]),
    ],
  },
  {
    id: "w_wrist", cat: "work", w: 1, age: [27, 40], when: working, title: "三十歲的手腕", term: "medical",
    text: "醫師說是腱鞘炎，跟姿勢有關。你想起自己這幾年每天打字十個小時，或是搬、端、扛。",
    choices: [
      c("投資一套好椅子和復健", "椅子貴得嚇人。三個月後，你忘了手腕痛是什麼感覺。", { health: 7, stress: -2 }, { cost: 18000 }),
      c("貼貼布，繼續做", "藥局的人已經認得你了。", { health: -5 }, { cost: 600 }),
    ],
  },
  {
    id: "w_age35", cat: "work", w: 3, age: [34, 36], when: working, title: "履歷上的年齡欄",
    text: "面試來的年輕人比你小十歲，講的工具你只聽過名字。你想，如果明天沒有這份工作，自己值多少錢？",
    choices: [
      c("重新開始學新東西", "你坐在一群二十幾歲的人中間上課，筆記寫得比誰都認真。", { skill: 9, stress: 4, mood: 3 }, { cost: 15000 }),
      c("整理這些年的經驗，寫成文章", "你寫了十篇。有一篇被轉了八百次，留言說「我就是需要這個」。", { network: 10, mood: 6, skill: 3 }),
      c("相信經驗比工具重要", "一半是對的。你決定先相信那一半。", { mood: 2 }),
    ],
  },
  {
    id: "w_pension_ask", cat: "work", w: 5, age: [23, 27], when: (s) => working(s) && s.budget.pension === 0, title: "要不要自提 6%", term: "pension",
    text: "人資寄來一封沒什麼人會點開的信：勞退可以自願提繳，最多 6%，金額從當年度薪資所得扣除，不計入課稅。代價是要到六十歲才能領。",
    choices: [
      c("自提 6%", "你按下送出。每個月實領變少了，但那個帳戶安靜地長大。之後可以在「財務」頁調整。", { wisdom: 4, run: (s) => { s.budget.pension = 6; } }),
      c("先自提 3%", "給未來一點，也留給現在一點。", { wisdom: 3, run: (s) => { s.budget.pension = 3; } }),
      c("緊急預備金還沒存夠，先不提", "這也是合理的順序。你在行事曆上設了提醒：一年後再想一次。", { wisdom: 3, term: "emergency" }),
    ],
  },
  {
    id: "w_side_conflict", cat: "work", w: 2.4, when: (s) => working(s) && s.time.side >= 2, title: "副業被公司發現了", term: "sidejob",
    text: "主管把你叫進去，螢幕上是你的接案頁面。「這個，是你嗎？」",
    choices: [
      c("坦白，並說明沒有利益衝突", [
        [0.65, "主管看完說：「不要用上班時間就好。」然後壓低聲音問：「你做網站怎麼收費？」", { stress: 4, network: 4 }],
        [0.35, "公司要求你簽一份同意書，限制接案範圍。你少了一個客戶。", { stress: 6, perf: -5, side: -1 }],
      ]),
      c("收掉副業，專心上班", "你把最後一個案子交出去。週末忽然變得很長。", { stress: -8, mood: 1, run: (s) => { s.time.side = 0; } }),
      c("也許該讓副業變成正職", "你算了算過去半年的收入，發現離那個數字比想像中近。", { stress: 5, side: 2, skill: 2, flag: "wantsOut" }),
    ],
  },
  {
    id: "w_side_nopay", cat: "work", w: 2.2, when: (s) => s.time.side >= 1, title: "「款項下個月給你」", term: "contract",
    text: "案子交出去三個月了。客戶每次都說下個月，最近連訊息都是已讀。尾款 {36000}。",
    choices: [
      c("寄存證信函", [
        [0.7, "郵局的人教你怎麼寫。寄出四天後，錢就進來了，一毛不少。", { cash: 36000, wisdom: 5, mood: 5 }],
        [0.3, "對方公司已經人去樓空。你把這一課列進新合約：先收三成訂金。", { wisdom: 6, mood: -7 }],
      ]),
      c("摸摸鼻子算了", "你把對方封鎖，也把「不簽約」這個選項封鎖。", { mood: -8, wisdom: 4 }),
    ],
  },
  {
    id: "w_flex", cat: "work", w: 1, age: [25, 40], when: office, title: "公司改成遠端工作",
    text: "每週三天在家上班。少了通勤，多了兩個小時，也多了冰箱的距離。",
    choices: [
      c("把通勤時間拿來運動", "你在早晨的公園遇見同一隻柴犬，已經第十七次了。", { health: 7, mood: 5, stress: -5 }),
      c("把時間拿來多做一點工作", "你的產出變多了，但也分不清幾點算下班。", { perf: 8, stress: 6 }),
      c("搬去便宜一點的地方住", "你跟房東重談了租約，換到離市區遠一點、窗外有樹的房子。", { mood: 7, run: (s) => { s.home.deal *= 0.86; } }, { need: (s) => (!s.home.own && s.home.type !== "parents" ? true : "目前沒有租房") }),
    ],
  },
  {
    id: "w_bossbaby", cat: "work", w: 2.5, when: (s) => working(s) && s.kids.length && age(s) < 40, title: "托兒所打來的電話",
    text: "{kid}發燒 38.7 度，托兒所請你馬上去接。你看了看時間，十五分鐘後有一場準備了兩個月的簡報。",
    choices: [
      c("請同事代打，去接小孩", "同事講得還不錯。你抱著熱熱的小身體在診所等叫號，什麼簡報都忘了。", { mood: 4, perf: -5, love: 4, stress: 4 }),
      c("請家人幫忙，先把簡報講完", "簡報很成功。你衝到家時孩子已經睡著，額頭上貼著退熱貼，手裡抓著你的圍巾。", { perf: 8, stress: 8, mood: -5, parents: 2 }),
    ],
  },
];
